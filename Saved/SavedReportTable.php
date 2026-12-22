<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Cache;
use Piwik\DataTable;
use Piwik\DataTable\Row;
use Piwik\Period;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Plugins\FeinwerkDataExploration\Archive\BrowserBudget;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CoreArchiving;
use Piwik\Segment;
use Piwik\Site;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CombinationReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Additivity;
use Piwik\Plugins\FeinwerkDataExploration\Engine\CostGuard;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\PeriodGuard;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationWindow;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Explorer;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LazySlot;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ReportLevels;
use Piwik\Plugins\FeinwerkDataExploration\Query\ExplorationQueryBuilder;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\SavedReportMetric;

/**
 * The table of a saved exploration as a Matomo report (saved reports). One dimension without a pivot: the
 * explored table. Otherwise one level per row dimension and one for the pivot (ReportLevels, up to four): the first
 * level's values with their totals over what the text filters let through, in the order of the explored combinations,
 * each with a sub table id from its value path (subtableId()); idSubtable returns that value's next level from the
 * same (cached) result. Each column says how Matomo may combine it in an "Others" row or a total: summed where the
 * rows add up, skipped otherwise. Matomo's own sorting, paging and cutting apply as for any report.
 */
final class SavedReportTable
{
    /**
     * Table metadata: the level of the table's rows, 1 for the first dimension, 2 for a first-level row's sub table and
     * so on (the pivot is the level after the row dimensions). The report names its label column by it (Matomo shows a
     * sub table with a header of its own).
     */
    public const LEVEL = 'fwde_table_level';

    /** Table metadata: the metrics an archived table leaves out because they cannot be added up across days. */
    public const LEFT_OUT = 'fwde_left_out';

    /** Table metadata of an archived table: a part of the period was too large to add up within PHP's memory_limit. */
    public const MEMORY_REFUSED = 'fwde_archive_memory';

    /** Table metadata of an incomplete archived table: the period, date and segment of the archive that answered. */
    public const ARCHIVE_SOURCE = 'fwde_archive_source';

    /** table metadata: answered live because the archive does not hold the request's segment (no history comes for it) */
    public const SEGMENT_NOT_ARCHIVED = 'fwde_segment_not_archived';

    /** metadata: a number condition picks the last level's rows, which the rows above total regardless (true) */
    public const NUMBER_CONDITIONS = 'fwde_number_conditions';

    /**
     * Table metadata (true): the report leaves rows out, by its row limit or a number condition, so what its first level
     * adds up to is no total its values are a share of. On every level: Matomo relates an opened row's values to the
     * first level's total.
     */
    public const ROWS_LEFT_OUT = 'fwde_rows_left_out';

    private const LIVE = 'live';

    /** while set, a saved exploration answers only from its archive (ArchivedResult: never a second live run) */
    private static bool $archiveOnly = false;

