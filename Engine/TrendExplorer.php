<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\Comparison;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Fast\NotFast;

/**
 * The trend of an exploration: the first rows of the table per day or hour, or with comparisons the
 * total of each comparison column per day or hour. A period of one day has hours, a longer one days, counted as the
 * dimensions "Hour" and "Date" count them; from a fast copy a period over three months has weeks, one over two years
 * months. A period over 31 days begins with the website's first data. Every unit of a line's period is in the result, in order; a unit
 * without data has 0 for counts and sums and no value for the other metrics.
 */
final class TrendExplorer
{
    public const UNIT_DAY = 'day';
    public const UNIT_HOUR = 'hour';
    public const UNIT_WEEK = 'week';
    public const UNIT_MONTH = 'month';

    /** the longest periods with a point per day and per week in an answer of a fast copy (Matomo's tables: always days) */
    private const MAX_DAYS = 92;
    private const MAX_DAYS_IN_WEEKS = 731;
    /** a longer period begins with the website's first data: else a new website's chart is mostly a line at 0 */
    private const MAX_WHOLE_DAYS = 31;

    private const MAX_LINES = 10;

    /** the website's, set per trend() */
    private string $timezone = 'UTC';
    /** the first day (site time) of all data of the website, for a long period and where it is known, else '' */
    private string $firstData = '';
    /** the chart begins with it: the own period began before */
    private bool $beginsWithData = false;

    public function __construct(
        private readonly DimensionCatalog $dimensions,
        private readonly MetricCatalog $metrics,
        private readonly Limits $limits
    ) {
    }

    /** Lines of a line chart: Limits::$maxTrendLines (5), at most MAX_LINES. */
    public static function maxLines(Limits $limits): int
    {
        return min(self::MAX_LINES, max(1, $limits->maxTrendLines));
    }

    /**
     * Every unit of a period: its days (YYYY-MM-DD), its weeks by their Monday, its months by their first day, or the
     * hours "0" to "23".
     *
     * @return list<string>
     */
    public static function units(string $unit, string $firstDay, string $lastDay): array
    {
        if ($unit === self::UNIT_HOUR) {
            return array_map('strval', range(0, 23));
        }
        $utc = new \DateTimeZone('UTC');
        $day = new \DateTimeImmutable($firstDay . ' 12:00:00', $utc);
        $last = new \DateTimeImmutable($lastDay . ' 12:00:00', $utc);
        $step = '+1 day';
        if ($unit === self::UNIT_WEEK) {
            $day = $day->modify('monday this week');
            $step = '+7 days';
        } elseif ($unit === self::UNIT_MONTH) {
            $day = $day->modify('first day of this month');
            $step = '+1 month';
        }
        $units = [];
        while ($day <= $last) {
            $units[] = $day->format('Y-m-d');
            $day = $day->modify($step);
        }
        return $units;
    }

    /**
     * Whether a day, week, month or hour lies after now (site time, "YYYY-MM-DD HH"): it has no data yet, so no value, not 0.
     *
     * @param string $day the day of an hour (hour unit; otherwise ignored)
     */
    public static function isFuture(string $unit, string $time, string $day, string $now): bool
    {
        $today = substr($now, 0, 10);
        if ($unit !== self::UNIT_HOUR) {
            return $time > $today;
        }
        return $day > $today || ($day === $today && (int) $time > (int) substr($now, 11, 2));
    }

