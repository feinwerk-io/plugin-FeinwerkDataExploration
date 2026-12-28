<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Date;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Fast\NotFast;
use Piwik\Plugins\FeinwerkDataExploration\Saved\KpiCardSettings;
use Piwik\Site;

/**
 * A KPI card's numbers: the metric's total for the period, its comparison and its line.
 *
 * The number and every comparison day or period are their own exact queries, the exploration's total row for those
 * days (Explorer::fetchRows totals, its guards and cache); the line is one query, the metric per day. A comparison
 * span before the website's first complete day of raw data (its creation, or the raw-data retention), a span with a
 * day whose raw data is gone although Matomo counted its visits (RawDataCoverage), and a value without data (a rate
 * without visits) are missing: the average takes the others. The line has no value on such days either. The card's own
 * period keeps its number and says that it lacks days. A refused line leaves the number and the comparison and says why.
 */
final class KpiExplorer
{
    private readonly Limits $limits;

    public function __construct(
        private readonly DimensionCatalog $dimensions,
        private readonly MetricCatalog $metrics,
        Limits $limits
    ) {
        // a card stays within maxDays, also while longer periods are on for explorations
        $this->limits = $limits->withoutLongPeriods();
    }

    /**
     * @param string $nowLocal Y-m-d H:i:s in the website's timezone
     * @return array{metric: string, metricName: string, unit: string, value: int|float|null, valueNote: ?string, changeAs: string, partial: bool, until: ?string,
     *     firstDay: string, lastDay: string, comparison: ?array, comparisonNote: ?string, line: ?list<array>, lineNote: ?string,
     *     lowerIsBetter: bool}
     */
    public function card(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, KpiCardSettings $settings, string $nowLocal): array
    {
        $window = ExplorationWindow::for($idSite, $period, $date, $this->limits);
        // Matomo takes a range of one day as that day
        $period = $period === 'range' && $window->firstDay === $window->lastDay ? 'day' : $period;
        $nowLocal = $this->endOfData($idSite, $window, $nowLocal);
        $value = KpiCalendar::value($period, $window->firstDay, $window->lastDay, $nowLocal);
        $spans = KpiCalendar::comparisons($period, $value, $settings->compare, $window->lastDay);
        $plain = $definition->withoutPivot();
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $plain->dimensionIds);
        $explorer = new Explorer($this->dimensions, $this->metrics, $this->limits);
        $metric = $settings->metric;
        $earliest = self::earliestDay($idSite);
        $today = substr($nowLocal, 0, 10);
        $withoutRaw = $this->daysWithoutRawData($idSite, $value, $spans, $settings->line, $today);

        // where the fast copy lacks e.g. older days, Matomo's own tables answer a day, a week or a month instead; the number of
        // a longer card they can refuse, so that one goes without what needs those days
        $goesToTables = $period !== 'range' && !$definition->needsFastData()
            && KpiCalendar::daysBetween($window->firstDay, $window->lastDay) < $this->limits->tableDays;

        $slot = new LazySlot($this->limits);
        try {
            $number = $this->total($explorer, $idSite, $value, $plain, $dimensions, $segment, $slot, $metric);
            $compared = [];
            $refused = null;
            foreach ($spans as $span) {
                $spanValue = null;
                if ($span->firstDay >= $earliest && !self::touches($withoutRaw, $span->firstDay, $span->lastDay)) {
                    try {
                        $spanValue = $this->total($explorer, $idSite, $span, $plain, $dimensions, $segment, $slot, $metric);
                    } catch (ExplorationException $e) {
                        if ($this->limits->fast !== null && $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorBusy') {
                            // the places are taken for a moment: a card with one day less would show another average
                            throw $e;
                        }
                        // a comparison the guards refuse (a longer month than the plugin's days, the time limit, a busy
                        // database) is missing; the card keeps its number
                        $refused ??= $e->getMessage();
                    } catch (NotFast $e) {
                        if ($goesToTables) {
                            throw $e;
                        }
                        $refused ??= $e->getMessage() === '' ? null : $e->getMessage();
                    }
                }
                $compared[] = ['firstDay' => $span->firstDay, 'lastDay' => $span->lastDay, 'value' => $spanValue];
            }
            $line = null;
            $lineNote = null;
            if ($settings->line > 0) {
                try {
                    $line = $this->line($explorer, $idSite, $value, $settings->line, $plain, $dimensions, $segment, $slot, $metric, $earliest, $withoutRaw, $period === 'day' ? $spans : []);
                } catch (ExplorationException $e) {
                    // the viewer chose no period: the way out is the card's own line setting (a busy server: try later)
                    $lineNote = $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorBusy'
                        ? $e->getMessage()
                        : Piwik::translate($settings->line > min(array_filter(KpiCardSettings::LINES))
                            ? 'FeinwerkDataExploration_KpiLineRefused' : 'FeinwerkDataExploration_KpiLineRefusedShortest',
                            [(string) $settings->line, Piwik::translate('FeinwerkDataExploration_KpiLine')]);
                } catch (NotFast $e) {
                    if ($goesToTables) {
                        throw $e;
                    }
                    $lineNote = $e->getMessage() === '' ? null : $e->getMessage();
                }
            }
        } finally {
            $slot->release();
        }

