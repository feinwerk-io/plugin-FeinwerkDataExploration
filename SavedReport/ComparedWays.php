<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\Common;
use Piwik\DataTable;
use Piwik\DataTable\Row;
use Piwik\Period\Factory;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Engine\DayText;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * Matomo's comparison in a saved report where some of the compared figures come from days kept in the earlier way of
 * counting (Archive/KeptDays.php) and others do not. Matomo asks the report for every compared period and segment and
 * calculates the changes. Between two periods counted in two ways a change says nothing about the website: this takes it
 * out again. Beside the name of the period, or of the segment where segments are compared (Matomo then lists the rows by
 * it), it says why a change is missing, or that the figures are counted the earlier way. The report's table on a page says
 * so once above it instead (shortNames).
 */
final class ComparedWays
{
    /** metadata (true) of a compared row whose change was taken out, and of the report's table then */
    public const NOT_COMPARABLE = 'fwde_not_comparable';

    /**
     * metadata (true) of a compared row counted the earlier way while others are not; of the report's table then the names of
     * the periods, or of the segments where segments are compared, with the period where only some of a segment's periods are
     * (list<string>)
     */
    public const COUNTED_EARLIER = 'fwde_counted_earlier';

    /** metadata (true) of a compared row without figures: no period counted the earlier way has it, or its period lacks the day */
    private const NOT_COUNTED = 'fwde_not_counted';

    /**
     * a column (1) of a row counted the earlier way whose figures are all 0, until its comparisons are looked at: Matomo keeps
     * nothing but numbers of a compared row, and sets 0 for each of them where a period does not have the row
     */
    private const ROW_COUNTED = 'fwde_row_counted';

    /** the columns Matomo calculates between two periods */
    private const CHANGES = '/_(change|change_from|trend|trend_from)$/';

    /** @var array<string, bool> by report, period, date and segment: whether kept days answered it in this request */
    private static array $isEarlier = [];

    /** @var array<string, bool> the same: whether that answer lacks days that Matomo's archiving can still bring */
    private static array $awaitsDays = [];

    /**
     * Notes what answered a report while periods or segments are compared, and whether it lacks days that are still to come, and
     * looks at its comparisons once Matomo has added them.
     *
     * @param ArchivedExploration|null $archived the exploration's archive: only one that reads actions can count in two ways
     * @param bool $flat one row per combination of the dimensions
     */
    public static function answered(DataTable\DataTableInterface $table, ?ArchivedExploration $archived, string $period, string $date, string $segment, bool $flat = false): void
    {
        if ($archived === null || !$table instanceof DataTable
            || (Common::getRequestVar('compareDates', [], 'array') === [] && Common::getRequestVar('compareSegments', [], 'array') === [])) {
            return;
        }
        self::$awaitsDays[self::key($archived, $period, $date, $segment)] = (new SavedReportNotes())->awaitsDays($archived, $table);
        if (count($archived->versions()) < 2) {
            return;
        }
        $isEarlier = (bool) $table->getMetadata(SavedReportTable::EARLIER_COUNTING);
        self::$isEarlier[self::key($archived, $period, $date, $segment)] = $isEarlier;
        if ($isEarlier) {
            self::markCounted($table);
        }
        $table->queueFilter(static function (DataTable $compared) use ($archived, $flat): void {
            $segments = $compared->getMetadata('compareSegments');
            if (is_array($segments) && $segments !== []) {
                $levels = [...$archived->definition->dimensionIds, ...array_filter([$archived->definition->pivot['dimension'] ?? null])];
                $level = $flat ? count($levels) : max(1, (int) $compared->getMetadata(SavedReportTable::LEVEL));
                [$isNotComparable, $why, $earlier] = self::mark($compared, $archived, count($segments), $levels, $level);
                if ($isNotComparable) {
                    $compared->setMetadata(self::NOT_COMPARABLE, true);
                }
                if ($earlier !== []) {
                    $compared->setMetadata(self::COUNTED_EARLIER, self::names($earlier, count($segments), max(1, count((array) $compared->getMetadata('comparePeriods')))));
                }
                $names = $compared->getMetadata('comparisonSeries');
                if ($why !== [] && is_array($names)) {
                    // Matomo's list of the compared rows' names
                    $compared->setMetadata('comparisonSeries', array_map(static fn (mixed $name, int $n): string => $name . ($why[$n] ?? ''), $names, array_keys($names)));
                }
            }
            self::forgetCounted($compared);
        });
    }