    /**
     * Rows (one per line and unit): the table row's label columns (one per dimension), or the title of the comparison
     * column as label; time; the definition's metrics. Metadata fwde_line (0-based), fwde_key (raw keys of the
     * table row, JSON) or fwde_kind (own, segment, period, both).
     *
     * @param list<Comparison> $comparisons
     */
    public function trend(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, array $comparisons = []): DataTable
    {
        $window = ExplorationWindow::for($idSite, $period, $date, $this->limits);
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        $this->timezone = $window->timezone;
        $isLong = self::daysOf($window->firstDay, $window->lastDay) > self::MAX_WHOLE_DAYS;
        $this->firstData = $isLong ? $this->firstData($idSite) : '';
        $this->beginsWithData = $window->firstDay < $this->firstData && $this->firstData <= $window->lastDay;
        $unit = $this->unitOf($window);
        $explorer = new Explorer($this->dimensions, $this->metrics, $this->limits);
        $slot = new LazySlot($this->limits);
        try {
            $table = $comparisons === []
                ? $this->rowLines($explorer, $idSite, $window, $definition, $dimensions, $segment, $unit, $slot)
                : $this->columnLines($explorer, $idSite, $period, $date, $window, $definition, $dimensions, $segment, $unit, $comparisons, $slot);
        } finally {
            $slot->release();
        }
        $table->setMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME, ['Sort', 'Limit', 'Truncate']);
        if (self::isSpan($unit) && $table->getFirstRow()) {
            $table->getFirstRow()->setMetadata('fwde_unit', $unit);
        }
        return $table;
    }

    /**
     * Hours for a day, else days, weeks or months by the length of the own period: a chart asks each comparison on its
     * own, and all its lines need the same points.
     */
    private function unitOf(ExplorationWindow $window): string
    {
        if ($window->firstDay === $window->lastDay) {
            return self::UNIT_HOUR;
        }
        $days = self::daysOf($this->beginning($window), $window->lastDay);
        if ($this->limits->fast === null || $days <= self::MAX_DAYS) {
            return self::UNIT_DAY;
        }
        return $days <= self::MAX_DAYS_IN_WEEKS ? self::UNIT_WEEK : self::UNIT_MONTH;
    }

    /** A point of several days, given by its first and last one in the period. */
    private static function isSpan(string $unit): bool
    {
        return $unit === self::UNIT_WEEK || $unit === self::UNIT_MONTH;
    }

    private static function daysOf(string $firstDay, string $lastDay): int
    {
        return ComparisonTable::daysBetween($firstDay, $lastDay) + 1;
    }

    /**
     * The first day of all data of the website, '' where it is not known. From Matomo's tables the day of the first figure or
     * the first archived day. From a fast copy only when that has everything Matomo has: the copy names a day in UTC, which
     * reaches into two days of the website, and its first visit can have begun the evening before: the first figure
     * in the raw data says which day it is. Where Matomo no longer has that part of it, the earlier of the two days, so that no
     * figure is left out; an action far before it belongs to no visit of the copy.
     */
    private function firstData(int $idSite): string
    {
        if ($this->limits->fast === null) {
            try {
                return (string) (new RawDataCoverage())->dataFrom($idSite);
            } catch (\Throwable $ignored) {
                // the chart then shows the whole period
                return '';
            }
        }
        $reach = $this->limits->fast->sources->reach($idSite);
        if ($reach === null || !$reach->complete) {
            return '';
        }
        $earlier = Date::factory($reach->firstDay . ' 00:00:00', $this->timezone)->toString();
        $later = Date::factory($reach->firstDay . ' 23:59:59', $this->timezone)->toString();
        try {
            $first = (new RawDataCoverage())->figuresFrom($idSite);
        } catch (\Throwable $ignored) {
            // the chart may begin a day early, it does not fail for that
            $first = null;
        }
        return $first !== null && $first >= self::moved($earlier, -1) && $first <= $later ? $first : $earlier;
    }

    /** The first day of the own line: a chart whose own period began before the website had data begins with the data. */
    private function beginning(ExplorationWindow $window): string
    {
        return $this->beginsWithData && $window->lastDay >= $this->firstData ? max($window->firstDay, $this->firstData) : $window->firstDay;
    }

    /**
     * The first day of a compared line: points stand beside each other by their place in the periods, so it begins as
     * far into its period as the own line does. One that is over by then begins like an own line: without values it
     * would seem to have no data.
     */
    private function beginningBeside(ExplorationWindow $own, ExplorationWindow $compared): string
    {
        $day = self::beside($this->beginning($own), $own->firstDay, $compared->firstDay);
        return $day <= $compared->lastDay ? $day : $this->beginning($compared);
    }

    /**
     * The day of a compared period at the place of a day of the own one: the same day of its month where both periods
     * begin on the same day of a month (the last one of a shorter month), else as many days after its start.
     */
    private static function beside(string $day, string $ownStart, string $comparedStart): string
    {
        if (substr($ownStart, 8) !== substr($comparedStart, 8)) {
            return self::moved($comparedStart, self::daysOf($ownStart, $day) - 1);
        }
        $months = static fn (string $date): int => (int) substr($date, 0, 4) * 12 + (int) substr($date, 5, 2);
        $month = (int) gmmktime(0, 0, 0, $months($day) - $months($ownStart) + (int) substr($comparedStart, 5, 2), 1, (int) substr($comparedStart, 0, 4));
        return gmdate('Y-m-', $month) . sprintf('%02d', min((int) substr($day, 8), (int) gmdate('t', $month)));
    }

    /**
     * The days from a day of a compared line to its counterpart in the calendar its points are cut by, so that a point
     * has as many days as the own one beside it: weeks count from the own line's day of the week; months are the
     * compared period's own where both lines begin on the same day of a month, else the own line's.
     */
    private static function shift(string $unit, string $ownFirstDay, string $firstDay): int
    {
        $days = self::daysOf($firstDay, $ownFirstDay) - 1;
        return match ($unit) {
            self::UNIT_WEEK => (($days % 7) + 7) % 7,
            self::UNIT_MONTH => substr($ownFirstDay, 8) === substr($firstDay, 8) ? 0 : $days,
            default => 0,
        };
    }

    private static function moved(string $day, int $days): string
    {
        return gmdate('Y-m-d', strtotime($day . ' 00:00:00 UTC') + $days * 86400);
    }

    /** The first rows of the table (in its sort and with its text filters) per unit, without its number filters. */
    private function rowLines(Explorer $explorer, int $idSite, ExplorationWindow $window, ExplorationDefinition $definition, array $dimensions, string $segment, string $unit, LazySlot $slot): DataTable
    {
        $count = count($dimensions);
        $own = $explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot);
        $own = array_slice($this->inShownOrder($own, $definition, $dimensions, $idSite), 0, self::maxLines($this->limits));
        $keys = array_map(static fn (array $row): array => Explorer::rowKeys($row, $count), $own);
        $matches = array_map(static fn (array $row): array => Explorer::matchKeys($row, $count), $own);
        $values = [];
        foreach ($explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, $matches, false, $this->timeDimension($idSite, $unit)) as $row) {
            $values[(int) $row['fwde_row']][self::unitOfKey($unit, $row['fwde_t'])] = $row;
        }

        $table = new DataTable();
        foreach ($keys as $line => $rowKeys) {
            $labels = [];
            foreach ($dimensions as $i => $dimension) {
                $labels[ExplorationDefinition::LABEL_COLUMNS[$i]] = $dimension->formatLabel($rowKeys[$i], $idSite);
            }
            $this->addLine($table, $definition, $labels, $unit, $this->beginning($window), $window->lastDay, $values[$line] ?? [], ['fwde_line' => $line, 'fwde_key' => json_encode($rowKeys)]);
        }
        return $table;
    }

    /**
     * The own view's total (line 0) and each comparison's total (line n) per unit, each in its own period: the page
     * lines them up by position. In hours a compared period counts its first day.
     *
     * @param list<Comparison> $comparisons
     */
    private function columnLines(Explorer $explorer, int $idSite, string $period, string $date, ExplorationWindow $window, ExplorationDefinition $definition, array $dimensions, string $segment, string $unit, array $comparisons, LazySlot $slot): DataTable
    {
        $time = $this->timeDimension($idSite, $unit);
        $table = new DataTable();
        $own = $this->byTime($unit, $explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true, $time));
        $this->addLine(
            $table,
            $definition,
            ['label' => ComparisonTitles::column($idSite, ComparisonTable::KIND_SEGMENT, $segment, $period, $date)],
            $unit,
            $this->beginning($window),
            $window->lastDay,
            $own,
            ['fwde_line' => 0, 'fwde_kind' => 'own']
        );

        foreach ($comparisons as $i => $comparison) {
            $kind = ComparisonTable::kind($comparison, $segment, $period, $date);
            try {
                $columnWindow = ExplorationWindow::for($idSite, $comparison->period, $comparison->date, $this->limits);
                $kind = ComparisonTable::kindOf($comparison, $segment, $columnWindow->startUtc === $window->startUtc && $columnWindow->endUtc === $window->endUtc);
                if ($unit === self::UNIT_HOUR && $columnWindow->firstDay !== $columnWindow->lastDay) {
                    $columnWindow = ExplorationWindow::for($idSite, 'day', $columnWindow->firstDay, $this->limits);
                }
                $firstDay = $unit === self::UNIT_HOUR ? $columnWindow->firstDay : $this->beginningBeside($window, $columnWindow);
                $shift = self::shift($unit, $this->beginning($window), $firstDay);
                $lastDay = $columnWindow->lastDay;
                $most = [self::UNIT_DAY => self::MAX_DAYS, self::UNIT_WEEK => self::MAX_DAYS_IN_WEEKS][$unit] ?? null;
                if ($most !== null && $this->limits->fast !== null && self::daysOf($firstDay, $lastDay) > $most) {
                    // the own line has fewer points: the rest of the compared one would stand beside no day
                    $lastDay = self::moved($firstDay, $most - 1);
                }
                if ([$firstDay, $lastDay] !== [$columnWindow->firstDay, $columnWindow->lastDay]) {
                    $columnWindow = ExplorationWindow::for($idSite, 'range', $firstDay . ',' . $lastDay, $this->limits);
                }
                $columnTime = $shift === 0 ? $time : $this->timeDimension($idSite, $unit, $shift);
                $values = $this->byTime($unit, $explorer->fetchRows($idSite, $columnWindow, $definition, $dimensions, $comparison->segment, $slot, null, true, $columnTime));
            } catch (NotFast $e) {
                throw $e;
            } catch (\Throwable $e) {
                $title = ComparisonTitles::column($idSite, $kind, $comparison->segment, $comparison->period, $comparison->date);
                $code = $e instanceof ExplorationException && $e->getCode() > 0 ? $e->getCode() : 400;
                throw new ExplorationException('FeinwerkDataExploration_ErrorComparisonColumn', [$title, $e->getMessage()], $code, '', $e);
            }
            $this->addLine(
                $table,
                $definition,
                ['label' => ComparisonTitles::column($idSite, $kind, $comparison->segment, $comparison->period, $comparison->date)],
                $unit,
                $firstDay,
                $columnWindow->lastDay,
                $values,
                ['fwde_line' => $i + 1, 'fwde_kind' => $kind],
                $shift
            );
        }
        return $table;
    }

    /** The unit (as units() names it) that a time key of the database stands for. */
    private static function unitOfKey(string $unit, mixed $key): string
    {
        return $unit === self::UNIT_WEEK
            ? gmdate('Y-m-d', (int) strtotime(DimensionCatalog::WEEKS_FROM . ' 00:00:00 UTC') + (int) $key * 86400)
            : (string) $key;
    }

    /** @return array<string, array> rows by their unit */
    private function byTime(string $unit, array $rows): array
    {
        $byTime = [];
        foreach ($rows as $row) {
            $byTime[self::unitOfKey($unit, $row['fwde_t'])] = $row;
        }
        return $byTime;
    }

    /**
     * One row per unit of the line, a missing unit counted as Explorer::metricValue() counts a missing row; a unit after
     * now, and one before all data of a long period, has no value at all.
     *
     * @param string $firstDay the line's first day (the day of its hours)
     * @param string $lastDay the line's last day: its first and last week or month are cut to the period
     * @param array<string, array> $values by unit
     * @param int $shift the days from a day of the line to the one whose week or month counts (shift())
     */
    private function addLine(DataTable $table, ExplorationDefinition $definition, array $labels, string $unitKind, string $firstDay, string $lastDay, array $values, array $metadata, int $shift = 0): void
    {
        $now = $this->now();
        foreach (self::units($unitKind, self::moved($firstDay, $shift), self::moved($lastDay, $shift)) as $unit) {
            $columns = $labels + ['time' => $unit];
            $last = $unitKind === self::UNIT_HOUR ? $firstDay : $unit;
            $isPartial = false;
            if (self::isSpan($unitKind)) {
                $end = gmdate('Y-m-d', strtotime($unit . ' 00:00:00 UTC' . ($unitKind === self::UNIT_WEEK ? ' +6 days' : ' +1 month -1 day')));
                $last = min(self::moved($end, -$shift), $lastDay);
                $columns = $labels + ['time' => max(self::moved($unit, -$shift), $firstDay), 'until' => $last];
                $isPartial = self::isPartial(self::moved($unit, -$shift), self::moved($end, -$shift), $columns['time'], $last, substr($now, 0, 10), $this->firstData);
            }
            $isEmpty = self::isFuture($unitKind, $columns['time'], $firstDay, $now) || $last < $this->firstData;
            foreach ($definition->metricIds as $metricId) {
                $columns[$metricId] = $isEmpty ? null : Explorer::metricValue($metricId, $values[$unit][$metricId] ?? null);
            }
            $table->addRow(new DataTable\Row([DataTable\Row::COLUMNS => $columns, DataTable\Row::METADATA => $metadata + ($isPartial && !$isEmpty ? ['fwde_partial' => true] : [])]));
        }
    }

    /**
     * Whether a week's or month's figures lack days of it: the period cuts it, it is not over yet, or the data begins
     * within it. All days as YYYY-MM-DD.
     *
     * @param string $from the first day of the week or month itself
     * @param string $until its last day
     * @param string $first the first day counted
     * @param string $last the last day counted
     * @param string $today the website's today, or the day a fast copy ends on
     * @param string $firstData the day of the website's first data, '' where it is not known
     */
    public static function isPartial(string $from, string $until, string $first, string $last, string $today, string $firstData = ''): bool
    {
        return $first > $from || $last < $until || $last >= $today || $first < $firstData;
    }

    /**
     * The website's local hour ("YYYY-MM-DD HH") up to which there can be data: now, or the time a fast copy ends at.
     * Date::factory with a timezone converts UTC to it; setTimezone would read the UTC instant as a local time and shift
     * it the other way.
     */
    private function now(): string
    {
        $now = Date::factory('now', $this->timezone);
        $asOf = $this->limits->fast?->asOf();
        if ($asOf !== null) {
            $copied = Date::factory($asOf, $this->timezone);
            $now = $copied->isEarlier($now) ? $copied : $now;
        }
        return $now->toString('Y-m-d H');
    }

    /**
     * The rows in the order the table shows them: sorted by a label, a complete result is sorted by the page by the
     * visible label (case-insensitive, numbers in natural order, vue/src/sorting.ts), not by the stored value.
     */
    private function inShownOrder(array $rows, ExplorationDefinition $definition, array $dimensions, int $idSite): array
    {
        $labelColumns = array_flip(ExplorationDefinition::labelColumns(count($dimensions)));
        if (!isset($labelColumns[$definition->sortColumn]) || count($rows) >= $definition->limit) {
            return $rows;
        }
        $index = $labelColumns[$definition->sortColumn];
        $count = count($dimensions);
        $labels = [];
        foreach ($rows as $i => $row) {
            $labels[$i] = $dimensions[$index]->formatLabel(Explorer::rowKeys($row, $count)[$index], $idSite);
        }
        $collator = self::collator();
        $direction = $definition->sortOrder === 'asc' ? 1 : -1;
        $order = array_keys($rows);
        usort($order, static function (int $a, int $b) use ($labels, $collator, $direction): int {
            $compared = $collator !== null ? (int) $collator->compare($labels[$a], $labels[$b]) : strnatcasecmp($labels[$a], $labels[$b]);
            return $direction * $compared;
        });
        return array_map(static fn (int $i): array => $rows[$i], $order);
    }

    /** The user's language, case-insensitive with numbers in natural order (as the page's localeCompare). */
    private static function collator(): ?\Collator
    {
        if (!class_exists(\Collator::class)) {
            return null;
        }
        try {
            $collator = new \Collator((string) StaticContainer::get(\Piwik\Translation\Translator::class)->getCurrentLanguage());
            $collator->setStrength(\Collator::PRIMARY);
            $collator->setAttribute(\Collator::NUMERIC_COLLATION, \Collator::ON);
            return $collator;
        } catch (\Throwable $e) {
            return null;
        }
    }

    private function timeDimension(int $idSite, string $unit, int $shift = 0): DimensionDefinition
    {
        return match ($unit) {
            self::UNIT_WEEK => $this->dimensions->week($shift),
            self::UNIT_MONTH => $this->dimensions->month($shift),
            default => $this->dimensions->get($idSite, $unit === self::UNIT_HOUR ? 'hour' : 'date'),
        };
    }
}
