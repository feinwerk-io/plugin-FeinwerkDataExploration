<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Explorer;
use Piwik\Site;

/**
 * The first rows of an archived result over time. Each point is a day, a week or a month as Matomo archived it: a week
 * or month the period cuts, or one whose own archive lacks days Matomo has archived since, is added up from its days. A
 * point whose days the archive lacks has no value, and neither has a row that is not among the rows an archive keeps
 * (it is part of "Others" there). Only stored archives are read, none is built.
 *
 * Days stored as they were counted before whole visits counted (KeptDays) are points too, but no point adds up both ways: it
 * has the days of the way that has more of them, and says so where that is the earlier one.
 */
final class ArchivedTrend
{
    /** days up to about three months, weeks up to two years, months beyond */
    private const MAX_DAYS = 92;
    private const MAX_DAYS_IN_WEEKS = 731;

    /** the most points of a line; a longer period shows its last ones */
    private const MAX_POINTS = 120;

    /** the most days read for points without a complete archive of their own; further ones stay without a value */
    private const MAX_DAY_READS = 370;

    private readonly ArchivedReportReader $reader;

    public function __construct(private readonly DimensionCatalog $catalog)
    {
        $this->reader = new ArchivedReportReader($catalog);
    }

    /**
     * The points of the days $first to $last (YYYY-MM-DD): each with its first day (time), its last one (until) and the
     * archives that hold it ([period, day] pairs). A period of more points than a line shows ends today at the latest.
     *
     * @return array{0: 'day'|'week'|'month', 1: list<array{time: string, until: string, reads: list<array{0: string, 1: string}>}>}
     */
    public static function points(string $first, string $last, string $today = ''): array
    {
        $days = self::daysBetween($first, $last) + 1;
        $unit = $days <= self::MAX_DAYS ? 'day' : ($days <= self::MAX_DAYS_IN_WEEKS ? 'week' : 'month');
        $points = [];
        for ($day = $first; $day <= $last; $day = self::addDays($points[count($points) - 1]['until'], 1)) {
            [$from, $until] = match ($unit) {
                'day' => [$day, $day],
                // by the number of the weekday (1 Monday to 7 Sunday), not by a relative date: those follow PHP's timezone
                'week' => [self::addDays($day, 1 - (int) gmdate('N', self::time($day))), self::addDays($day, 7 - (int) gmdate('N', self::time($day)))],
                'month' => [substr($day, 0, 8) . '01', gmdate('Y-m-t', self::time($day))],
            };
            $whole = $from === $day && $until <= $last;
            $until = min($until, $last);
            $points[] = ['time' => $day, 'until' => $until, 'reads' => $whole ? [[$unit, $day]] : self::dayReads(self::days($day, $until))];
        }
        if (count($points) > self::MAX_POINTS && $today !== '') {
            $points = array_values(array_filter($points, static fn (array $point): bool => $point['time'] <= $today));
        }
        return [$unit, array_slice($points, -self::MAX_POINTS)];
    }