    /** Whether one of the answers a report's table is compared with lacks days that Matomo's archiving can still bring. */
    public static function awaitsDays(DataTable $table, ArchivedExploration $archived): bool
    {
        $dates = array_values((array) $table->getMetadata('compareDates'));
        foreach (array_values(array_filter((array) $table->getMetadata('comparePeriods'))) as $n => $period) {
            foreach ((array) $table->getMetadata('compareSegments') as $segment) {
                if (self::$awaitsDays[self::key($archived, (string) $period, (string) ($dates[$n] ?? ''), (string) $segment)] ?? false) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * @param non-empty-array<int, array{0: string, 1: string}> $earlier segment and period of the compared rows counted the
     *        earlier way, by their number
     * @return list<string> their names, in the order they are compared in
     */
    private static function names(array $earlier, int $segments, int $periods): array
    {
        ksort($earlier);
        $names = [];
        foreach ($earlier as $n => [$segment, $period]) {
            $ofSegment = array_filter(array_keys($earlier), static fn (int $other): bool => $other % $segments === $n % $segments);
            $whole = count($ofSegment) === $periods ? $segment : $segment . ', ' . $period;
            $names[] = $segments > 1 ? $whole : $period;
        }
        return array_values(array_unique($names));
    }

    /** the period of a compared row: a month or a year as Matomo names it, other days as this plugin's texts write them */
    private static function periodName(Row $compared): string
    {
        $label = (string) $compared->getMetadata('comparePeriod');
        if (!in_array($label, ['month', 'year'], true)) {
            try {
                $period = Factory::build($label, (string) $compared->getMetadata('compareDate'));
                return DayText::run($period->getDateStart()->toString(), $period->getDateEnd()->toString());
            } catch (\Exception $e) {
                // Matomo's own name does
            }
        }
        return (string) $compared->getMetadata('comparePeriodPretty');
    }

    /** marks the rows of a report counted the earlier way that comparisons could take for missing ones (ROW_COUNTED) */
    private static function markCounted(DataTable $table): void
    {
        foreach ($table->getRows() as $row) {
            if (self::hasNoFigures($row)) {
                $row->setColumn(self::ROW_COUNTED, 1);
            }
            if ($row->getSubtable()) {
                self::markCounted($row->getSubtable());
            }
        }
    }

    private static function forgetCounted(DataTable $table): void
    {
        foreach (array_filter([...$table->getRows(), $table->getTotalsRow()]) as $row) {
            // with the changes Matomo calculated for it
            foreach (preg_grep('/^' . self::ROW_COUNTED . '/', array_map('strval', array_keys($row->getColumns()))) as $column) {
                $row->deleteColumn($column);
            }
            foreach (array_filter([$row->getSubtable(), $row->getComparisons()]) as $below) {
                self::forgetCounted($below);
            }
        }
        foreach (['totals', 'comparisonTotals'] as $name) {
            $totals = $table->getMetadata($name);
            if (is_array($totals)) {
                unset($totals[self::ROW_COUNTED]);
                foreach ($name === 'totals' ? [] : array_keys($totals) as $n) {
                    unset($totals[$n]['totals'][self::ROW_COUNTED]);
                }
                $table->setMetadata($name, $totals);
            }
        }
    }

    /**
     * For the report's table on a page: a dash for each figure of a compared row that was not counted, as Matomo's template
     * prints 0 for one that is not there, and its share where it shows shares instead. Not for a view that calculates with the figures.
     *
     * @param list<string> $metrics
     */
    public static function showDashes(DataTable $table, array $metrics): void
    {
        foreach ($table->getRows() as $row) {
            $comparisons = $row->getComparisons();
            foreach ($comparisons ? $comparisons->getRows() : [] as $one) {
                foreach ($one->getMetadata(self::NOT_COUNTED) ? $metrics : [] as $metric) {
                    $one->setColumn($metric, '-');
                    $one->deleteMetadata($metric . '_row_percentage');
                }
            }
        }
    }

    /** takes the figures and the changes of a compared row out: nothing was counted there, which is not 0 */
    public static function withoutFigures(Row $compared): void
    {
        foreach (array_keys($compared->getColumns()) as $column) {
            $compared->deleteColumn($column);
        }
        $compared->setMetadata(self::NOT_COUNTED, true);
    }

    /** A compared row without the changes that Matomo calculated for it. */
    public static function withoutChange(Row $compared): void
    {
        foreach (preg_grep(self::CHANGES, array_map('strval', array_keys($compared->getColumns()))) as $change) {
            $compared->deleteColumn($change);
        }
    }

    /** For the report's table on a page, which says above it what is counted the earlier way: the compared rows keep their names alone. */
    public static function shortNames(DataTable $table): void
    {
        foreach ($table->getRows() as $row) {
            $comparisons = $row->getComparisons();
            foreach ($comparisons ? $comparisons->getRows() : [] as $one) {
                $isComparable = !$one->getMetadata(self::NOT_COMPARABLE);
                if ($isComparable && !$one->getMetadata(self::COUNTED_EARLIER)) {
                    continue;
                }
                $why = self::why($isComparable);
                foreach (['compareSegmentPretty', 'comparePeriodPretty', 'compareSeriesPretty'] as $metadata) {
                    $name = (string) $one->getMetadata($metadata);
                    if (str_ends_with($name, $why)) {
                        $one->setMetadata($metadata, substr($name, 0, -strlen($why)));
                    }
                }
            }
        }
    }

    /** what stands beside the name of a compared row: why it has no change, or how it is counted */
    private static function why(bool $isComparable): string
    {
        return ' (' . Piwik::translate('FeinwerkDataExploration_' . ($isComparable ? 'TrendEarlierWay' : 'ComparedTwoWays')) . ')';
    }

    /**
     * @param int $segments how many segments are compared: Matomo lists every segment of a period, then the next period
     * @param list<string> $levels the dimensions, the pivot last
     * @param int $level how many of them a row of the table has
     * @return array{0: bool, 1: array<int, string>, 2: array<int, array{0: string, 1: string}>} whether a change was taken
     *         out; by the number of the compared row, what was added to its name, and segment and period of those counted the
     *         earlier way beside others
     */
    private static function mark(DataTable $table, ArchivedExploration $archived, int $segments, array $levels, int $level): array
    {
        // the visits a segment picks are the same in both ways: a browser or a country without a row had none. Above a page
        // or an event it can lack its row too, because no matching action of its visits has one
        $canLackRows = (new DimensionCatalog())->hasActionDimension($archived->idSite,
            array_slice($levels, 0, max($level, count($archived->definition->dimensionIds))));
        $isNotComparable = false;
        $added = [];
        $earlier = [];
        $rows = $table->getRows();
        $totals = $table->getTotalsRow();
        if ($totals) {
            $rows[] = $totals;
        }
        foreach ($rows as $row) {
            $comparisons = $row->getComparisons();
            $series = $comparisons ? array_values($comparisons->getRows()) : [];
            $isEarlier = array_map(static fn (Row $one): bool => self::isEarlier($archived, $one), $series);
            // all of them: nothing to tell apart, the report's own note says it
            $inTwoWays = in_array(true, $isEarlier, true) && in_array(false, $isEarlier, true);
            foreach ($inTwoWays ? $series : [] as $n => $one) {
                $names = $segments > 1 ? 'compareSegmentPretty' : 'comparePeriodPretty';
                if ($isEarlier[$n]) {
                    $earlier[$n] ??= [(string) $one->getMetadata('compareSegmentPretty'), self::periodName($one)];
                    $one->setMetadata(self::COUNTED_EARLIER, true);
                }
                $changes = preg_grep(self::CHANGES, array_map('strval', array_keys($one->getColumns())));
                // a change stands on every later period, against the first one, or on the first of two, against the second
                $other = $n >= $segments ? $n % $segments : $n + $segments;
                $isComparable = $changes === [] || !isset($series[$other]) || $isEarlier[$n] === $isEarlier[$other];
                if (!$isComparable) {
                    self::withoutChange($one);
                    $isNotComparable = true;
                    $one->setMetadata(self::NOT_COMPARABLE, true);
                }
                if (!$isComparable || $isEarlier[$n]) {
                    if ($isEarlier[$n] && $canLackRows && $row !== $totals && self::isNotCounted($series, $isEarlier, $n % $segments, $segments)) {
                        self::withoutFigures($one);
                    }
                    $why = self::why($isComparable);
                    $added[$n] = $why;
                    // a chart names its series by the last one
                    foreach ([$names, 'compareSeriesPretty'] as $name) {
                        $one->setMetadata($name, $one->getMetadata($name) . $why);
                    }
                }
            }
            $below = $row->getSubtable();
            if ($below) {
                [$isNotComparableBelow, $addedBelow, $earlierBelow] = self::mark($below, $archived, $segments, $levels, $level + 1);
                $isNotComparable = $isNotComparable || $isNotComparableBelow;
                $added += $addedBelow;
                $earlier += $earlierBelow;
            }
        }
        return [$isNotComparable, $added, $earlier];
    }

    /**
     * Whether a segment has the row in none of the periods counted the earlier way: they say nothing about it. Matomo sets 0
     * for each figure of a row that a period does not have.
     *
     * @param list<Row> $series the compared rows
     * @param list<bool> $isEarlier which of them are counted the earlier way
     */
    private static function isNotCounted(array $series, array $isEarlier, int $segment, int $segments): bool
    {
        foreach ($series as $n => $one) {
            if (!$isEarlier[$n] || $n % $segments !== $segment) {
                continue;
            }
            if ((int) $one->getMetadata('idsubdatatable') > 0 || !self::hasNoFigures($one)) {
                return false;
            }
        }
        return true;
    }

    /** every figure is 0 (ROW_COUNTED is one where the row is there) */
    private static function hasNoFigures(Row $row): bool
    {
        foreach ($row->getColumns() as $column => $value) {
            if ($column !== 'label' && preg_match(self::CHANGES, (string) $column) !== 1 && (!is_numeric($value) || (float) $value !== 0.0)) {
                return false;
            }
        }
        return true;
    }

    private static function isEarlier(ArchivedExploration $archived, Row $series): bool
    {
        [$period, $date, $segment] = array_map(static fn (string $name): string => (string) $series->getMetadata($name), ['comparePeriod', 'compareDate', 'compareSegment']);
        // Matomo does not ask for the rows below one that a period does not have
        return self::$isEarlier[self::key($archived, $period, $date, $segment)]
            ??= SavedReportTable::showsKeptDays($archived->under($segment), $period, $date, $segment);
    }

    private static function key(ArchivedExploration $archived, string $period, string $date, string $segment): string
    {
        return implode('|', [$archived->idSite, $archived->idSaved, trim($period), trim($date), trim((string) Common::unsanitizeInputValue($segment))]);
    }
}