        [$comparison, $comparisonNote] = self::comparison($settings, $period, $number, $compared);
        if ($comparison === null && $refused !== null) {
            $comparisonNote = $refused;
            // both lack the same days: said once
            $lineNote = $lineNote === $refused ? null : $lineNote;
        }
        $scope = $plain->scope($this->dimensions, $this->metrics, $idSite);
        $unit = MetricCatalog::meta($metric)['unit'] ?? 'number';
        return [
            'metric' => $metric,
            'metricName' => $explorer->metricName($metric, $scope, $idSite),
            'unit' => (string) $unit,
            'value' => $number,
            'valueNote' => self::touches($withoutRaw, $value->firstDay, $value->lastDay) ? self::lacksRawData($idSite, $value, $today, MetricCatalog::byId($metric)?->hasShare() ?? false) : null,
            'changeAs' => $settings->change,
            'partial' => $value->until !== null,
            'until' => $value->until === null ? null : substr($value->until, 0, 5),
            'firstDay' => $value->firstDay,
            'lastDay' => $window->lastDay,
            'comparison' => $comparison,
            'comparisonNote' => $comparisonNote,
            'line' => $line,
            'lineNote' => $lineNote,
            'lowerIsBetter' => MetricCatalog::lowerIsBetter($metric),
        ];
    }

    /**
     * The website's local time up to which there can be data: now, or the time a fast copy ends at, cut to five minutes
     * as now is. The number and its comparisons then stop at the same time of day.
     */
    private function endOfData(int $idSite, ExplorationWindow $window, string $nowLocal): string
    {
        $view = $this->limits->fast;
        if ($view === null) {
            return $nowLocal;
        }
        $asOf = $view->sources->for($idSite, $window->startUtc, $window->endUtc)->asOf()->getTimestamp();
        return min($nowLocal, Date::factory($asOf - $asOf % 300, $window->timezone)->getDatetime());
    }

    /** The metric over a span: the exploration's total row for those days. */
    private function total(Explorer $explorer, int $idSite, KpiSpan $span, ExplorationDefinition $definition, array $dimensions, string $segment, LazySlot $slot, string $metric)
    {
        $window = ExplorationWindow::span($idSite, $span, $this->limits);
        $totals = $explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true)[0] ?? [];
        return Explorer::metricValue($metric, $totals[$metric] ?? null);
    }

    /**
     * The metric per day over the line's days (one query), the comparison days marked; days before the earliest
     * complete day and days without their raw data have no value.
     *
     * @param list<array{0: string, 1: string}> $withoutRaw runs of days without their raw data
     * @param list<KpiSpan> $marked the day comparisons
     * @return list<array{day: string, value: int|float|null, baseline: bool}>
     */
    private function line(Explorer $explorer, int $idSite, KpiSpan $value, int $days, ExplorationDefinition $definition, array $dimensions, string $segment, LazySlot $slot, string $metric, string $earliest, array $withoutRaw, array $marked): array
    {
        $lineDays = KpiCalendar::lineDays($value, $days);
        $window = ExplorationWindow::span($idSite, new KpiSpan($lineDays[0], $value->lastDay, $value->until), $this->limits);
        $byDay = [];
        foreach ($explorer->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true, $this->dimensions->get($idSite, 'date')) as $row) {
            $byDay[(string) $row['fwde_t']] = $row;
        }
        $markedDays = array_map(static fn (KpiSpan $span): string => $span->firstDay, $marked);
        return array_map(static fn (string $day): array => [
            'day' => $day,
            'value' => $day < $earliest || self::touches($withoutRaw, $day, $day) ? null : Explorer::metricValue($metric, $byDay[$day][$metric] ?? null),
            'baseline' => in_array($day, $markedDays, true),
        ], $lineDays);
    }

    /**
     * The comparison of the number with the mean of the comparison values that have one, or the reason there is none.
     *
     * @param list<array{firstDay: string, lastDay: string, value: int|float|null}> $compared
     * @return array{0: ?array, 1: ?string}
     */
    private static function comparison(KpiCardSettings $settings, string $period, $number, array $compared): array
    {
        if ($settings->compare === 'none') {
            return [null, null];
        }
        $values = array_values(array_filter(array_column($compared, 'value'), static fn ($v) => $v !== null));
        if ($values === []) {
            return [null, Piwik::translate('FeinwerkDataExploration_KpiNoComparisonData')];
        }
        // one value is the baseline as it is (a count stays whole); several are averaged
        $baseline = count($values) === 1 ? $values[0] : array_sum($values) / count($values);
        $change = $number === null || (float) $baseline === 0.0 ? null : ($number - $baseline) / $baseline;
        return [[
            'kind' => $settings->compare,
            'period' => $period,
            'baseline' => $baseline,
            'used' => count($values),
            'wanted' => count($compared),
            'spans' => $compared,
            'change' => $change,
            'absolute' => $number === null ? null : $number - $baseline,
        ], null];
    }

    /**
     * The days of the comparisons and the line whose raw data is gone although Matomo counted visits for them (reports
     * imported without raw data, a deletion inside the data): first and last day of each run, from one check of the
     * days from the earliest of them to the card's last day (cached; days up to yesterday). A check that does not
     * finish (its time limit) leaves nothing out, as before the check existed.
     *
     * @param list<KpiSpan> $spans
     * @param string $today Y-m-d in the website's time zone
     * @return list<array{0: string, 1: string}>
     */
    private function daysWithoutRawData(int $idSite, KpiSpan $value, array $spans, int $lineDays, string $today): array
    {
        $first = $value->firstDay;
        foreach ($spans as $span) {
            $first = min($first, $span->firstDay);
        }
        if ($lineDays > 0) {
            $first = min($first, KpiCalendar::lineDays($value, $lineDays)[0]);
        }
        try {
            $result = (new RawDataCoverage())->check($idSite, 'range', $first . ',' . $value->lastDay, $today, true);
        } catch (ExplorationException) {
            return [];
        }
        return array_merge($result->missingRanges, array_map(static fn (string $day): array => [$day, $day], $result->incompleteDays));
    }

    /**
     * The sentence that the number lacks days, null when it does not (a run of missing days can span days without visits).
     *
     * @param bool $isTooLow the number is a count or a sum; a rate or an average can be too high as well
     */
    private static function lacksRawData(int $idSite, KpiSpan $value, string $today, bool $isTooLow): ?string
    {
        try {
            $result = (new RawDataCoverage())->check($idSite, 'range', $value->firstDay . ',' . $value->lastDay, $today, true);
        } catch (ExplorationException) {
            return null;
        }
        if ($result->isComplete()) {
            return null;
        }
        $days = ComparisonTable::daysBetween($value->firstDay, $value->lastDay) + 1;
        if ($result->missingDays() >= $days) {
            $period = DayText::run($value->firstDay, $value->lastDay);
            return Piwik::translate('FeinwerkDataExploration_RawCoverageNone', Piwik::translate('FeinwerkDataExploration_RawCoverageThisPeriod', $period));
        }
        return $days > 1
            ? Piwik::translate('FeinwerkDataExploration_' . ($isTooLow ? 'KpiTooLowWithoutRawData' : 'KpiDaysWithoutRawData'), [(string) ($result->missingDays() + count($result->incompleteDays)), (string) $days])
            : Piwik::translate('FeinwerkDataExploration_RawCoverageColumnMark');
    }

    /** @param list<array{0: string, 1: string}> $runs */
    private static function touches(array $runs, string $firstDay, string $lastDay): bool
    {
        foreach ($runs as [$from, $to]) {
            if ($from <= $lastDay && $to >= $firstDay) {
                return true;
            }
        }
        return false;
    }

    /** The first day with complete raw data: the website's creation day, or later with deleted raw data. */
    private static function earliestDay(int $idSite): string
    {
        $timezone = Site::getTimezoneFor($idSite);
        // the creation time is UTC: its day in the website's timezone
        $created = Date::factory(Site::getCreationDateFor($idSite), $timezone)->toString('Y-m-d');
        $retained = RawDataRetention::earliestCompleteDay($idSite);
        return $retained !== null && $retained > $created ? $retained : $created;
    }
}