    /**
     * @param string $period the period asked for (its days from the website's creation on are the axis)
     * @param array{0: string, 1: string, 2: string} $source the archive that answered the period: [period, date, segment]
     * @param ExplorationDefinition $shown the exploration with the sort its rows are shown in
     * @param list<string> $answered the metrics the archive answers for the period
     * @param int $lines the number of rows
     * @param string|null $today null: the website's today
     * @param KeptPeriod|null $kept the days kept in the earlier way of counting when they answered the period: the rows come
     *                              from there
     * @return array{unit: string, points: int, missing: int, cut: int, changed: string|null, rows: list<array<string, int|float|string|bool|null>>}
     *         changed: the first day counted the new way after the last one counted the earlier way, null unless the
     *         points have both
     */
    public function read(ArchivedExploration $exploration, string $period, string $date, array $source, ExplorationDefinition $shown, array $answered, int $lines, ?string $today = null, ?KeptPeriod $kept = null): array
    {
        $today ??= Date::factoryInTimezone('today', Site::getTimezoneFor($exploration->idSite))->toString();
        [$fromPeriod, $fromDate, $segment] = $source;
        [$first, $last] = ArchivedReportReader::days($exploration->idSite, $period, $date);
        [$unit, $points] = self::points($first, $last, $today);
        if ($points === []) {
            return ['unit' => $unit, 'points' => 0, 'missing' => 0, 'cut' => 0, 'changed' => null, 'rows' => []];
        }
        $rows = $kept !== null ? $kept->combinations($this->catalog)->best($kept->exploration, $fromPeriod, $fromDate, $segment, $shown, $lines)
            : (new CombinationReader($this->catalog))->best($exploration, $fromPeriod, $fromDate, $segment, $shown, $lines);
        $new = $this->storedDays($exploration, $unit, $points[0]['time'], min($last, $today), $segment);
        // the earlier way can have something to show only where a day with visits, or a whole week or month (Matomo may have
        // deleted the reports of its days), is not stored in the new way
        $isShort = $kept !== null || $new['missing'] !== []
            || array_filter($points, static fn (array $point): bool => $point['reads'][0][0] !== 'day'
                && ($new['own'][$point['time']] ?? 0) <= self::daysBetween($point['time'], min($point['until'], $today))) !== [];
        $earlier = $isShort ? $exploration->earlier() : null;
        $old = $earlier === null ? ['markers' => [], 'missing' => [], 'own' => []] : $this->storedDays($earlier, $unit, $points[0]['time'], min($last, $today), $segment);

        $values = [];
        $cut = [];
        $isEarlier = [];
        $isQuiet = [];
        $leavesOut = [];
        $newDays = [];
        $oldDays = [];
        $missing = 0;
        $dayReads = 0;
        // the newest first: if the days to read run out, the oldest points stay without a value
        foreach (array_reverse($points, true) as $n => $point) {
            if ($point['time'] > $today) {
                continue;
            }
            $days = self::days($point['time'], min($point['until'], $today));
            $stored = self::storedOf($days, $new['markers']);
            $storedEarlier = self::storedOf($days, $old['markers']);
            [$of, $from] = [$exploration, $new];
            // a week or month cut by the end of the period has only its days up to there, not those its own sum holds
            $isWhole = $point['reads'][0][0] !== 'day';
            $newCount = (int) max(count($stored), $isWhole ? $new['own'][$point['time']] ?? 0 : 0);
            $keptCount = (int) max(count($storedEarlier), $isWhole ? $old['own'][$point['time']] ?? 0 : 0);
            $isQuiet[$n] = $newCount === 0 && $keptCount === 0;
            if ($earlier !== null && KeptDays::areShown($newCount, $keptCount)) {
                [$of, $from] = [$earlier, $old];
                $isEarlier[$n] = true;
                $oldDays = array_merge($oldDays, $storedEarlier === [] ? [$point['time']] : $storedEarlier);
                // the days counted the new way alone do not go into this sum, and they are no gap either
                $lacking = array_values(array_diff(array_intersect($days, $from['missing']), $stored));
                $leavesOut[$n] = array_diff($stored, $storedEarlier) !== [];
                $stored = $storedEarlier;
            } else {
                // days stored only in the earlier way do not go into this sum, and they are no gap: the point is incomplete
                $left = array_values(array_diff($storedEarlier, $stored));
                $leavesOut[$n] = $left !== [];
                $oldDays = array_merge($oldDays, $left);
                $newDays = array_merge($newDays, $newCount > 0 && $stored === [] ? [$point['time']] : $stored);
                $lacking = array_values(array_diff(array_intersect($days, $from['missing']), $storedEarlier));
            }
            if ($lacking === [$today]) {
                // today is archived later: the point has its days so far, a point of today alone no value yet
                if ($days === [$today]) {
                    continue;
                }
            } elseif ($lacking !== []) {
                $missing++;
                continue;
            }
            $reads = $point['reads'];
            if ($reads[0][0] === 'day' || ($from['own'][$point['time']] ?? 0) < count($stored)) {
                $reads = self::dayReads($stored);
                $dayReads += $unit === 'day' ? 0 : count($reads);
                if ($dayReads > self::MAX_DAY_READS) {
                    $missing++;
                    continue;
                }
            }
            [$values[$n], $cut[$n]] = $this->columnsOf($of, $reads, $segment, $rows);
        }

        // a point without a visit belongs to the ones beside it, also where those have no value: to the earlier way where one of
        // them does
        $isQuietEarlier = [];
        $past = array_keys($isQuiet);
        foreach ([$past, array_reverse($past)] as $inOrder) {
            $isBeside = false;
            foreach ($inOrder as $n) {
                if (!$isQuiet[$n]) {
                    $isBeside = !empty($isEarlier[$n]);
                } elseif ($isBeside) {
                    $isQuietEarlier[$n] = true;
                }
            }
        }
        // a page or event in none of the points counted the earlier way: they say nothing about it, so no value there instead
        // of "no visits"; its line begins where it is counted. The visits are the same in both ways: a browser or a country
        // without a row had none
        $isOfActions = $isEarlier !== [] && $this->catalog->hasActionDimension($exploration->idSite, $exploration->definition->dimensionIds);
        $countedEarlier = array_fill_keys(array_merge(...array_map('array_keys', array_values(array_intersect_key($values, $isEarlier)))), true);
        $out = [];
        foreach ($rows as $line => $row) {
            $labels = [];
            foreach ($row->path() as $at => $raw) {
                $dimension = $this->reader->dimension($exploration, $at + 1);
                $labels[ExplorationDefinition::LABEL_COLUMNS[$at]] = $dimension !== null ? $dimension->formatLabel($raw, $exploration->idSite) : (string) $raw;
            }
            foreach ($points as $n => $point) {
                $cells = $labels + ['time' => $point['time'], 'until' => $point['until']];
                $isUnknown = !isset($values[$n]) || isset($cut[$n][$row->key()])
                    || ($isOfActions && (!empty($isEarlier[$n]) || !empty($isQuietEarlier[$n])) && !isset($countedEarlier[$row->key()]));
                foreach ($answered as $metric) {
                    $columns = $values[$n][$row->key()] ?? null;
                    $cells[$metric] = $isUnknown ? null
                        : Explorer::metricValue($metric, $columns === null ? null : StoredMetrics::value($metric, $columns, $unit === 'day'));
                }
                $isPartial = $unit !== 'day' && ($point['reads'][0][0] !== $unit || $point['until'] >= $today || !empty($leavesOut[$n]));
                // as getTrend: a week still to come has no figures that could lack days
                $hasValue = array_filter(array_intersect_key($cells, array_flip($answered)), static fn ($value): bool => $value !== null) !== [];
                $out[] = $cells + ['fwde_line' => $line] + ($isPartial && $hasValue ? ['fwde_partial' => true] : [])
                    + (isset($values[$n]) && (!empty($isEarlier[$n]) || !empty($isQuietEarlier[$n])) ? ['fwde_earlier' => true] : []);
            }
        }
        return ['unit' => $unit, 'points' => count($points), 'missing' => $missing, 'cut' => count(array_filter($cut)),
            'changed' => self::changedOn($newDays, $oldDays), 'rows' => $out];
    }