    /**
     * Runs $fn with saved explorations answered from their archive alone: a period the archive holds no day of is
     * refused at once (ErrorArchivedResultLive), one it holds partly is answered with the days it holds; nothing runs
     * live. The page asks this after its own live run stopped (time limit, busy server, a period it refuses).
     *
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public static function archiveOnly(callable $fn): mixed
    {
        $before = self::$archiveOnly;
        self::$archiveOnly = true;
        try {
            return $fn();
        } finally {
            self::$archiveOnly = $before;
        }
    }

    private const FROM_ARCHIVE = 'archive';

    public function __construct(
        private readonly Explorer $explorer,
        private readonly ReportLevels $levels,
        private readonly DimensionCatalog $dimensions,
        private readonly MetricCatalog $metrics,
        private readonly Limits $limits = new Limits()
    ) {
    }

    /**
     * @param string $savedSegment the exploration's own segment; the request's narrows it (both apply), and a row's
     *                             visitor log keeps it
     * @param int $idSubtable 0 for the report, else the sub table id of a row with a next level
     * @param bool $flat an archived report with every level loaded (its sub tables are not asked for one by one)
     * @param KpiCardSettings|null $card a KPI card: one row with its metric for the period, or one table per day for a
     *                                   run of days (period day with a date range or lastN)
     */
    public function build(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, int $idSubtable = 0, ?KpiCardSettings $card = null, ?ArchivedExploration $archived = null, ?ArchivedReportReader $reader = null, bool $flat = false): DataTable\DataTableInterface
    {
        $segment = self::segment($savedSegment, $requestSegment);
        if ($card !== null) {
            return $this->card($idSite, $period, $date, $definition->withoutPivot(), $segment, $card->metric);
        }
        // the source that answered this period lately (live or archive): every level follows it, because the sub table
        // ids of the two differ, and a refused live run is not tried again while its result would still be fresh
        $sourceKey = $archived !== null && !Period::isMultiplePeriod($date, $period) ? self::sourceKey($idSite, $period, $date, $archived, $requestSegment) : null;
        $picked = $sourceKey !== null ? Cache::getLazyCache()->fetch($sourceKey) : false;
        if ($archived !== null) {
            // browser archiving in this request builds this exploration's days whatever the time budget
            BrowserBudget::markReading($archived->idSaved);
        }
        if (self::$archiveOnly) {
            PeriodGuard::checkRequest($period, $date);
            if ($archived === null) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorNoArchivedResult', ['idSaved']);
            }
        }
        if ($archived !== null) {
            // a range of the period's days is compared only in a scheduled run, never while a page waits
            $reader ??= new ArchivedReportReader($this->dimensions, ReportVisibility::currentContext()['runningTask']);
            if (self::$archiveOnly) {
                // a period of the days every website gets that the archive holds no day of: the page's own refusal
                // (time limit, busy) says more than an empty archive; a longer period shows the archive's notes
                if ($reader->source($archived, $period, $date, trim($requestSegment))[2] <= 0
                    && self::periodDays($idSite, $period, $date) <= $this->limits->maxDays) {
                    // not a day of it yet: "not ready" while the history will reach it, else not archived
                    if (self::archiveWillHold($idSite, $period, $date, $requestSegment, $archived)) {
                        throw new SavedReportUnavailable('FeinwerkDataExploration_ArchiveNotReady', [], 503);
                    }
                    throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultLive', ['period']);
                }
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
            if ($picked === self::FROM_ARCHIVE || ($picked !== self::LIVE && !self::servesLive($idSite, $period, $date, $archived, $reader, $requestSegment, $this->limits, $this->readsOnlyVisits($idSite, $definition, $segment)))) {
                $this->pick($sourceKey, self::FROM_ARCHIVE, $idSite, $period, $date);
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
        }
        try {
            if (count($definition->dimensionIds) < 2 && $definition->pivot === null) {
                $table = $this->explorer->explore($idSite, $period, $date, $definition, $segment);
                $combinations = $table->getRowsCount();
                // what the page reads beside its rows; an API client's CSV of the report would show it as a column
                foreach ($table->getRows() as $row) {
                    $row->deleteMetadata(ExplorationQueryBuilder::VISITS);
                }
            } else {
                $tree = $this->levels->tree($idSite, $period, $date, $definition, $segment);
                $combinations = self::combinations($tree, count($definition->dimensionIds));
                $table = self::level($tree, $idSubtable);
            }
        } catch (ExplorationException $e) {
            // refused (time limit, too many visits, every slot busy): the archive answers the report with the days it
            // holds; a row's next level asked with a live sub table id cannot be found in the archive, so it says so
            if ($archived === null || $reader === null || $sourceKey === null || $idSubtable > 0 || !self::isRefusal($e)) {
                throw $e;
            }
            $source = $reader->source($archived, $period, $date, trim($requestSegment));
            if ($source[2] > 0) {
                $this->pick($sourceKey, self::FROM_ARCHIVE, $idSite, $period, $date);
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
            // a period too large to add up within PHP's memory_limit will not be "ready" later either: the refusal stays
            if ($e->getTranslationKey() === 'FeinwerkDataExploration_ErrorBusy' || (int) ($source[4] ?? 0) > 0
                || !self::archiveWillHold($idSite, $period, $date, $requestSegment, $archived)) {
                throw $e;
            }
            throw new SavedReportUnavailable('FeinwerkDataExploration_ArchiveNotReady', [], 503);
        }
        $this->pick($sourceKey, self::LIVE, $idSite, $period, $date);
        $this->prefixRowSegments($table, $savedSegment);
        $this->decorate($table, $idSite, PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date), $definition, $definition->metricIds);
        $this->markNumberConditions($table, $definition);
        // as many combinations as the limit allows: there may be more
        if ($definition->limit > 0 && $combinations >= $definition->limit) {
            $table->setMetadata(self::ROWS_LEFT_OUT, true);
        }
        return $table;
    }

    /** the rows of the tree's last row dimension, the ones the row limit counts (a pivot's values come below them) */
    private static function combinations(array $nodes, int $levels): int
    {
        return $levels <= 1 ? count($nodes)
            : array_sum(array_map(static fn (array $node): int => self::combinations($node['children'], $levels - 1), $nodes));
    }

    /**
     * The cache key of the source that answered an archived exploration's period, per version and request segment. It
     * names the period's first and last day, not the date as asked: Matomo loads the rows of a flat report with the
     * period's first day as the date ("2026-11-01" for a monthly e-mail's "2026-11-09").
     */
    private static function sourceKey(int $idSite, string $period, string $date, ArchivedExploration $archived, string $requestSegment): string
    {
        try {
            $built = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date);
            $span = $built->getDateStart()->toString() . ',' . $built->getDateEnd()->toString();
        } catch (\Throwable $e) {
            $span = $date;
        }
        return 'fwde_report_source_' . md5(implode('|', [$idSite, $period, $span, $archived->recordName(), trim($requestSegment)]));
    }

