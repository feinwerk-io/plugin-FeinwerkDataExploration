<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Db;
use Piwik\Period;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Additivity;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Explorer;
use Piwik\Plugins\FeinwerkDataExploration\Engine\FilterLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Remember;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ReportLevels;
use Piwik\Plugins\FeinwerkDataExploration\Query\StatementTimeLimit;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;
use Piwik\Plugins\FeinwerkDataExploration\Saved\TimeOrder;
use Piwik\Segment;
use Piwik\Site;

/**
 * An archived exploration for any period: Matomo's record of the period (its days added up), the level of $idSubtable
 * with Matomo's own sub table ids, each rate and average from its pair, unique visitors only for a day (unique pageviews
 * as the sum of the days), labels formatted from the stored values, the conditions applied to the period, the saved sort on every level
 * and the saved row limit on the first one.
 */
final class ArchivedReportReader
{
    /** @var array<int, CodeLabels> the labels of conditions stored as codes, by exploration */
    private array $codeLabels = [];

    /** Matomo's own datetime format, the only form a raw probe writes into its SQL */
    private const DATETIME = '/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/';

    /** seconds the raw check with a segment may take in a report's request (the page's own check of raw data: 5) */
    private const SEGMENT_PROBE_SECONDS = 5;

    /** how long the raw check with a segment is kept: an hour for past days, five minutes once yesterday is among them */
    private const SEGMENT_PROBE_TTL_PAST = 3600;
    private const SEGMENT_PROBE_TTL_RECENT = 300;

    /** @var array<string, DimensionDefinition|null> */
    private array $dimensionCache = [];

    /** @var array<string, array{0: list<array>, 1: bool}> */
    private array $pivotValuesOf = [];

    /** seconds the answer of holdsDeletedDays() is kept: old raw data is deleted once a day */
    private const TTL_DELETED = 3600;

    /**
     * @param bool $buildsRanges whether source() may compare a period with a range of its days, which adds the whole
     *                           period up once more: only in a scheduled run (Matomo's e-mails), never while a page waits
     * @param ArchivedRecords $records where read() takes the stored tables from: Matomo's archive, or the days kept in the
     *                                 earlier way of counting (KeptRecords)
     */
    public function __construct(
        private readonly ?DimensionCatalog $catalog = null,
        private readonly bool $buildsRanges = false,
        private readonly ArchivedRecords $records = new ArchivedRecords()
    ) {
    }

