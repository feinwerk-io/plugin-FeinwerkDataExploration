<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Cache;
use Piwik\Container\StaticContainer;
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
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveMemoryLimit;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\KeptDays;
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
use Piwik\Plugins\FeinwerkDataExploration\Engine\VisitsLog;
use Piwik\Plugins\FeinwerkDataExploration\Engine\WholeVisits;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastPath;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastSources;
use Piwik\Plugins\FeinwerkDataExploration\Fast\NotFast;
use Piwik\Plugins\FeinwerkDataExploration\Query\ExplorationQueryBuilder;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\SavedReportMetric;

/**
 * The table of a saved exploration as a Matomo report (saved reports). One dimension without a pivot: the
 * explored table. Otherwise one level per row dimension and one for the pivot (ReportLevels): the first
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

    /** Table metadata of an archived table: a part of the period was too large to add up within the memory allowed. */
    public const MEMORY_REFUSED = 'fwde_archive_memory';

    /** Table metadata beside MEMORY_REFUSED: only the sum of the days kept in the earlier way of counting was refused, in this request. */
    public const EARLIER_REFUSED = 'fwde_earlier_memory';

    /** Table metadata of an incomplete archived table: the period, date and segment of the archive that answered. */
    public const ARCHIVE_SOURCE = 'fwde_archive_source';

    /**
     * Table metadata (true): answered from the archive with days that are stored only as they were counted before whole
     * visits counted (Archive/KeptDays.php), for a period that has more of them than days counted the new way.
     */
    public const EARLIER_COUNTING = 'fwde_earlier_counting';

    /**
     * Table metadata of a report calculated from the raw data whose exploration can have days stored in the earlier way of
     * counting: the request's segment, which decides what is stored.
     */
    public const LIVE_SEGMENT = 'fwde_live_segment';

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

    /**
     * Table metadata: the exploration's own segment for the visits log of the rows, which then carry their own segment alone
     * (VisitsLog): the report's view hands it to Matomo's row action.
     */
    public const LOG_SEGMENT = 'fwde_log_segment';

    /** Table metadata: answered from the fast copy, which has everything up to this time (UTC, ISO 8601) */
    public const AS_OF = FastPath::AS_OF;

    private const LIVE = 'live';
    private const FAST = 'fast';

    /**
     * The first sub table id of a value path (subtableId()). The archive has ids of its own, Matomo's numbers of the
     * stored tables, which are far smaller: an id says which of the two has its rows. The days kept in the earlier way
     * of counting have the ids above both (KeptPeriod::idOf), from FIRST_KEPT_ID on: an opened row stays with them,
     * whatever Matomo archives meanwhile.
     */
    private const FIRST_PATH_ID = 0x40000000;
    private const FIRST_KEPT_ID = 0x80000000;

    /** seconds a busy copy is left alone while the archive answers */
    private const BUSY_TTL = 60;
    /** how long a question that took the copy too long, or more memory than it has, is not repeated for a page */
    private const TOO_SLOW_TTL = 300;
    private const BUSY = 'busy';
    private const TOO_SLOW = 'too_slow';
    private const TOO_LARGE = 'too_large';

    /** the most days of a KPI card's run of days from the fast copy */
    private const MAX_CARD_DAYS = 366;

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

    /** Whether archiveOnly() runs. */
    public static function isArchiveOnly(): bool
    {
        return self::$archiveOnly;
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
     * Under the limits of the fast copy (Limits::fast) the report comes from there, else from the archive or live from
     * Matomo's tables.
     *
     * @param string $savedSegment the exploration's own segment; the request's narrows it (both apply), and a row's
     *                             visitor log keeps it
     * @param int $idSubtable 0 for the report, else the sub table id of a row with a next level
     * @param bool $flat a report of the archive or the fast copy with every level loaded (its sub tables are not asked
     *                   for one by one)
     * @param KpiCardSettings|null $card a KPI card: one row with its metric for the period, or one table per day for a
     *                                   run of days (period day with a date range or lastN)
     * @throws NotFast when the fast copy has no answer, or the archive has a better one
     */
    public function build(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, int $idSubtable = 0, ?KpiCardSettings $card = null, ?ArchivedExploration $archived = null, ?ArchivedReportReader $reader = null, bool $flat = false): DataTable\DataTableInterface
    {
        $segment = self::segment($savedSegment, $requestSegment);
        if ($card !== null) {
            $tables = $this->card($idSite, $period, $date, $definition->withoutPivot(), $segment, $card->metric);
            $this->withAsOf($tables);
            return $tables;
        }
        $archived = $archived?->under($requestSegment);
        // the source that answered this period lately: the next levels follow a live one, and a refused live run is not
        // tried again while its result would still be fresh. An exploration that is not archived has more than one source
        // only on a Matomo with a fast copy
        $question = $archived !== null ? $archived->recordName() : json_encode([$definition->normalized(), $savedSegment]);
        $sourceKey = ($archived !== null || self::canBeFast()) && !Period::isMultiplePeriod($date, $period)
            ? self::sourceKey($idSite, $period, $date, $question, $requestSegment) : null;
        $picked = $sourceKey !== null ? Cache::getLazyCache()->fetch($sourceKey) : false;
        if ($archived !== null) {
            // browser archiving in this request builds this exploration's days whatever the time budget
            BrowserBudget::markReading($archived->idSaved);
        }
        if ($this->limits->fast !== null) {
            return $this->fromCopy($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat, $sourceKey, $picked === self::LIVE);
        }
        $isPath = self::isPathId($idSubtable);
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
                    && self::periodDays($idSite, $period, $date) <= $this->limits->maxDays
                    && $this->keptDays()->find($archived, $period, $date, $requestSegment) === null) {
                    // not a day of it yet: "not ready" while the history will reach it, else not archived
                    if (self::archiveWillHold($idSite, $period, $date, $requestSegment, $archived)) {
                        throw new SavedReportUnavailable('FeinwerkDataExploration_ArchiveNotReady', [], 503);
                    }
                    throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultLive', ['period']);
                }
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
            if (!$isPath && ($idSubtable > 0 || $picked === self::FROM_ARCHIVE || self::leavesTheCopyAlone($sourceKey)
                || ($picked !== self::LIVE && (!self::servesLive($idSite, $period, $date, $archived, $reader, $requestSegment, $this->limits, $this->readsOnlyVisits($idSite, $definition, $segment))
                    || self::archiveHasMore($reader, $archived, $period, $date, $requestSegment)
                    || $this->keptDays()->insteadOfRawData($archived, $period, $date, $requestSegment) !== null)))) {
                $this->pick($sourceKey, self::FROM_ARCHIVE, $idSite, $period, $date);
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
        }
        try {
            [$table, $combinations] = $this->compute($idSite, $period, $date, $definition, $segment, $idSubtable, false);
        } catch (ExplorationException $e) {
            // refused (time limit, too many visits, every slot busy): the archive answers the report with the days it
            // holds; a row's next level asked with a live sub table id cannot be found in the archive, so it says so
            if ($archived === null || $reader === null || $sourceKey === null || $idSubtable > 0 || !self::isRefusal($e)) {
                throw $e;
            }
            $source = $reader->source($archived, $period, $date, trim($requestSegment));
            $isBusy = $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorBusy';
            // a busy server is asked again: the days kept in the earlier way stand in only for a run that will not get further
            if ($source[2] > 0 || (!$isBusy && $this->keptDays()->find($archived, $period, $date, $requestSegment) !== null)) {
                $this->pick($sourceKey, self::FROM_ARCHIVE, $idSite, $period, $date);
                return $this->fromArchive($idSite, $period, $date, $definition, $savedSegment, $requestSegment, $idSubtable, $archived, $reader, $flat);
            }
            // a period too large to add up within the memory allowed will not be "ready" later either: the refusal stays
            if ($isBusy || (int) ($source[4] ?? 0) > 0
                || !self::archiveWillHold($idSite, $period, $date, $requestSegment, $archived)) {
                throw $e;
            }
            throw new SavedReportUnavailable('FeinwerkDataExploration_ArchiveNotReady', [], 503);
        }
        $this->pick($sourceKey, self::LIVE, $idSite, $period, $date);
        return $this->finished($table, $combinations, $idSite, $period, $date, $definition, $savedSegment, $requestSegment, $archived);
    }

    /**
     * The report from the fast copy, first level or the next one of a row of the same value path (its ids are those of a
     * live report). The archive goes first where it has days the raw data no longer has and more days in all, and for
     * the rows below one of its own; it stands in for a copy that is busy or too slow, and the copy is then left alone for
     * a while. Where nothing stands in, a page seen again neither waits for a busy copy again nor repeats a question that took too long.
     *
     * @throws NotFast where the archive or Matomo's tables answer instead
     */
    private function fromCopy(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, int $idSubtable, ?ArchivedExploration $archived, ?ArchivedReportReader $reader, bool $flat, ?string $sourceKey, bool $isLive): DataTable
    {
        if ($sourceKey === null) {
            $archived = null;
        }
        if ($idSubtable > 0 ? $isLive || ($archived !== null && !self::isPathId($idSubtable)) : self::leavesTheCopyAlone($sourceKey)) {
            throw new NotFast(NotFast::REFUSED);
        }
        // the rows of an archived exploration have a memory of their own: the archive answers the report, but no row of the copy
        $refusedKey = $sourceKey === null ? null : $sourceKey . '_refused' . ($archived !== null && $idSubtable > 0 ? '_row' : '');
        // a scheduler run asks and waits anew: Matomo's e-mail drops a report that fails
        $refusedLately = $refusedKey === null || ReportVisibility::currentContext()['runningTask'] ? false : Cache::getLazyCache()->fetch($refusedKey);
        if ($refusedLately === self::TOO_SLOW) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorFastTimeout', [$this->limits->timeoutSeconds], 503);
        }
        if ($refusedLately === self::TOO_LARGE) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorFastMemory', [], 503);
        }
        if ($refusedLately === self::BUSY) {
            $this->limits->fast?->withoutWaiting();
        }
        if ($archived !== null && $idSubtable <= 0) {
            $reader ??= new ArchivedReportReader($this->dimensions, ReportVisibility::currentContext()['runningTask']);
            try {
                $archiveHasMore = $reader->outlivesRawData($archived, $period, $date, trim($requestSegment))
                    || $this->keptDays()->insteadOfCopy($this->limits, $archived, $period, $date, $requestSegment) !== null;
            } catch (\Throwable $e) {
                // not known, e.g. the time limit of the check: as without a copy
                $archiveHasMore = true;
                FastPath::log('whether days of the report have lost their raw data is not known, so its archive answers', $e);
            }
            if ($archiveHasMore) {
                throw new NotFast(NotFast::REFUSED);
            }
        }
        try {
            [$table, $combinations] = $this->compute($idSite, $period, $date, $definition, self::segment($savedSegment, $requestSegment), $idSubtable, $flat);
        } catch (ExplorationException $e) {
            $isBusy = $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorBusy';
            if ($archived === null || $idSubtable > 0 || $reader === null || !self::isRefusal($e)
                || ($reader->source($archived, $period, $date, trim($requestSegment))[2] <= 0
                    && ($isBusy || $this->keptDays()->find($archived, $period, $date, $requestSegment) === null))) {
                if ($refusedKey !== null && self::isRefusal($e)) {
                    $why = $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorFastMemory' ? self::TOO_LARGE : self::TOO_SLOW;
                    Cache::getLazyCache()->save($refusedKey, $isBusy ? self::BUSY : $why, $isBusy ? self::BUSY_TTL : self::TOO_SLOW_TTL);
                }
                throw $e;
            }
            $ttl = $isBusy ? self::BUSY_TTL : ExplorationWindow::for($idSite, $period, $date, $this->limits)->cacheTtl();
            Cache::getLazyCache()->save($sourceKey . '_copy', self::FROM_ARCHIVE, $ttl);
            throw new NotFast(NotFast::REFUSED, '', $e);
        }
        $this->pick($sourceKey, self::FAST, $idSite, $period, $date);
        $this->withAsOf($table);
        return $this->finished($table, $combinations, $idSite, $period, $date, $definition, $savedSegment, $requestSegment, $archived);
    }

    /** Whether the copy was busy or too slow for this period lately and the archive answered instead. */
    private static function leavesTheCopyAlone(?string $sourceKey): bool
    {
        return $sourceKey !== null && Cache::getLazyCache()->fetch($sourceKey . '_copy') === self::FROM_ARCHIVE;
    }

    /** The time up to which the copy had everything, on every table of its answer. */
    private function withAsOf(DataTable\DataTableInterface $tables): void
    {
        $asOf = FastPath::asOf($this->limits);
        if ($asOf !== null) {
            $tables->filter(static function (DataTable $table) use ($asOf): void {
                $table->setMetadata(self::AS_OF, $asOf);
            });
        }
    }

    /**
     * The asked level from the raw data (Matomo's tables or the fast copy, as the limits say) and the number of
     * combinations of the row dimensions.
     *
     * @return array{0: DataTable, 1: int}
     * @throws NotFast for a row the copy does not have: Matomo's tables may know it by another spelling of its name
     * @throws ExplorationException the engine's refusals; 404 for a row that is gone
     */
    private function compute(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, int $idSubtable, bool $flat): array
    {
        if (count($definition->dimensionIds) < 2 && $definition->pivot === null) {
            $table = $this->explorer->explore($idSite, $period, $date, $definition, $segment);
            // what the page reads beside its rows; an API client's CSV of the report would show it as a column
            foreach ($table->getRows() as $row) {
                $row->deleteMetadata(ExplorationQueryBuilder::VISITS);
                $row->deleteMetadata(VisitsLog::MARK);
            }
            return [$table, $table->getRowsCount()];
        }
        $tree = $this->levels->tree($idSite, $period, $date, $definition, $segment);
        $level = self::level($tree, $idSubtable, $flat);
        if ($level === null && self::canBeFast()) {
            // calculated again since the report was loaded, now by the other source
            $gone = new ExplorationException('FeinwerkDataExploration_ErrorRowGone', [], 404);
            throw $this->limits->fast !== null && !$definition->needsFastData() ? new NotFast(NotFast::REFUSED, '', $gone) : $gone;
        }
        return [$level ?? self::table([], [], $flat), self::combinations($tree, count($definition->dimensionIds))];
    }

    /** Whether this Matomo has a fast copy at all, so a report can come from it or from Matomo's tables. */
    private static function canBeFast(): bool
    {
        return StaticContainer::get(FastSources::class)->exist();
    }

    /** The table as Matomo's report needs it: the rows' segments, how columns combine, what it leaves out. */
    private function finished(DataTable $table, int $combinations, int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, ?ArchivedExploration $archived): DataTable
    {
        if ($archived?->earlier() !== null) {
            $table->setMetadata(self::LIVE_SEGMENT, trim($requestSegment));
        }
        $this->setRowSegments($table, $idSite, $definition, $savedSegment, $requestSegment);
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
     * The cache key of the source that answered an exploration's period, per version and request segment. It
     * names the period's first and last day, not the date as asked: Matomo loads the rows of a flat report with the
     * period's first day as the date ("2026-11-01" for a monthly e-mail's "2026-11-09").
     *
     * @param string $question the exploration in its version
     */
    private static function sourceKey(int $idSite, string $period, string $date, string $question, string $requestSegment): string
    {
        try {
            $built = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date);
            $span = $built->getDateStart()->toString() . ',' . $built->getDateEnd()->toString();
        } catch (\Throwable $e) {
            $span = $date;
        }
        return 'fwde_report_source_' . md5(implode('|', [$idSite, $period, $span, $question, trim($requestSegment)]));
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
     * a day. The days kept in the earlier way of counting stand in where KeptDays::areShown says so
     * (EARLIER_COUNTING), and so do the rows below one of theirs.
     */
    private function fromArchive(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $savedSegment, string $requestSegment, int $idSubtable, ArchivedExploration $archived, ArchivedReportReader $reader, bool $flat = false): DataTable
    {
        $isKeptRow = $idSubtable >= self::FIRST_KEPT_ID;
        // a row of kept days asks nothing of the archive counted the new way
        $source = $isKeptRow ? [$period, $date, 0, 0, 0] : $reader->source($archived, $period, $date, trim($requestSegment));
        $kept = $isKeptRow || $idSubtable <= 0 ? $this->keptDays()->find($archived, $period, $date, $requestSegment, $isKeptRow, $source[2], $source[3]) : null;
        $number = $isKeptRow ? $kept?->numberOf($idSubtable - self::FIRST_KEPT_ID) : $idSubtable;
        if ($number === null) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorRowGone', [], 404);
        }
        // flat, every level comes with the first one: Matomo's flattener would ask this report for each row's next level
        $levels = count($definition->dimensionIds) + ($definition->pivot !== null ? 1 : 0);
        $read = fn (ArchivedExploration $of, ArchivedReportReader $reader, CombinationReader $combinations, string $fromPeriod, string $fromDate): DataTable => $flat && $idSubtable <= 0 && $levels > 1
            ? $combinations->tree($of, $fromPeriod, $fromDate, trim($requestSegment))
            : $reader->read($of, $fromPeriod, $fromDate, trim($requestSegment), $number, $of->readFilters());
        $table = null;
        $isKeptRefused = false;
        if ($kept !== null) {
            try {
                $table = $read($kept->exploration, $kept->reader($this->dimensions), $kept->combinations($this->dimensions), $period, $date);
                $source = [$period, $date, $kept->covered, $kept->needed, 0];
                foreach ($table->getRows() as $row) {
                    if ($row->getSubtable() === false && $row->getIdSubDataTable()) {
                        $id = $kept->idOf(abs((int) $row->getIdSubDataTable()));
                        $id === null ? $row->removeSubtable() : $row->setNonLoadedSubtableId(self::FIRST_KEPT_ID + $id);
                    }
                }
                $table->setMetadata(self::EARLIER_COUNTING, true);
            } catch (ArchiveMemoryLimit $e) {
                $isKeptRefused = true;
            }
        }
        [$fromPeriod, $fromDate, $covered, $needed] = $source;
        $table ??= $isKeptRow ? new DataTable() : $read($archived, $reader, new CombinationReader($this->dimensions), $fromPeriod, $fromDate);
        $table->setMetadata('fwde_archived', true);
        // the archive that answered, so the report's notes can name the days it lacks or built from incomplete raw data
        $table->setMetadata(self::ARCHIVE_SOURCE, [$fromPeriod, $fromDate, trim($requestSegment)]);
        if ($covered < $needed) {
            $table->setMetadata('fwde_archive_coverage', [$covered, $needed]);
        }
        $isRefused = (int) ($source[4] ?? 0) > 0;
        if ($isRefused || $isKeptRefused) {
            $table->setMetadata(self::MEMORY_REFUSED, true);
            // refused while archiving too: archived again, the days counted the new way are the better answer
            $table->setMetadata(self::EARLIER_REFUSED, !$isRefused);
        }
        $leftOut = $fromPeriod === 'day' ? [] : $archived->distinctMetrics();
        if ($leftOut !== []) {
            $table->setMetadata(self::LEFT_OUT, $leftOut);
        }
        $this->setRowSegments($table, $idSite, $definition, $savedSegment, $requestSegment);
        $this->decorate($table, $idSite, PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date), $definition, $definition->metricIds);
        $this->markNumberConditions($table, $definition);
        return $table;
    }

    /**
     * Whether the report of a period shows days kept in the earlier way of counting: as its first level was answered lately,
     * else as it would be now.
     *
     * @param ArchivedExploration $archived for the request's segment (ArchivedExploration::under)
     */
    public static function showsKeptDays(ArchivedExploration $archived, string $period, string $date, string $requestSegment): bool
    {
        $picked = Cache::getLazyCache()->fetch(self::sourceKey($archived->idSite, $period, $date, $archived->recordName(), $requestSegment));
        if ($picked === self::LIVE || $picked === self::FAST) {
            return false;
        }
        $kept = StaticContainer::get(KeptDays::class);
        $limits = (new LimitsProvider())->get();
        // a period that only the archive can answer has no source to remember (pick)
        return ($picked === self::FROM_ARCHIVE || !self::servesLive($archived->idSite, $period, $date, $archived, new ArchivedReportReader(), $requestSegment, $limits)
            ? $kept->find($archived, $period, $date, $requestSegment)
            : $kept->insteadOfCopy($limits, $archived, $period, $date, $requestSegment)) !== null;
    }

    private function keptDays(): KeptDays
    {
        return StaticContainer::get(KeptDays::class);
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

    /**
     * Whether the archive has more of a period it does not hold completely than the raw data, whose first days Matomo has
     * deleted: calculated from the raw data, the report would lose its days one by one.
     */
    private static function archiveHasMore(ArchivedReportReader $reader, ArchivedExploration $archived, string $period, string $date, string $requestSegment): bool
    {
        try {
            return $reader->outlivesRawData($archived, $period, $date, trim($requestSegment));
        } catch (\Throwable $e) {
            // not known, e.g. the time limit of the check: as if nothing were lost
            return false;
        }
    }

    /**
     * Whether the report has more days of a period than the raw data still has, so that the exploration page, which calculates
     * from it, shows lower figures than the report: from its archive, or from the days kept in the earlier way of counting.
     */
    public static function reportHasMore(ArchivedExploration $archived, string $period, string $date, Limits $limits): bool
    {
        $archived = $archived->under('');
        return self::archiveHasMore(new ArchivedReportReader(), $archived, $period, $date, '')
            || StaticContainer::get(KeptDays::class)->insteadOfCopy($limits, $archived, $period, $date, '') !== null;
    }

    /** a live run stopped to protect the instance, which the archive can stand in for */
    private static function isRefusal(ExplorationException $e): bool
    {
        $key = (string) preg_replace('/SuperUser$/', '', $e->getTranslationKey());
        return in_array($key, ['FeinwerkDataExploration_ErrorTimeout', 'FeinwerkDataExploration_ErrorFastTimeout', 'FeinwerkDataExploration_ErrorFastMemory',
            'FeinwerkDataExploration_ErrorTooManyVisits', 'FeinwerkDataExploration_ErrorLongPeriodTooManyVisits', 'FeinwerkDataExploration_ErrorBusy'], true);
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
     * Whether a period is not calculated from Matomo's own tables although its days are all there: it is too long, or longer than
     * maxDays days with more visits than such periods allow. Reads no archive, so a range of days is not added up for the answer.
     */
    public static function isTooLargeForRawData(int $idSite, string $period, string $date, Limits $limits): bool
    {
        $days = self::periodDays($idSite, $period, $date);
        return $days > $limits->allowedDays() || ($days > $limits->maxDays && self::hasManyVisits($idSite, $period, $date, $limits, $limits->visitThreshold(true)));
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
                if ($limits->fast !== null && $window->lastDay >= date('Y-m-d', strtotime($window->firstDay . ' +' . self::MAX_CARD_DAYS . ' days'))) {
                    throw new NotFast(NotFast::REFUSED);
                }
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

    /**
     * A row's visits log keeps the exploration's own segment: joined with the row's, or, where one action cannot answer
     * both (VisitsLog), beside it: the view hands the log the segment in LOG_SEGMENT, and the rows keep their own. A
     * Matomo whose log takes one segment only has no log for the rows of actions there. Days counted the earlier way
     * counted the actions that match both, so there the two are joined.
     */
    private function setRowSegments(DataTable $table, int $idSite, ExplorationDefinition $definition, string $savedSegment, string $requestSegment): void
    {
        $saved = trim($savedSegment);
        $ids = $definition->pivot !== null ? [...$definition->dimensionIds, (string) $definition->pivot['dimension']] : $definition->dimensionIds;
        $needsBoth = !$table->getMetadata(self::EARLIER_COUNTING) && VisitsLog::needsBoth(self::segment($savedSegment, $requestSegment), $idSite, array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $ids));
        if ($needsBoth && VisitsLog::takesRowSegment()) {
            if ($saved !== '') {
                $table->setMetadata(self::LOG_SEGMENT, $saved);
            }
            return;
        }
        if ($needsBoth || $saved !== '') {
            self::joinRowSegments($table, $saved, $needsBoth ? static fn (string $segment): bool => WholeVisits::picksActions($segment, $idSite) : null);
        }
    }

    /** @param (callable(string): bool)|null $isRefused the row segments that go instead */
    private static function joinRowSegments(DataTable $table, string $saved, ?callable $isRefused): void
    {
        // the rows of one table are of the same dimensions
        $refused = null;
        foreach ($table->getRows() as $row) {
            $segment = $row->getMetadata('segment');
            if (is_string($segment) && $segment !== '') {
                $refused ??= $isRefused !== null && $isRefused($segment);
                if ($refused) {
                    $row->deleteMetadata('segment');
                } elseif ($saved !== '') {
                    $row->setMetadata('segment', $saved . ';' . $segment);
                }
            }
            $next = $row->getSubtable();
            if ($next instanceof DataTable) {
                self::joinRowSegments($next, $saved, $isRefused);
            }
        }
    }

    /** the number of days of a period as asked (a year 365 or 366), before any bound to the website or today */
    public static function periodDays(int $idSite, string $period, string $date): int
    {
        [$first, $last] = self::days($idSite, $period, $date);
        return (int) round((strtotime($last . ' 00:00:00 UTC') - strtotime($first . ' 00:00:00 UTC')) / 86400) + 1;
    }

    /** @return array{0: string, 1: string} the first and the last day of a period as asked, before any bound to the website or today */
    public static function days(int $idSite, string $period, string $date): array
    {
        $built = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date);
        // Matomo has made a day of a range of one day. PeriodGuard reads two whole dates only, not "today" or a day written short
        if ($built->getLabel() === 'range' && $built->getNumberOfSubperiods() === 0) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorDateOrder', [trim($date)]);
        }
        return [$built->getDateStart()->toString(), $built->getDateEnd()->toString()];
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

    /** Whether the id was given for a value path, by a report calculated from the raw data or the fast copy. */
    private static function isPathId(int $idSubtable): bool
    {
        return $idSubtable >= self::FIRST_PATH_ID && $idSubtable < self::FIRST_KEPT_ID;
    }

    /**
     * The id of a row's sub table: from the labels of its value path (the first level's value, then the next ones), not
     * its position, so a result calculated again in another order (after the cache) still opens the row the user
     * expanded. A first-level value keeps the id of its label alone. From FIRST_PATH_ID on, within 31 bits.
     */
    public static function subtableId(string ...$labels): int
    {
        return self::FIRST_PATH_ID | (crc32(implode("\x1f", $labels)) & (self::FIRST_PATH_ID - 1));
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
     * One level of the tree: the roots, or the next level of the row whose value path has the sub table id (null when
     * none has it, e.g. after the data changed).
     *
     * @param bool $flat with every level below it loaded
     */
    private static function level(array $tree, int $idSubtable, bool $flat): ?DataTable
    {
        $found = $idSubtable > 0 ? self::find($tree, [], $idSubtable) : [$tree, []];
        return $found === null ? null : self::table($found[0], $found[1], $flat);
    }

    /** @param list<string> $path the labels of the rows above */
    private static function table(array $nodes, array $path, bool $flat): DataTable
    {
        $table = new DataTable();
        $table->setMetadata(self::LEVEL, count($path) + 1);
        foreach ($nodes as $node) {
            $row = new Row([Row::COLUMNS => ['label' => $node['label']] + $node['columns'], Row::METADATA => $node['metadata']]);
            if ($node['children'] !== [] && $flat) {
                $row->setSubtable(self::table($node['children'], array_merge($path, [$node['label']]), true));
            } elseif ($node['children'] !== []) {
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