    /**
     * The first day counted the new way after the last one that is stored in the earlier way alone.
     *
     * @param list<string> $new days stored in the new way
     * @param list<string> $old days stored in the earlier way alone
     */
    private static function changedOn(array $new, array $old): ?string
    {
        $after = $old === [] ? [] : array_filter($new, static fn (string $day): bool => $day > max($old));
        return $after === [] ? null : min($after);
    }

    /**
     * What the archives hold of an exploration's records: per day, and per week or month the number of days in its own sum.
     *
     * @return array{markers: array<string, float>, missing: list<string>, own: array<string, float>}
     */
    private function storedDays(ArchivedExploration $exploration, string $unit, string $first, string $last, string $segment): array
    {
        $days = $this->reader->archivedDays($exploration, $first, $last, $segment, false);
        return ['markers' => $days['markers'], 'missing' => $days['missing'],
            'own' => $unit === 'day' ? [] : $this->ownDays($exploration, $unit, $first, $last, $segment)];
    }

    /**
     * @param list<string> $days
     * @param array<string, float> $markers
     * @return list<string> the days with a record
     */
    private static function storedOf(array $days, array $markers): array
    {
        return array_values(array_filter($days, static fn (string $day): bool => ($markers[$day] ?? 0) > 0));
    }

    /**
     * How many days each week's or month's own archive holds, by its first day.
     *
     * @return array<string, float>
     */
    private function ownDays(ArchivedExploration $exploration, string $unit, string $first, string $last, string $segment): array
    {
        $archive = Archive::build($exploration->idSite, $unit, $first . ',' . $last, $segment);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $tables = $archive->getDataTableFromNumeric($exploration->markerName());
        $days = [];
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$tables] as $table) {
            $period = $table->getMetadata('period');
            $row = $table->getFirstRow();
            if ($period instanceof \Piwik\Period && $row !== false) {
                $days[$period->getDateStart()->toString()] = (float) $row->getColumn($exploration->markerName());
            }
        }
        return $days;
    }

    /**
     * The stored columns of the rows in these archives, added up, by the row's key (rows they lack are left out), and the
     * keys of the rows they hold only as part of "Others". Days a row is part of "Others" on are missing from its sum, as
     * in the archive of the whole week or month and in the table.
     *
     * @param list<array{0: string, 1: string}> $reads
     * @param list<StoredRow> $rows
     * @return array{0: array<string, array<string, int|float>>, 1: array<string, true>}
     */
    private function columnsOf(ArchivedExploration $exploration, array $reads, string $segment, array $rows): array
    {
        $ops = StoredMetrics::aggregationOps($exploration->definition->metricIds);
        $wanted = array_fill_keys(array_map(static fn (StoredRow $row): string => $row->key(), $rows), true);
        $sums = [];
        $cut = [];
        foreach ($reads as [$period, $day]) {
            $archive = Archive::build($exploration->idSite, $period, $day, $segment);
            $archive->forceFetchingWithoutLaunchingArchiving();
            foreach ($this->find($archive, $exploration->recordName(), null, $wanted, $cut) as $key => $columns) {
                foreach ($columns as $column => $value) {
                    if (!is_numeric($value)) {
                        continue;
                    }
                    $before = $sums[$key][$column] ?? null;
                    $sums[$key][$column] = $before === null ? $value + 0 : (($ops[$column] ?? 'sum') === 'max' ? max($before, $value + 0) : $before + $value);
                }
            }
        }
        return [$sums, array_diff_key($cut, $sums)];
    }

    /**
     * The wanted rows of one archive: the first level's table, then only the sub tables on their way.
     *
     * @param array<string, true> $wanted keys (StoredRow::key) below $parent
     * @param array<string, true> $cut gets the keys this archive holds only as part of "Others"
     * @return array<string, array<string, mixed>>
     */
    private function find(Archive $archive, string $name, ?StoredRow $parent, array $wanted, array &$cut): array
    {
        $table = $archive->getDataTable($name, $parent?->idSubtable);
        if (!$table instanceof DataTable) {
            return [];
        }
        $found = [];
        $others = null;
        $rows = StoredCombinations::rowsOf($table, $parent, $others);
        $others = $parent !== null ? $parent->others : $others;
        Common::destroy($table);
        $open = $wanted;
        foreach ($rows as $row) {
            $key = $row->key();
            if (isset($wanted[$key])) {
                $found[$key] = $row->columns;
                unset($open[$key]);
                continue;
            }
            $below = self::below($key, $wanted);
            if ($below === []) {
                continue;
            }
            $open = array_diff_key($open, $below);
            if ($row->idSubtable > 0) {
                $found += $this->find($archive, $name, $row, $below, $cut);
            } else {
                // its next level was not kept
                $cut += $below;
            }
        }
        if ($others !== null) {
            $cut += $open;
        }
        return $found;
    }

    /**
     * The wanted keys under a row.
     *
     * @param array<string, true> $wanted
     * @return array<string, true>
     */
    private static function below(string $key, array $wanted): array
    {
        return array_filter($wanted, static fn ($other): bool => str_starts_with((string) $other, $key . StoredRow::SEPARATOR), ARRAY_FILTER_USE_KEY);
    }

    /**
     * @param list<string> $days
     * @return list<array{0: string, 1: string}>
     */
    private static function dayReads(array $days): array
    {
        return array_map(static fn (string $day): array => ['day', $day], $days);
    }

    /** @return list<string> */
    private static function days(string $first, string $last): array
    {
        $days = [];
        for ($day = $first; $day <= $last; $day = self::addDays($day, 1)) {
            $days[] = $day;
        }
        return $days;
    }

    private static function daysBetween(string $first, string $last): int
    {
        return (int) round((self::time($last) - self::time($first)) / 86400);
    }

    private static function addDays(string $day, int $days): string
    {
        return gmdate('Y-m-d', self::time($day) + $days * 86400);
    }

    private static function time(string $day): int
    {
        return (int) strtotime($day . ' 00:00:00 UTC');
    }
}