    /**
     * How many of the period's days are archived, and how many need to be: the period's days from the website's
     * creation to today (website's timezone), or, when fewer are archived, the days with visits among them (Matomo
     * runs no plugin's archiving for a day without visits, so such a day has no marker and needs none) and the days
     * Matomo has not archived yet. The period is complete when the first number reaches the second. The third: how
     * many of its parts were too large to add up within PHP's memory_limit (0: none; the same read).
     *
     * @return array{0: int, 1: int, 2: int}
     */
    public function coverage(ArchivedExploration $exploration, string $period, string $date, string $segment): array
    {
        if ($period === 'range') {
            // Matomo goes on using a range's sum after one of its days was calculated again
            (new RangeRenewal())->dropOutdated($exploration, $date, $segment);
        }
        [$covered, $refused] = self::storedCoverage($exploration, $period, $date, $segment);
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        $days = $end < $start ? 0 : (int) round((strtotime($end . ' 00:00:00 UTC') - strtotime($start . ' 00:00:00 UTC')) / 86400) + 1;
        if ($covered >= $days || $days === 0) {
            return [$covered, $days, $refused];
        }
        $withVisits = 0;
        $unknown = [];
        $visits = Archive::build($exploration->idSite, 'day', $start . ',' . $end, $segment)->getDataTableFromNumeric('nb_visits');
        $tables = $visits instanceof DataTable\Map ? $visits->getDataTables() : [$start => $visits];
        foreach ($tables as $day => $table) {
            $row = $table instanceof DataTable ? $table->getFirstRow() : false;
            if ($row !== false && (float) $row->getColumn('nb_visits') > 0) {
                $withVisits++;
            } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $day)) {
                $unknown[] = (string) $day;
            }
        }
        // a day the archive counts no visits for: not archived yet (cron archiving before its run, imported logs) or
        // really without visits; the raw data tells, so a short period with such a day stays live instead of empty
        $needed = $withVisits + self::daysWithRawVisits($exploration->idSite, $unknown, $segment);
        if ($period === 'range' && $covered < $needed
            && (new RangeRenewal())->renew($exploration, $date, $segment, $start, $end, $covered, $refused > 0)) {
            [$covered, $refused] = self::storedCoverage($exploration, $period, $date, $segment);
        }
        return [$covered, $needed, $refused];
    }

    /** @return array{0: int, 1: int} the days the period's archive counts, and its parts refused for memory */
    private static function storedCoverage(ArchivedExploration $exploration, string $period, string $date, string $segment): array
    {
        $name = $exploration->markerName();
        $memory = $exploration->memoryRefusedName();
        $numerics = Archive::build($exploration->idSite, $period, $date, $segment)->getNumeric([$name, $memory]);
        return [(int) round(self::numeric($numerics, $name)), (int) round(self::numeric($numerics, $memory))];
    }

    /**
     * The days of the period by what is stored of them: in the way of counting its report shows, in the other one alone, or, though
     * they have visits (in Matomo's day archives or, where those count none, in the raw data), in neither. Reads the period's
     * day archives: ask it only for a period whose coverage() is short, or that shows the earlier way of counting.
     *
     * @param bool $showsKept the report shows the days kept in the earlier way of counting, which nothing builds
     * @param bool $launch as archivedDays()
     */
    public function daysByWay(ArchivedExploration $exploration, string $period, string $date, string $segment, bool $showsKept = false, bool $launch = true): DaysByWay
    {
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        $earlier = $exploration->earlier();
        [$shown, $other] = $showsKept && $earlier !== null ? [$earlier, $exploration] : [$exploration, $earlier];
        ['visits' => $visits, 'markers' => $markers, 'missing' => $lacking] = $this->archivedDays($shown, $start, $end, $segment, $launch && !$showsKept);
        if ($showsKept) {
            $held = StaticContainer::get(KeptDays::class)->find($exploration, $period, $date, $segment, true)->held ?? [];
            $lacking = array_values(array_diff($lacking, $held));
            $markers = array_replace($markers, array_fill_keys($held, 1.0));
        }
        ksort($visits);
        // of the new way every day counts, of the earlier one only those the report lacks
        [$from, $until] = $showsKept ? [$start, $end] : [$lacking[0] ?? null, $lacking === [] ? null : end($lacking)];
        $stored = $other === null || $from === null || $end < $start ? [] : self::storedPerDay($exploration->idSite, $from, $until, $segment, $other->markerName());
        ksort($stored);
        ksort($markers);
        return new DaysByWay($visits, $markers, $stored, $lacking, $showsKept);
    }

    /**
     * What the archives hold per day: Matomo's visits, the exploration's marker (above 0: its record is there), and the
     * days with visits (in Matomo's day archives or, where those count none, in the raw data) without its record.
     *
     * @param bool $launch whether Matomo may archive days it has not yet, as for a report (browser archiving)
     * @return array{visits: array<string, float>, markers: array<string, float>, missing: list<string>} by day (Y-m-d)
     */
    public function archivedDays(ArchivedExploration $exploration, string $start, string $end, string $segment, bool $launch): array
    {
        if ($end < $start) {
            return ['visits' => [], 'markers' => [], 'missing' => []];
        }
        $name = $exploration->markerName();
        $archive = Archive::build($exploration->idSite, 'day', $start . ',' . $end, $segment);
        if (!$launch) {
            $archive->forceFetchingWithoutLaunchingArchiving();
        }
        // one read of the day archives for both
        $tables = $archive->getDataTableFromNumeric(['nb_visits', $name]);
        $visits = self::perDay($tables, 'nb_visits', $start);
        $markers = self::perDay($tables, $name, $start);
        $missing = [];
        $unknown = [];
        foreach ($visits as $day => $count) {
            if (($markers[$day] ?? 0) > 0) {
                continue;
            }
            if ($count > 0) {
                $missing[] = $day;
            } else {
                $unknown[] = $day;
            }
        }
        // a day the archive counts no visits for: not archived yet, or really without visits; the raw data tells
        $missing = array_merge($missing, self::rawVisitDays($exploration->idSite, $unknown, $segment));
        sort($missing);
        return ['visits' => $visits, 'markers' => $markers, 'missing' => $missing];
    }

    /**
     * Whether the archive has a day of the period that the raw data no longer has, or only a part of (Matomo deletes
     * old raw data): whoever reads the raw data then misses it. Reads archives only.
     */
    public function holdsDeletedDays(ArchivedExploration $exploration, string $period, string $date, string $segment): bool
    {
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        $coverage = StaticContainer::get(RawDataCoverage::class);
        $rawFrom = $coverage->rawDataFrom($exploration->idSite);
        if ($end < $start || ($rawFrom !== null && $rawFrom < $start)) {
            return false;
        }
        $last = $rawFrom === null ? $end : min($end, $rawFrom);
        $name = $exploration->markerName();
        $key = 'fwde_deleted_' . sha1(json_encode([$exploration->idSite, $name, $start, $last, $rawFrom, $segment]));
        return (new Remember())->get($key, self::TTL_DELETED, static function () use ($exploration, $start, $last, $segment, $name, $rawFrom, $coverage): string {
            $held = array_keys(array_filter(self::storedPerDay($exploration->idSite, $start, $last, $segment, $name)));
            $isHeld = array_diff($held, [$rawFrom]) !== []
                || ($held !== [] && $coverage->check($exploration->idSite, 'day', (string) $rawFrom)->incompleteDays !== []);
            return $isHeld ? 'yes' : 'no';
        }) === 'yes';
    }

    /**
     * Whether the archive answers for the raw data although it does not hold the whole period: it has a day that the raw data
     * lost (holdsDeletedDays), and more days of the period than the raw data still has. With as many it would only give one
     * day for another, and lack what the raw data alone has: the day not archived yet, unique visitors; unless it has the
     * same days, and the raw data only a part of the first one. The days are counted under the segment, those of the archive
     * as its report shows them (the period's own sum). A period that begins after the raw data costs one read of the
     * website's first raw visit, whose answer is kept. Where the raw data begins on the first day the archive holds, that day
     * is looked at too. Days are counted only where some are lost: then the period's archive is read as for its report, so
     * Matomo may add it up now.
     */
    public function outlivesRawData(ArchivedExploration $exploration, string $period, string $date, string $segment): bool
    {
        if (Period::isMultiplePeriod($date, $period) || !$this->holdsDeletedDays($exploration, $period, $date, $segment)) {
            return false;
        }
        $covered = $this->source($exploration, $period, $date, $segment)[2];
        $coverage = StaticContainer::get(RawDataCoverage::class);
        $rawFrom = $coverage->rawDataFrom($exploration->idSite);
        if ($covered <= 0 || $rawFrom === null) {
            return $covered > 0;
        }
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        [$left, $missing] = $this->daysLeft($exploration, max($start, $rawFrom), $end, $segment);
        if ($covered !== $left || $missing !== [] || $coverage->check($exploration->idSite, 'day', $rawFrom)->incompleteDays === []) {
            return $covered > $left;
        }
        // as many, and none that waits to be archived: the same ones, unless the archive has a day from before the raw data
        return $rawFrom <= $start
            || array_filter(self::storedPerDay($exploration->idSite, $start, date('Y-m-d', strtotime($rawFrom . ' 12:00:00 -1 day')), $segment, $exploration->markerName())) === [];
    }

    /**
     * How many days with visits there are from the day the raw data begins on, and which of them the archive lacks.
     *
     * @return array{0: int, 1: list<string>}
     */
    public function daysLeft(ArchivedExploration $exploration, string $start, string $end, string $segment): array
    {
        ['visits' => $visits, 'markers' => $markers, 'missing' => $missing] = $this->archivedDays($exploration, $start, $end, $segment, false);
        return [count(array_filter($visits) + array_filter($markers) + array_flip($missing)), $missing];
    }

    /**
     * The period's days the archive built from incomplete raw data (ExplorationRecordBuilder marks them): `missing`
     * days without raw data, `incomplete` days the raw data starts in, and `days`, how many days the period has (from
     * the website's creation to today). Read from the archives without a segment (the mark belongs to the day) and
     * without starting any archiving: one sum over the period, the days only when it is above zero. Nothing known: no
     * days.
     *
     * @param bool $hasSum false where the period may have no sum of its own (days kept in the earlier way of counting): its
     *                     days are read at once
     * @return array{missing: list<string>, incomplete: list<string>, days: int} days as Y-m-d, ascending
     */
    public function rawDataDays(ArchivedExploration $exploration, string $period, string $date, bool $hasSum = true): array
    {
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        if ($end < $start) {
            return ['missing' => [], 'incomplete' => [], 'days' => 0];
        }
        $periodDays = (int) round((strtotime($end . ' 00:00:00 UTC') - strtotime($start . ' 00:00:00 UTC')) / 86400) + 1;
        $name = $exploration->incompleteRawName();
        $archive = Archive::build($exploration->idSite, $period, $date);
        $archive->forceFetchingWithoutLaunchingArchiving();
        if ($hasSum && self::numeric($archive->getNumeric($name), $name) <= 0) {
            return ['missing' => [], 'incomplete' => [], 'days' => $periodDays];
        }
        $marks = self::storedPerDay($exploration->idSite, $start, $end, '', $name);
        ksort($marks);
        $missing = [];
        $incomplete = [];
        foreach ($marks as $day => $mark) {
            if ($mark >= 2) {
                $missing[] = (string) $day;
            } elseif ($mark > 0) {
                $incomplete[] = (string) $day;
            }
        }
        return ['missing' => $missing, 'incomplete' => $incomplete, 'days' => $periodDays];
    }

    /**
     * A numeric per day as the archives have it, by day (Y-m-d); starts no archiving.
     *
     * @return array<string, float>
     */
    private static function storedPerDay(int $idSite, string $start, string $end, string $segment, string $name): array
    {
        $days = Archive::build($idSite, 'day', $start . ',' . $end, $segment);
        $days->forceFetchingWithoutLaunchingArchiving();
        return self::perDay($days->getDataTableFromNumeric($name), $name, $start);
    }

    /**
     * A numeric per day of a day range, by day (Y-m-d).
     *
     * @return array<string, float>
     */
    private static function perDay(DataTable\DataTableInterface $tables, string $name, string $start): array
    {
        $byDay = [];
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$start => $tables] as $day => $table) {
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $day)) {
                continue;
            }
            $row = $table instanceof DataTable ? $table->getFirstRow() : false;
            $byDay[(string) $day] = $row !== false ? (float) $row->getColumn($name) : 0.0;
        }
        return $byDay;
    }

    /**
     * Which archive answers a period: its own, or, in a run that may build ranges (see the constructor) when the own one
     * is incomplete, a range of the same days if that covers more. Matomo 5 rebuilt a period that contains today for
     * all plugins without a plugin's newer partial day archives; weeks, months and years now add up the newest archive
     * of each sub-period (NewestSubperiodAggregation), so the range is a fallback for scheduled runs only.
     *
     * @return array{0: string, 1: string, 2: int, 3: int, 4: int} period, date, covered days, needed days, parts refused
     *         for memory (coverage())
     */
    public function source(ArchivedExploration $exploration, string $period, string $date, string $segment): array
    {
        // once per request: a flat or expanded report asks every sub table
        $cache = Cache::getTransientCache();
        $key = self::sourceKey($exploration, $period, $date, $segment);
        $cached = $cache->fetch($key);
        if (is_array($cached)) {
            return $cached;
        }
        $source = $this->chooseSource($exploration, $period, $date, $segment);
        $cache->save($key, $source);
        return $source;
    }

    public static function sourceKey(ArchivedExploration $exploration, string $period, string $date, string $segment): string
    {
        return 'FeinwerkDataExploration_source_' . md5((string) json_encode([$exploration->recordName(), $period, $date, $segment]));
    }

    /** @return array{0: string, 1: string, 2: int, 3: int, 4: int} */
    private function chooseSource(ArchivedExploration $exploration, string $period, string $date, string $segment): array
    {
        $own = [$period, $date, ...$this->coverage($exploration, $period, $date, $segment)];
        if (!$this->buildsRanges || !self::triesRange($own)) {
            return $own;
        }
        [$start, $end] = self::span($exploration->idSite, $period, $date);
        if ($end < $start) {
            return $own;
        }
        $range = $start . ',' . $end;
        return self::better($own, ['range', $range, ...$this->coverage($exploration, 'range', $range, $segment)]);
    }

    /**
     * Whether a range of the same days may cover more than the period's own archive: only for an incomplete week, month
     * or year none of whose parts was too large to add up (a range of its days would add up the same parts).
     *
     * @param array{0: string, 1: string, 2: int, 3: int, 4?: int} $own
     */
    public static function triesRange(array $own): bool
    {
        return $own[2] < $own[3] && $own[0] !== 'day' && $own[0] !== 'range' && (int) ($own[4] ?? 0) === 0;
    }

    /**
     * The source that covers more of its days (the range only when strictly better).
     *
     * @param array{0: string, 1: string, 2: int, 3: int, 4?: int} $own
     * @param array{0: string, 1: string, 2: int, 3: int, 4?: int} $range
     * @return array{0: string, 1: string, 2: int, 3: int, 4?: int}
     */
    public static function better(array $own, array $range): array
    {
        if ($range[3] <= 0) {
            return $own;
        }
        $ownShare = $own[3] > 0 ? $own[2] / $own[3] : 1.0;
        return $range[2] / $range[3] > $ownShare ? $range : $own;
    }

    /** Matomo answers a numeric record by name (with _metadata), or with the value alone */
    private static function numeric(mixed $value, string $name): float
    {
        $value = is_array($value) ? ($value[$name] ?? 0) : $value;
        return is_numeric($value) ? (float) $value : 0.0;
    }

    /**
     * @param array{match: string, groups: list<array>}|null $readFilters the conditions applied to the period
     */
    public function read(ArchivedExploration $exploration, string $period, string $date, string $segment, int $idSubtable, ?array $readFilters): DataTable
    {
        try {
            $table = $this->records->table($exploration->idSite, $period, $date, $segment, $exploration->recordName(), $idSubtable > 0 ? $idSubtable : null);
        } catch (\Throwable $e) {
            if ($idSubtable <= 0) {
                throw $e;
            }
            // a sub table id of an older version or of a row that is gone
            return new DataTable();
        }
        if (!$table instanceof DataTable) {
            return new DataTable();
        }
        $definition = $exploration->definition;
        $isDay = $period === 'day' && !Period::isMultiplePeriod($date, $period);
        $first = $table->getFirstRow();
        $level = $first !== false ? max(1, (int) $first->getColumn(DayTree::LEVEL)) : 1;
        if ($definition->pivot !== null && $level === count($definition->dimensionIds) + 1) {
            $pivot = $this->pivotLevel($table, $exploration, $period, $date, $segment, $isDay);
            $pivot->setMetadata(SavedReportTable::LEVEL, $level);
            if ($definition->limit > 0 && $this->firstLevelRows($exploration, $period, $date, $segment) > $definition->limit) {
                $pivot->setMetadata(SavedReportTable::ROWS_LEFT_OUT, true);
            }
            return $pivot;
        }
        $table->setMetadata(SavedReportTable::LEVEL, $level);
        // an upper level: number conditions apply to the combinations, as live; a row stays when one of its combinations
        // passes, with its own totals. A combination is checked with the labels of its whole path, as the flat read does
        // (a condition on an upper dimension), so the deepest level asks the path too when a condition names an upper one.
        $levels = count($definition->dimensionIds);
        $rowLevel = $first !== false ? (int) $first->getColumn(DayTree::LEVEL) : 1;
        $byCombinations = $readFilters !== null && $first !== false
            && ($rowLevel < $levels || ($rowLevel > 1 && self::namesALevelAbove($readFilters, $rowLevel)))
            ? $this->passingRows($exploration, $period, $date, $segment, $idSubtable, $readFilters, $isDay)
            : null;
        foreach ($table->getRows() as $id => $row) {
            $stored = (string) $row->getColumn('label');
            $this->prepare($row, $exploration, $isDay);
            if ($byCombinations !== null ? !isset($byCombinations[$stored]) : ($readFilters !== null && !$this->keeps($row, $readFilters, [], $exploration))) {
                $table->deleteRow($id);
                continue;
            }
            // the level was only for the filters; it is no part of the report (the API would show it)
            $row->deleteMetadata(DayTree::LEVEL);
            $row->deleteMetadata('fwde_empty');
        }
        $sort = $this->sortColumn($definition, $isDay);
        $ascending = strtolower($definition->sortOrder) === 'asc';
        if ($sort !== 'label' || !TimeOrder::sort($table, $this->dimension($exploration, $level), $exploration->idSite, $ascending)) {
            $table->filter('Sort', [$sort, $ascending ? 'asc' : 'desc', $sort === 'label']);
        }
        if ($idSubtable <= 0) {
            self::cut($table, $definition);
        } elseif ($definition->limit > 0 && $this->firstLevelRows($exploration, $period, $date, $segment) > $definition->limit) {
            $table->setMetadata(SavedReportTable::ROWS_LEFT_OUT, true);
        }
        return $table;
    }

    /** the saved row limit, on the first level; the table says when it leaves rows out */
    public static function cut(DataTable $firstLevel, ExplorationDefinition $definition): void
    {
        if ($definition->limit > 0 && $firstLevel->getRowsCount() > $definition->limit) {
            $firstLevel->filter('Limit', [0, $definition->limit]);
            $firstLevel->setMetadata(SavedReportTable::ROWS_LEFT_OUT, true);
        }
    }

    /** the stored rows of the first level (a number condition leaves rows out whatever their number) */
    private function firstLevelRows(ArchivedExploration $exploration, string $period, string $date, string $segment): int
    {
        try {
            return (int) $this->records->table($exploration->idSite, $period, $date, $segment, $exploration->recordName())?->getRowsCount();
        } catch (\Throwable $e) {
            return 0;
        }
    }

    /** whether a text condition names the label column of a level above the given one */
    private static function namesALevelAbove(array $readFilters, int $level): bool
    {
        $above = array_slice(ExplorationDefinition::LABEL_COLUMNS, 0, $level - 1);
        foreach ($readFilters['groups'] as $group) {
            foreach ($group['filters'] as $filter) {
                if (in_array((string) $filter['target'], $above, true)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * The stored labels of the asked table's rows that pass the read conditions: a row of the deepest row level by
     * its own values and the labels of its whole path, a row above it when one of its combinations (deepest rows below
     * it) passes. One stored table at a time from the record's first one (a table is stored before its sub tables), so
     * a sub table knows the labels above it; a wide exploration's whole record at once would need gigabytes. A cut
     * level's "Others" is no combination. A table that cannot be read is an error: without it rows would be missing.
     *
     * @return array<string, true>
     */
    private function passingRows(ArchivedExploration $exploration, string $period, string $date, string $segment, int $idSubtable, array $readFilters, bool $isDay): array
    {
        $levels = count($exploration->definition->dimensionIds);
        $name = $exploration->recordName();
        $start = $idSubtable > 0 ? $name . '_' . $idSubtable : $name;
        $passing = [];
        // sub table id => the texts of the labels above it (null: no value), by level; 0 is the record's first table
        $pathOf = [0 => []];
        // sub table id => the row of the asked table it lies under
        $under = [];
        $startDone = false;
        foreach ($this->records->tables($exploration->idSite, $period, $date, $segment, $name) as $blob) {
            $isStart = $blob['name'] === $start;
            $id = $blob['name'] === $name ? 0 : (int) substr((string) $blob['name'], strlen($name) + 1);
            if (!array_key_exists($id, $pathOf)) {
                continue;
            }
            $path = $pathOf[$id];
            unset($pathOf[$id]);
            $top = $under[$id] ?? null;
            unset($under[$id]);
            $below = $isStart || $top !== null;
            if (($below && $top !== null && isset($passing[$top])) || (!$below && $startDone)) {
                continue;
            }
            $stored = DataTable::fromSerializedArray((string) $blob['value']);
            // above the asked table only one sub table leads to it: Matomo numbers each sub table before its own
            // sub tables, so it is the one with the largest id up to the asked one
            $way = 0;
            $wayPath = [];
            foreach ($stored->getRows() as $row) {
                $label = (string) $row->getColumn('label');
                if ($label === (string) DataTable::LABEL_SUMMARY_ROW && !$isStart) {
                    continue;
                }
                $of = $top ?? $label;
                if ($below && isset($passing[$of])) {
                    continue;
                }
                $next = abs((int) $row->getIdSubDataTable());
                if ($next > 0 && (int) $row->getColumn(DayTree::LEVEL) < $levels) {
                    // a table above the asked one leads to it or not: its rows' labels are kept only on the way there
                    if ($label === (string) DataTable::LABEL_SUMMARY_ROW) {
                        continue;
                    }
                    if ($below) {
                        $this->prepare($row, $exploration, $isDay);
                        $pathOf[$next] = array_merge($path, [$this->conditionText($row, $exploration)]);
                        $under[$next] = $of;
                    } elseif (!$startDone && $next <= $idSubtable && $next > $way) {
                        $this->prepare($row, $exploration, $isDay);
                        $way = $next;
                        $wayPath = array_merge($path, [$this->conditionText($row, $exploration)]);
                    }
                    continue;
                }
                if (!$below) {
                    continue;
                }
                $this->prepare($row, $exploration, $isDay);
                if ($this->keeps($row, $readFilters, $path, $exploration)) {
                    $passing[$of] = true;
                }
            }
            Common::destroy($stored);
            if ($way > 0) {
                $pathOf[$way] = $wayPath;
            }
            if ($isStart) {
                $startDone = true;
                // the tables above that led nowhere: their sub tables are not the asked one's
                $pathOf = array_intersect_key($pathOf, $under);
            }
            if ($startDone && $pathOf === []) {
                // nothing below the asked table is still to come: the rest of the record is not read
                break;
            }
        }
        return $passing;
    }

    /**
     * The pivot level under one row (rows and pivot, archived): the period's top values (from the totals
     * per value Matomo added up for the period; every weekday in order for the weekday pivot) under every row, a value
     * the row lacks with the metric's empty value, then "Others" with the row's rest where every metric adds up across
     * the values, as the live report (Engine/ReportLevels::pivotLevel).
     */
    public function pivotLevel(DataTable $cells, ArchivedExploration $exploration, string $period, string $date, string $segment, bool $isDay): DataTable
    {
        $definition = $exploration->definition;
        $idSite = $exploration->idSite;
        $catalog = $this->catalog ?? new DimensionCatalog();
        $pivot = $catalog->get($idSite, (string) $definition->pivot['dimension']);
        $limit = (int) $definition->pivot['limit'];
        $first = $definition->metricIds[0];

        [$values, $cut] = $this->pivotValues($exploration, $period, $date, $segment, $isDay, $pivot);

        $byLabel = [];
        foreach ($cells->getRows() as $row) {
            $byLabel[(string) $row->getColumn('label')] = $row->getColumns();
        }
        $out = new DataTable();
        $shown = [];
        foreach ($values as $value) {
            $label = DayTree::label(ReportLevels::fold($value['raw']));
            $shown[$label] = true;
            $columns = $byLabel[$label] ?? null;
            $row = ['label' => $pivot !== null ? $pivot->formatLabel($value['raw'], $idSite) : (string) $value['raw']];
            foreach ($definition->metricIds as $metricId) {
                $row[$metricId] = $columns === null ? Explorer::metricValue($metricId, null) : StoredMetrics::value($metricId, $columns, $isDay);
            }
            $out->addRow(new DataTable\Row([DataTable\Row::COLUMNS => $row]));
        }

        $metrics = new MetricCatalog();
        $pivotScope = $pivot !== null ? (new Explorer($catalog, $metrics, (new LimitsProvider())->get()))->pivotScope($definition, $pivot, $idSite) : '';
        $othersMetrics = $pivot === null || $pivot->id === ExplorationDefinition::PIVOT_WEEKDAY ? [] : array_filter(
            $definition->metricIds,
            static fn (string $id): bool => ($metric = $metrics->get($id, $idSite)) !== null && Additivity::addsUpAcross($pivot, $metric, $pivotScope)
        );
        if ($cut && $othersMetrics !== [] && count($othersMetrics) === count($definition->metricIds)) {
            $rest = [];
            foreach ($byLabel as $label => $columns) {
                if (isset($shown[$label])) {
                    continue;
                }
                foreach ($columns as $column => $number) {
                    if ($column !== 'label' && $column !== DayTree::LEVEL && is_numeric($number)) {
                        $rest[$column] = ($rest[$column] ?? 0) + $number;
                    }
                }
            }
            $row = ['label' => Piwik::translate('General_Others')];
            foreach ($definition->metricIds as $metricId) {
                $row[$metricId] = StoredMetrics::value($metricId, $rest, $isDay);
            }
            $out->addRow(new DataTable\Row([DataTable\Row::COLUMNS => $row]));
        }
        return $out;
    }

    /**
     * The pivot values a period shows, the same under every row: read once for a report that asks for many rows.
     *
     * @return array{0: list<array{label: string, raw: string|null}>, 1: bool} the values and whether more were cut
     */
    private function pivotValues(ArchivedExploration $exploration, string $period, string $date, string $segment, bool $isDay, ?DimensionDefinition $pivot): array
    {
        $key = implode('|', [$exploration->recordName(), $period, $date, $segment]);
        if (isset($this->pivotValuesOf[$key])) {
            return $this->pivotValuesOf[$key];
        }
        $limit = (int) $exploration->definition->pivot['limit'];
        $first = $exploration->definition->metricIds[0];
        $values = [];
        if ($pivot !== null && $pivot->id === ExplorationDefinition::PIVOT_WEEKDAY) {
            foreach (range(1, 7) as $day) {
                $values[] = ['label' => (string) $day, 'raw' => (string) $day];
            }
            $cut = false;
        } else {
            $totals = $this->records->table($exploration->idSite, $period, $date, $segment, $exploration->pivotTotalsName());
            foreach ($totals !== null ? $totals->getRows() : [] as $row) {
                $label = (string) $row->getColumn('label');
                if ($label === (string) DataTable::LABEL_SUMMARY_ROW) {
                    continue;
                }
                $stored = $row->getMetadata(DayTree::RAW);
                $values[] = ['label' => $label, 'raw' => is_string($stored) ? $stored : DayTree::raw($label),
                    'value' => (float) StoredMetrics::value($first, $row->getColumns(), $isDay)];
            }
            usort($values, static fn (array $a, array $b): int => [$b['value'], $a['label']] <=> [$a['value'], $b['label']]);
            $cut = count($values) > $limit;
            $values = array_slice($values, 0, $limit);
        }
        return $this->pivotValuesOf[$key] = [$values, $cut];
    }

    /** a row's label formatted, its stored value kept, its metrics computed, the stored columns removed */
    public function prepare(DataTable\Row $row, ArchivedExploration $exploration, bool $isDay): void
    {
        $columns = $row->getColumns();
        $level = max(1, (int) ($columns[DayTree::LEVEL] ?? 1));
        $label = (string) $row->getColumn('label');
        if ($label === (string) DataTable::LABEL_SUMMARY_ROW) {
            $row->setColumn('label', Piwik::translate('General_Others'));
        } else {
            $stored = $row->getMetadata(DayTree::RAW);
            $raw = is_string($stored) ? $stored : DayTree::raw($label);
            $row->deleteMetadata(DayTree::RAW);
            $dimension = $this->dimension($exploration, $level);
            $row->setColumn('label', $dimension !== null ? $dimension->formatLabel($raw, $exploration->idSite) : (string) $raw);
            $row->setMetadata($level === 1 ? 'fwde_value' : 'fwde_value' . $level, $raw);
            // the visitor log of a first-level row (a deeper row read by its sub table id knows no parent value)
            $rowSegment = $level === 1 && $dimension !== null ? $dimension->segmentFor($raw) : null;
            if ($rowSegment !== null) {
                $row->setMetadata('segment', $rowSegment);
            }
            if ($dimension !== null && ($raw === null || $raw === '' || $row->getColumn('label') === $dimension->formatLabel(null, $exploration->idSite))) {
                $row->setMetadata('fwde_empty', true);
            }
        }
        $row->setMetadata(DayTree::LEVEL, $level);
        foreach ($exploration->definition->metricIds as $metricId) {
            $value = StoredMetrics::value($metricId, $columns, $isDay);
            foreach (StoredMetrics::columns($metricId) as $stored) {
                $row->deleteColumn($stored);
            }
            if ($value !== null) {
                $row->setColumn($metricId, $value);
            }
        }
        $row->deleteColumn(DayTree::LEVEL);
    }

    /**
     * What a text condition on a prepared row's own level reads: its label in the language the conditions are written in
     * (FilterLanguage), whatever the viewer's; null without a value.
     */
    private function conditionText(DataTable\Row $row, ArchivedExploration $exploration): ?string
    {
        if ($row->getMetadata('fwde_empty')) {
            return null;
        }
        $level = (int) $row->getMetadata(DayTree::LEVEL);
        $raw = $row->getMetadata($level === 1 ? 'fwde_value' : 'fwde_value' . $level);
        $dimension = $this->dimension($exploration, $level);
        if ($raw === false || $dimension === null) {
            // the "Others" row, or a dimension that is gone
            return (string) $row->getColumn('label');
        }
        return FilterLanguage::translating(static fn (): string => $dimension->formatLabel((string) $raw, $exploration->idSite));
    }

    /**
     * @param list<?string> $path the texts of the labels above the row, by level (null: no value)
     */
    private function keeps(DataTable\Row $row, array $readFilters, array $path, ArchivedExploration $exploration): bool
    {
        // a code's label as conditionText() gives the rows' labels, for conditions stored as codes: once per
        // exploration and read
        $codes = $this->codeLabels[$exploration->idSaved] ??= new CodeLabels(
            function (string $target, string $code) use ($exploration): string {
                $at = array_search($target, ExplorationDefinition::LABEL_COLUMNS, true);
                $dimension = $at !== false ? $this->dimension($exploration, $at + 1) : null;
                return $dimension !== null ? FilterLanguage::translating(static fn (): string => $dimension->formatLabel($code, $exploration->idSite)) : $code;
            }
        );
        $level = (int) $row->getMetadata(DayTree::LEVEL);
        $column = ExplorationDefinition::LABEL_COLUMNS[$level - 1] ?? null;
        $text = function (string $target) use ($row, $column, $path, $level, $exploration): ?string {
            if ($target !== $column) {
                $at = array_search($target, ExplorationDefinition::LABEL_COLUMNS, true);
                return $at !== false && $at < $level - 1 ? ($path[$at] ?? null) : null;
            }
            return $this->conditionText($row, $exploration);
        };
        $value = static fn (string $metricId) => is_numeric($v = $row->getColumn($metricId)) ? $v + 0 : null;
        return ReadFilter::keep($readFilters, $text, $value, $codes);
    }

    /** the saved sort; a distinct metric outside a day sorts by the first stored sum, a label column by the label */
    public function sortColumn(ExplorationDefinition $definition, bool $isDay): string
    {
        $sort = $definition->sortColumn;
        if (in_array($sort, ExplorationDefinition::LABEL_COLUMNS, true)) {
            return 'label';
        }
        if (in_array($sort, $definition->metricIds, true) && ($isDay || StoredMetrics::value($sort, [$sort => 1], false) !== null)) {
            return $sort;
        }
        foreach ($definition->metricIds as $metricId) {
            if (StoredMetrics::value($metricId, [$metricId => 1], false) !== null) {
                return $metricId;
            }
        }
        return $definition->metricIds[0] ?? 'label';
    }

    public function dimension(ArchivedExploration $exploration, int $level): ?DimensionDefinition
    {
        $id = $exploration->definition->dimensionIds[$level - 1] ?? null;
        if ($id === null) {
            return null;
        }
        $key = $exploration->idSite . '/' . $id;
        if (!array_key_exists($key, $this->dimensionCache)) {
            $this->dimensionCache[$key] = ($this->catalog ?? new DimensionCatalog())->get($exploration->idSite, $id);
        }
        return $this->dimensionCache[$key];
    }

    /**
     * How many of these days (the website's days, from its midnight to the next) have visits of the segment in the raw
     * data.
     *
     * @param list<string> $days
     */
    private static function daysWithRawVisits(int $idSite, array $days, string $segment): int
    {
        return count(self::rawVisitDays($idSite, $days, $segment));
    }

    /**
     * Which of these days (the website's days, from its midnight to the next) have visits of the segment in the raw
     * data: one indexed query (idsite, visit time) for the days not asked yet in this request. A report's table
     * (coverage) and its notes (missingRanges) look at the same days, so the raw data is read once per request and
     * segment.
     *
     * @param list<string> $days
     * @return list<string>
     */
    private static function rawVisitDays(int $idSite, array $days, string $segment): array
    {
        $cache = Cache::getTransientCache();
        $key = 'fwde_raw_visit_days_' . $idSite . '_' . md5(trim($segment));
        $known = $cache->fetch($key);
        $known = is_array($known) ? $known : [];
        $ask = array_values(array_filter($days, static fn (string $day): bool => !array_key_exists($day, $known)));
        foreach ($ask as $day) {
            $known[$day] = false;
        }
        foreach (self::queryRawVisitDays($idSite, $ask, trim($segment)) as $day) {
            $known[$day] = true;
        }
        if ($ask !== []) {
            $cache->save($key, $known);
        }
        $found = array_values(array_filter($days, static fn (string $day): bool => $known[$day]));
        sort($found);
        return $found;
    }

    /**
     * @param list<string> $days
     * @param string $segment '' for every visit; else only the segment's visits count (a day the segment has none of is
     *                        without visits for its report, also when others visited)
     * @return list<string> the days with raw visits
     */
    private static function queryRawVisitDays(int $idSite, array $days, string $segment = ''): array
    {
        if ($segment === '' || $days === []) {
            return self::queryRawDays($idSite, array_values($days), '');
        }
        // with a segment the check reads whole visits (and their actions), not only the index of visit times: kept for
        // the next views, and on a slow database every visit counts instead (a day may then show as missing)
        $cache = Cache::getLazyCache();
        $key = 'FeinwerkDataExploration_raw_days_' . $idSite . '_' . md5($segment . '|' . implode(',', $days));
        $cached = $cache->fetch($key);
        if (is_array($cached)) {
            return $cached;
        }
        try {
            $found = self::queryRawDays($idSite, array_values($days), $segment);
        } catch (RawProbeTooSlow $e) {
            return self::queryRawDays($idSite, array_values($days), '');
        }
        $yesterday = Date::factoryInTimezone('yesterday', Site::getTimezoneFor($idSite))->toString();
        $cache->save($key, $found, max($days) >= $yesterday ? self::SEGMENT_PROBE_TTL_RECENT : self::SEGMENT_PROBE_TTL_PAST);
        return $found;
    }

    /**
     * @param list<string> $days
     * @return list<string>
     * @throws RawProbeTooSlow when the check with a segment hits its time limit
     */
    private static function queryRawDays(int $idSite, array $days, string $segment): array
    {
        $days = array_values($days);
        if ($days === []) {
            return [];
        }
        $timezone = Site::getTimezoneFor($idSite);
        $cases = [];
        $ranges = [];
        $rangeBind = [];
        foreach ($days as $n => $day) {
            // the website's midnight in UTC as Matomo's periods do it (setTimezone, not a factory timezone, which reads
            // the string as UTC); the next day's midnight, so a day of the time change has 23 or 25 hours
            $from = Date::factory($day . ' 00:00:00')->setTimezone($timezone)->getDatetime();
            $to = Date::factory($day . ' 00:00:00')->addDay(1)->setTimezone($timezone)->getDatetime();
            // literals in the CASE (Matomo's segment query takes the bind values of its WHERE only); both are
            // Matomo's own 'Y-m-d H:i:s'
            if (!preg_match(self::DATETIME, $from) || !preg_match(self::DATETIME, $to)) {
                continue;
            }
            $cases[] = "WHEN log_visit.visit_last_action_time >= '" . $from . "' AND log_visit.visit_last_action_time < '" . $to . "' THEN " . $n;
            $ranges[] = '(log_visit.visit_last_action_time >= ? AND log_visit.visit_last_action_time < ?)';
            array_push($rangeBind, $from, $to);
        }
        if ($cases === []) {
            return [];
        }
        $select = 'CASE ' . implode(' ', $cases) . ' END AS fwde_day';
        $where = 'log_visit.idsite = ? AND (' . implode(' OR ', $ranges) . ')';
        $bind = array_merge([$idSite], $rangeBind);
        if ($segment === '') {
            $rows = Db::fetchAll(
                'SELECT ' . $select . ' FROM ' . Common::prefixTable('log_visit') . ' AS log_visit WHERE ' . $where . ' GROUP BY fwde_day',
                $bind
            );
        } else {
            // the days' own span, so Matomo checks "without" conditions on actions (!=, !@) against a visit's actions
            // of those days, not one action at a time
            $first = Date::factory(min($days) . ' 00:00:00')->setTimezone($timezone);
            $last = Date::factory(max($days) . ' 00:00:00')->addDay(1)->setTimezone($timezone)->subSeconds(1);
            $query = (new Segment($segment, [$idSite], $first, $last))->getSelectQuery($select, 'log_visit', $where, $bind, false, 'fwde_day');
            $db = Db::get();
            $sql = StatementTimeLimit::apply(StatementTimeLimit::tag($query['sql']), self::SEGMENT_PROBE_SECONDS, (string) $db->getServerVersion());
            try {
                $rows = $db->fetchAll($sql, $query['bind']);
            } catch (\Exception $e) {
                if (StatementTimeLimit::isTimeoutError($e, $db)) {
                    throw new RawProbeTooSlow();
                }
                throw $e;
            }
        }
        $found = [];
        foreach ($rows as $row) {
            if ($row['fwde_day'] !== null && isset($days[(int) $row['fwde_day']])) {
                $found[] = $days[(int) $row['fwde_day']];
            }
        }
        sort($found);
        return $found;
    }

    /**
     * The period's first and last day from the website's creation to today, in the website's timezone.
     *
     * @return array{0: string, 1: string}
     */
    public static function span(int $idSite, string $period, string $date): array
    {
        [$first, $last] = self::days($idSite, $period, $date);
        return [$first, min($last, Date::factoryInTimezone('today', Site::getTimezoneFor($idSite))->toString())];
    }

    /**
     * The period's first and last day from the website's creation on, days to come included.
     *
     * @return array{0: string, 1: string}
     */
    public static function days(int $idSite, string $period, string $date): array
    {
        $built = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date);
        return [max($built->getDateStart()->toString(), substr((string) Site::getCreationDateFor($idSite), 0, 10)), $built->getDateEnd()->toString()];
    }
}