    /** remembers the source as long as a live result of the period stays fresh */
    private function pick(?string $sourceKey, string $source, int $idSite, string $period, string $date): void
    {
        if ($sourceKey === null) {
            return;
        }
        try {
            $ttl = ExplorationWindow::for($idSite, $period, $date, $this->limits)->cacheTtl();
        } catch (\Throwable $e) {
            // no window (e.g. a period over the longest one): nothing is computed live, nothing to remember
            return;
        }
        Cache::getLazyCache()->save($sourceKey, $source, $ttl);
    }

    /**
     * The report from the archive: the period's own archive, or in a scheduled run a range of its days when that covers
     * more (ArchivedReportReader::source()). Its metadata says what answered and what it lacks: ARCHIVE_SOURCE, the archive
     * that answered (the report's notes read its days), `fwde_archive_coverage` [covered, needed] when it holds fewer
     * days with visits than the period has, LEFT_OUT the metrics it cannot add up across days (unique visitors) outside
     * a day.
     */
    private function fromArchive(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, int $idSubtable, ArchivedExploration $archived, ArchivedReportReader $reader, bool $flat = false): DataTable
    {
        $source = $reader->source($archived, $period, $date, trim($requestSegment));
        [$fromPeriod, $fromDate, $covered, $needed] = $source;
        // flat, every level comes with the first one: Matomo's flattener would ask this report for each row's next level
        $levels = count($definition->dimensionIds) + ($definition->pivot !== null ? 1 : 0);
        $table = $flat && $idSubtable <= 0 && $levels > 1
            ? (new CombinationReader($this->dimensions))->tree($archived, $fromPeriod, $fromDate, trim($requestSegment))
            : $reader->read($archived, $fromPeriod, $fromDate, trim($requestSegment), $idSubtable, $archived->readFilters());
        $table->setMetadata('fwde_archived', true);
        // the archive that answered, so the report's notes can name the days it lacks or built from incomplete raw data
        $table->setMetadata(self::ARCHIVE_SOURCE, [$fromPeriod, $fromDate, trim($requestSegment)]);
        if ($covered < $needed) {
            $table->setMetadata('fwde_archive_coverage', [$covered, $needed]);
        }
        if ((int) ($source[4] ?? 0) > 0) {
            $table->setMetadata(self::MEMORY_REFUSED, true);
        }
        $leftOut = $fromPeriod === 'day' ? [] : $archived->distinctMetrics();
        if ($leftOut !== []) {
            $table->setMetadata(self::LEFT_OUT, $leftOut);
        }
        $this->prefixRowSegments($table, $savedSegment);
        $this->decorate($table, $idSite, PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date), $definition, $definition->metricIds);
        $this->markNumberConditions($table, $definition);
        return $table;
    }

    /**
     * Whether Matomo's archiving will hold the period later, so "not archived yet" is true: the history being built or
     * the period reaching into the days the history covers (archive_history_months back from the website's today). For a
     * request segment only where the exploration has a history for segments (a segment the archive does not hold never
     * reaches here).
     */
    private static function archiveWillHold(int $idSite, string $period, string $date, string $requestSegment, ArchivedExploration $archived): bool
    {
        // without core:archive the history never comes
        if (!CoreArchiving::inUse()) {
            return false;
        }
        $settings = ArchiveSettings::fromConfig();
        if (trim($requestSegment) !== '' && !$settings->wantsSegmentHistory($archived->archiveSegments)) {
            return false;
        }
        try {
            if ((new HistoryQueue())->isBuilding($archived, trim($requestSegment))) {
                return true;
            }
            $end = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date)->getDateEnd()->toString();
            return $end >= HistoryQueue::monthsBefore(HistoryQueue::websiteToday($idSite), $settings->historyMonths);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** a live run stopped to protect the instance, which the archive can stand in for */
    private static function isRefusal(ExplorationException $e): bool
    {
        $key = (string) preg_replace('/SuperUser$/', '', $e->getTranslationKey());
        return in_array($key, ['FeinwerkDataExploration_ErrorTimeout', 'FeinwerkDataExploration_ErrorTooManyVisits',
            'FeinwerkDataExploration_ErrorLongPeriodTooManyVisits', 'FeinwerkDataExploration_ErrorBusy'], true);
    }

    /**
     * Whether a saved report for the period is answered live from the raw data rather than from the archive. Archived:
     * complete periods, and longer ones (over maxDays days) that are incomplete but have more visits than longer
     * periods allow, with their coverage. Live: no archived exploration, several periods, a period of up to maxDays days
     * the archive cannot answer completely (an incomplete one, so nothing is emptier than before, or several days with a
     * distinct metric: unique visitors cannot be added up across days), and, as on the exploration page, a longer one of
     * up to allowedDays days the archive does not hold completely yet while it has few visits. A period of up to maxDays
     * days is read from the archive nonetheless when it has more visits than the archive threshold
     * (Limits::archiveThreshold; 0: no threshold) and the archive holds a day of it: computed live it may take longer
     * than the time limit (a month of a large website).
     *
     * @param Limits|null $limits null: the instance's limits
     */
    public static function servesLive(int $idSite, string $period, string $date, ?ArchivedExploration $archived, ArchivedReportReader $reader, string $requestSegment, ?Limits $limits = null, bool $onlyVisits = false): bool
    {
        if ($archived === null || Period::isMultiplePeriod($date, $period)) {
            return true;
        }
        $limits ??= (new LimitsProvider())->get();
        $days = self::periodDays($idSite, $period, $date);
        if ($days > $limits->maxDays) {
            // as the page: a longer period the archive does not hold completely yet (its history is being built) runs
            // live up to allowedDays days while it has no more visits than longer periods allow
            if ($days > $limits->allowedDays()) {
                return false;
            }
            [, , $covered, $needed] = $reader->source($archived, $period, $date, trim($requestSegment));
            return $covered < $needed && !self::hasManyVisits($idSite, $period, $date, $limits, $limits->visitThreshold(true));
        }
        $threshold = $limits->archiveThreshold($onlyVisits);
        if ($archived->distinctMetrics() !== [] && $period !== 'day') {
            // live as before unless the period is large: a smaller website neither reads nor builds the archive for it
            if (!self::hasManyVisits($idSite, $period, $date, $limits, $threshold)) {
                return true;
            }
            [, , $covered] = $reader->source($archived, $period, $date, trim($requestSegment));
            return $covered <= 0;
        }
        [, , $covered, $needed] = $reader->source($archived, $period, $date, trim($requestSegment));
        if ($covered >= $needed) {
            return false;
        }
        return $covered <= 0 || !self::hasManyVisits($idSite, $period, $date, $limits, $threshold);
    }

    /**
     * Whether the exploration reads no actions: its dimensions, metrics, pivot and metric conditions are about visits
     * or goals, and its segment (saved and requested) is about the visit alone. Such an exploration stays fast on large
     * websites, so it runs live up to the largest number of visits and keeps its unique visitors; an unknown dimension,
     * metric or segment counts as reading actions.
     */
    private function readsOnlyVisits(int $idSite, ExplorationDefinition $definition, string $segment): bool
    {
        try {
            if ($definition->scope($this->dimensions, $this->metrics, $idSite) !== DimensionCatalog::SCOPE_VISIT) {
                return false;
            }
            $pivot = $definition->pivot['dimension'] ?? null;
            if ($pivot !== null && $this->dimensions->get($idSite, (string) $pivot)->scope !== DimensionCatalog::SCOPE_VISIT) {
                return false;
            }
            foreach ($definition->filters as $filter) {
                // a condition on a row dimension is one of the exploration's own dimensions
                $metric = $this->metrics->get((string) $filter['target'], $idSite);
                if ($metric !== null && $metric->scope === MetricCatalog::SCOPE_ACTION) {
                    return false;
                }
            }
            return !self::segmentReadsActions($idSite, $segment);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Whether Matomo's query for the segment joins the actions to the visits (a condition on page URLs, titles, events,
     * downloads ...): then the live query reads every action of the period's visits.
     */
    private static function segmentReadsActions(int $idSite, string $segment): bool
    {
        if (trim($segment) === '') {
            return false;
        }
        $query = (new Segment($segment, [$idSite]))->getSelectQuery('log_visit.idvisit', 'log_visit', 'log_visit.idsite = ?', [$idSite]);
        return strpos((string) ($query['sql'] ?? ''), 'log_link_visit_action') !== false;
    }

    /**
     * More visits in the period than the threshold, counted only up to one above it; a threshold of 0 is none (the
     * report runs live, a refused run still falls back).
     */
    private static function hasManyVisits(int $idSite, string $period, string $date, Limits $limits, int $threshold): bool
    {
        if ($threshold <= 0) {
            return false;
        }
        try {
            $window = ExplorationWindow::for($idSite, $period, $date, $limits);
            return (new CostGuard(new QueryRunner($limits)))->visits($idSite, $window->startUtc, $window->endUtc, $limits, $window->cacheTtl(), $threshold) > $threshold;
        } catch (\Throwable $e) {
            // the count failed: live, as before
            return false;
        }
    }

    /**
     * A KPI card as a report: one row with its metric over the period (the exploration's total row), or
     * for period day with a date range or lastN one such table per day from one query (Matomo's e-mail graph and Email
     * Reports Pro's line ask runs of days). Runs of other periods are refused, as for every report.
     */
    private function card(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, string $metric): DataTable\DataTableInterface
    {
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        // a card stays within maxDays, also while longer periods are on for explorations
        $limits = $this->limits->withoutLongPeriods();
        $slot = new LazySlot($limits);
        try {
            if ($period === 'day' && Period::isMultiplePeriod($date, $period)) {
                $window = ExplorationWindow::for($idSite, 'range', $date, $limits);
                $byDay = [];
                foreach ($this->explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true, $this->dimensions->get($idSite, 'date')) as $row) {
                    $byDay[(string) $row['fwde_t']] = $row;
                }
                $map = new DataTable\Map();
                $map->setKeyName('date');
                for ($day = $window->firstDay; $day <= $window->lastDay; $day = date('Y-m-d', strtotime($day . ' +1 day'))) {
                    $table = new DataTable();
                    $table->addRow(new Row([Row::COLUMNS => [$metric => Explorer::metricValue($metric, $byDay[$day][$metric] ?? null)]]));
                    $this->decorate($table, $idSite, PeriodFactory::build('day', $day), $definition, [$metric]);
                    $map->addTable($table, $day);
                }
                return $map;
            }
            $window = ExplorationWindow::for($idSite, $period, $date, $limits);
            $totals = $this->explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true)[0] ?? [];
        } finally {
            $slot->release();
        }
        $table = new DataTable();
        $table->addRow(new Row([Row::COLUMNS => [$metric => Explorer::metricValue($metric, $totals[$metric] ?? null)]]));
        $this->decorate($table, $idSite, PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date), $definition, [$metric]);
        return $table;
    }

    /**
     * The metadata of a report's table: as an archived report's (Matomo's flattener asks the sub tables for the same
     * period and website), how each column may be combined, and a metric object for each money, rate and duration
     * column (format_metrics=1 formats metric objects only, by the metric's unit). Counts and plain numbers stay raw
     * numbers, as in Matomo's own reports: Matomo's table formats every cell with its number filter, which would read an
     * already formatted "1.234" (German) as 1.234 and show "1,23" ("14,46" visits for 14.459).
     *
     * @param list<string> $metricIds
     */
    private function decorate(DataTable $table, int $idSite, $period, ExplorationDefinition $definition, array $metricIds): void
    {
        $table->setMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME, []);
        $table->setMetadata('period', $period);
        $table->setMetadata('site', new Site($idSite));
        $table->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, array_intersect_key($this->aggregation($idSite, $definition), array_flip($metricIds)));
        $formatted = [];
        foreach ($metricIds as $metricId) {
            if (in_array(MetricCatalog::meta($metricId)['unit'] ?? 'number', ['money', 'rate', 'seconds'], true)) {
                $formatted[] = new SavedReportMetric($metricId, $metricId, $idSite);
            }
        }
        $table->setMetadata(DataTable::EXTRA_PROCESSED_METRICS_METADATA_NAME, $formatted);
    }

    /**
     * A report of more than one row dimension with a number condition: the condition picks the combinations of the last
     * row dimension, while each row above them totals every combination the text conditions let through (ReportLevels),
     * so it can show more than its opened rows add up to. The report's notes say so. A pivot does not count: its cells
     * take no number condition, so one dimension and a pivot keep the rows the condition picked. Whatever the dimensions,
     * a number condition leaves rows out.
     */
    private function markNumberConditions(DataTable $table, ExplorationDefinition $definition): void
    {
        foreach ($definition->filters as $filter) {
            if (in_array($filter['operator'] ?? '', ExplorationDefinition::NUMBER_OPERATORS, true)) {
                $table->setMetadata(self::ROWS_LEFT_OUT, true);
                if (count($definition->dimensionIds) > 1) {
                    $table->setMetadata(self::NUMBER_CONDITIONS, true);
                }
                return;
            }
        }
    }

    /** a row's visitor log keeps the exploration's own segment */
    private function prefixRowSegments(DataTable $table, string $savedSegment): void
    {
        if (trim($savedSegment) === '') {
            return;
        }
        foreach ($table->getRows() as $row) {
            $rowSegment = $row->getMetadata('segment');
            if (is_string($rowSegment) && $rowSegment !== '') {
                $row->setMetadata('segment', trim($savedSegment) . ';' . $rowSegment);
            }
            $next = $row->getSubtable();
            if ($next instanceof DataTable) {
                $this->prefixRowSegments($next, $savedSegment);
            }
        }
    }

    /** the number of days of a period as asked (a year 365 or 366), before any bound to the website or today */
    public static function periodDays(int $idSite, string $period, string $date): int
    {
        $built = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date);
        return (int) round((strtotime($built->getDateEnd()->toString() . ' 00:00:00 UTC') - strtotime($built->getDateStart()->toString() . ' 00:00:00 UTC')) / 86400) + 1;
    }

    /**
     * Seconds a report waits for a slot: about 20 in a web request (a dashboard loads its widgets in parallel; proxies
     * often give up after 60 seconds, and PHP notices a browser that left only when it sends the answer), within the
     * call's budget; a scheduler run (Matomo's e-mails, which drop a report that fails) as long as two statements at the
     * time limit may hold the slots, at least 120.
     */
    public static function slotWait(Limits $limits, bool $runningTask): int
    {
        if ($runningTask) {
            return $limits->timeoutSeconds > 0 ? max(120, 4 * $limits->timeoutSeconds + 5) : 120;
        }
        return 20;
    }

    /**
     * The id of a row's sub table: from the labels of its value path (the first level's value, then the next ones), not
     * its position, so a result calculated again in another order (after the cache) still opens the row the user
     * expanded. A first-level value keeps the id of its label alone. Positive, never 0.
     */
    public static function subtableId(string ...$labels): int
    {
        return (crc32(implode("\x1f", $labels)) & 0x7fffffff) ?: 1;
    }

    /**
     * The saved segment and the request's (dashboard, e-mail), both applying: joined with ";" (AND), which binds weaker
     * than "," (OR) in Matomo's segments, so the saved OR keeps its meaning.
     */
    public static function segment(string $saved, string $requested): string
    {
        $saved = trim($saved);
        $requested = trim($requested);
        if ($saved === '' || $requested === '' || $saved === $requested) {
            return $saved !== '' ? $saved : $requested;
        }
        return $saved . ';' . $requested;
    }

    /**
     * How Matomo may combine each column in a total or an "Others" row of any level: summed only where its rows add up,
     * across the pivot's values too when the pivot is a level (a visit seeing several pages under a page pivot is
     * never summed).
     *
     * @return array<string, string> metric id => "sum" or "skip"
     */
    private function aggregation(int $idSite, ExplorationDefinition $definition): array
    {
        $pivot = $definition->pivot !== null ? $this->dimensions->get($idSite, (string) $definition->pivot['dimension']) : null;
        $pivotScope = $pivot !== null ? $this->explorer->pivotScope($definition, $pivot, $idSite) : '';
        $operations = [];
        foreach ($definition->metricIds as $metricId) {
            $metric = MetricCatalog::byId($metricId);
            $sums = $metric !== null && Additivity::metricAddsUp($definition, $metricId, $this->dimensions, $this->metrics, $idSite)
                && ($pivot === null || Additivity::addsUpAcross($pivot, $this->metrics->get($metricId, $idSite) ?? $metric, $pivotScope));
            $operations[$metricId] = $sums ? 'sum' : 'skip';
        }
        return $operations;
    }

    /**
     * One level of the tree: the roots, or the next level of the row whose value path has the sub table id (empty when
     * none has it, e.g. after the data changed).
     */
    private static function level(array $tree, int $idSubtable): DataTable
    {
        [$nodes, $path] = $idSubtable > 0 ? (self::find($tree, [], $idSubtable) ?? [[], []]) : [$tree, []];
        $table = new DataTable();
        $table->setMetadata(self::LEVEL, count($path) + 1);
        foreach ($nodes as $node) {
            $row = new Row([Row::COLUMNS => ['label' => $node['label']] + $node['columns'], Row::METADATA => $node['metadata']]);
            if ($node['children'] !== []) {
                $row->setNonLoadedSubtableId(self::subtableId(...array_merge($path, [$node['label']])));
            }
            $table->addRow($row);
        }
        return $table;
    }

    /** @return array{0: list<array>, 1: list<string>}|null the next level of the row with that sub table id, and its path */
    private static function find(array $nodes, array $path, int $idSubtable): ?array
    {
        foreach ($nodes as $node) {
            if ($node['children'] === []) {
                continue;
            }
            $nodePath = array_merge($path, [$node['label']]);
            if (self::subtableId(...$nodePath) === $idSubtable) {
                return [$node['children'], $nodePath];
            }
            $found = self::find($node['children'], $nodePath, $idSubtable);
            if ($found !== null) {
                return $found;
            }
        }
        return null;
    }
}
