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
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Period;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Remember;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastPath;
use Piwik\Segment;
use Piwik\Site;

/**
 * The days of an exploration that are stored as they were counted before whole visits counted under a segment on actions.
 * Of many of them nothing else is stored: their raw data was gone before Matomo could count them again, or it has not
 * counted them again yet. A period shows either them, with a note, or its days counted the new way (areShown), so no figure
 * adds up two ways of counting.
 * Everything is read as it is stored: no archive is built for them. Null at once, without a query, for an exploration that
 * counts as it always did (ArchivedExploration::earlier).
 */
class KeptDays
{
    /** seconds the first day counted the new way is remembered for: archiving adds days every hour */
    private const TTL_CHANGED = 3600;

    /** how far after a period its first day counted the new way is looked for, and how many days are read at once */
    private const MAX_DAYS_AHEAD = 400;
    private const DAYS_AT_ONCE = 92;

    /**
     * Which days a period shows, or a point of a trend; decided here alone: those of the way that has more of them, the new
     * one where both have as many. What would answer the new way counts: the raw data or the fast copy with the days they
     * still have, else the archive. Of the archive its sum counts, not the days on their own: Matomo adds up a month after
     * its days, and until then the month has nothing to show of them.
     *
     * @param int $new days counted the new way
     * @param int $kept days kept in the earlier way of counting
     */
    public static function areShown(int $new, int $kept): bool
    {
        return $kept > $new;
    }

    /**
     * The period's kept days when it shows them (areShown), else null.
     *
     * @param ArchivedExploration $exploration for the segment asked for (ArchivedExploration::under)
     * @param bool $isOpenedRow for the next level of a row of kept days: read from them, whatever was archived since
     * @param int $new how many days counted the new way would answer, where the caller knows it: the archive's (it may have
     *                 been built just now, or be a range of the same days) or the raw data's; the period's own archive is
     *                 read here
     * @param int|null $needed how many days have visits, where the caller has counted them: nothing is read for a period
     *                         that has them all
     */
    public function find(ArchivedExploration $exploration, string $period, string $date, string $segment, bool $isOpenedRow = false, int $new = 0, ?int $needed = null): ?KeptPeriod
    {
        $earlier = $exploration->earlier();
        if ($earlier === null || Period::isMultiplePeriod($date, $period)) {
            return null;
        }
        $segment = trim($segment);
        [$start, $end] = ArchivedReportReader::span($exploration->idSite, $period, $date);
        // not even if every day of it were kept: nothing to look for
        if ($end < $start || (!$isOpenedRow && (!self::areShown($new, 1 + (int) ((strtotime($end . ' UTC') - strtotime($start . ' UTC')) / 86400))
            || ($needed !== null && $new > 0 && $new >= $needed && self::hasAllRawData($exploration->idSite, $start))))) {
            return null;
        }
        // a report, its notes and its opened rows ask alike
        $cache = Cache::getTransientCache();
        $key = 'FeinwerkDataExploration_kept_' . md5((string) json_encode([$exploration->recordName(), $period, $date, $segment]));
        $found = $cache->fetch($key);
        if (!is_array($found)) {
            $found = $this->look($exploration, $earlier, $period, $date, $segment, $start, $end);
            $cache->save($key, $found);
        }
        [$kept, $own] = $found;
        return $kept !== null && ($isOpenedRow || self::areShown(max($new, $own), $kept->covered)) ? $kept : null;
    }

    /**
     * The period's kept days where they are more than the days the raw data still has: calculated from it, the report would
     * lack the others, or be empty.
     */
    public function insteadOfRawData(ArchivedExploration $exploration, string $period, string $date, string $segment): ?KeptPeriod
    {
        if ($exploration->earlier() === null || Period::isMultiplePeriod($date, $period)) {
            return null;
        }
        [$start, $end] = ArchivedReportReader::span($exploration->idSite, $period, $date);
        try {
            $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($exploration->idSite);
            if ($end < $start || ($rawFrom !== null && $rawFrom <= $start)) {
                return null;
            }
            // most explorations have no kept days: then the raw data's need no counting
            $kept = $this->find($exploration, $period, $date, $segment);
            if ($kept === null) {
                return null;
            }
            $left = $rawFrom === null || $rawFrom > $end ? 0 : (new ArchivedReportReader())->daysLeft($exploration, $rawFrom, $end, trim($segment))[0];
        } catch (\Throwable $e) {
            // not known, e.g. a time limit: as if it were all there
            return null;
        }
        return self::areShown($left, $kept->covered) ? $kept : null;
    }

    /** Whether the website's raw data begins no later than a day, so its days with visits are known from there on; false when that is not known. */
    private static function hasAllRawData(int $idSite, string $start): bool
    {
        try {
            $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($idSite);
        } catch (\Throwable $e) {
            return false;
        }
        return $rawFrom !== null && $rawFrom <= $start;
    }

    /**
     * The same where a fast copy of the raw data answers first: null while that still has visits of the days the raw data has
     * lost. It follows Matomo's own deletion of old raw data, but learns of visits deleted in another way, for example with
     * a console command, only when it counts the days again at night.
     *
     * @param Limits $limits as for a question to Matomo's tables
     */
    public function insteadOfCopy(Limits $limits, ArchivedExploration $exploration, string $period, string $date, string $segment): ?KeptPeriod
    {
        $kept = $this->insteadOfRawData($exploration, $period, $date, $segment);
        if ($kept === null) {
            return null;
        }
        $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($exploration->idSite);
        [$start, $end] = ArchivedReportReader::days($exploration->idSite, $period, $date);
        if ($rawFrom !== null && $rawFrom <= $end) {
            [$period, $date] = ['range', $start . ',' . self::addDays($rawFrom, -1)];
        }
        return FastPath::hasVisits($limits, $exploration->idSite, $period, $date) ? null : $kept;
    }

    /**
     * The first day of a period, or after it, that is counted the new way (Y-m-d), null when none is stored until about a year
     * after the period.
     */
    public function changedOn(ArchivedExploration $exploration, string $period, string $date, string $segment): ?string
    {
        $segment = trim($segment);
        [$start, $end] = ArchivedReportReader::days($exploration->idSite, $period, $date);
        $key = 'fwde_changed_' . sha1((string) json_encode([$exploration->idSite, $exploration->recordName(), $start, $end, $segment]));
        $day = (string) (new Remember())->get($key, self::TTL_CHANGED, static function () use ($exploration, $start, $end, $segment): string {
            $last = min(Date::factoryInTimezone('today', Site::getTimezoneFor($exploration->idSite))->toString(), self::addDays($end, self::MAX_DAYS_AHEAD));
            for ($first = $start; $first <= $last; $first = self::addDays($first, self::DAYS_AT_ONCE)) {
                $markers = self::dayMarkers($exploration->idSite, $first, min($last, self::addDays($first, self::DAYS_AT_ONCE - 1)), $segment, [$exploration->markerName()]);
                foreach ($markers as $day => [$marker]) {
                    if ($marker > 0) {
                        return $day;
                    }
                }
            }
            return '';
        });
        return $day === '' ? null : $day;
    }

    /**
     * Whether Matomo's archiving is to calculate days of a period again, now that whole visits count: the exploration's
     * history is still being built, reaches into the period, and the raw data still has a day of it.
     */
    public function isCalculatedAgain(ArchivedExploration $exploration, string $period, string $date, string $segment): bool
    {
        try {
            return (new HistoryQueue())->isBuilding($exploration, trim($segment))
                && self::canBeCalculated($exploration, ArchivedReportReader::days($exploration->idSite, $period, $date)[1]);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Whether Matomo's archiving can calculate a day of the exploration's history, or days before it: the history reaches
     * back to the day, and so does the raw data.
     */
    public static function canBeCalculated(ArchivedExploration $exploration, string $day): bool
    {
        $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($exploration->idSite);
        return $rawFrom !== null && $rawFrom <= $day && HistoryQueue::startOf($exploration, ArchiveSettings::fromConfig()) <= $day;
    }

    /** @return array{0: KeptPeriod|null, 1: int} the period's kept days, and how many of its days its own archive counts the new way */
    private function look(ArchivedExploration $exploration, ArchivedExploration $earlier, string $period, string $date, string $segment, string $start, string $end): array
    {
        $idSite = $exploration->idSite;
        $names = [$earlier->markerName(), $exploration->markerName()];
        $days = self::dayMarkers($idSite, $start, $end, $segment, $names);
        $parts = [];
        $covered = 0;
        // of each part its first and last day, and how many of its days have no report of their own any more
        $withoutDays = [];
        $own = null;
        $open = [PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date)];
        while ($open !== []) {
            $stored = self::markers($idSite, $open, $segment, $names, $days);
            // the first round has the period itself
            $own ??= $stored[0][1];
            $next = [];
            foreach ($open as $n => $part) {
                $kept = $stored[$n][0];
                $first = $part->getDateStart()->toString();
                $last = $part->getDateEnd()->toString();
                $keptDays = count(array_filter($days, static fn (array $markers, string $day): bool => $markers[0] > 0 && $day >= $first && $day <= $last, ARRAY_FILTER_USE_BOTH));
                if ($kept > 0 && $kept >= $keptDays) {
                    $parts[] = $part;
                    $covered += $kept;
                    $withoutDays[] = [$first, $last, $kept - $keptDays];
                } elseif ($part->getLabel() !== 'day' && ($keptDays > 0 || in_array($part->getLabel(), ['range', 'year'], true))) {
                    // not added up, or without some of its days; without a day report only months can still hold them
                    array_push($next, ...array_values($part->getSubperiods()));
                }
            }
            $open = $next;
        }
        if ($parts === []) {
            return [null, (int) $own];
        }
        usort($parts, static fn (Period $a, Period $b): int => strcmp($a->getDateStart()->toString(), $b->getDateStart()->toString()));
        $missing = (new ArchivedReportReader())->archivedDays($earlier, $start, $end, $segment, false)['missing'];
        [$held, $count] = self::heldDays($missing, $withoutDays, array_keys(array_filter($days, static fn (array $markers): bool => $markers[1] > 0)));
        return [new KeptPeriod($earlier, $period, $date, $segment, $parts, $covered, $covered + count($missing) - $count, $held), (int) $own];
    }

    /**
     * The days without a report of their own that a longer stored period still holds: Matomo deletes old reports of days, but
     * keeps the days' visits and the reports of months. A part that holds fewer days than are gone does not say which: not those
     * counted the new way, and where that is not enough, only their number is known.
     *
     * @param list<string> $missing days with visits and without a report of their own (Y-m-d)
     * @param list<array{0: string, 1: string, 2: int}> $withoutDays the first and last day of each stored part, and how many days it
     *                                                               holds that have no report of their own
     * @param list<string> $new the days counted the new way
     * @return array{0: list<string>, 1: int} the days that are known, and how many there are
     */
    private static function heldDays(array $missing, array $withoutDays, array $new): array
    {
        $held = [];
        $number = 0;
        foreach ($withoutDays as [$first, $last, $count]) {
            $within = array_filter($missing, static fn (string $day): bool => $day >= $first && $day <= $last);
            $number += min(count($within), $count);
            if (count($within) > $count) {
                $within = array_diff($within, $new);
            }
            if (count($within) <= $count) {
                array_push($held, ...array_values($within));
            }
        }
        return [$held, $number];
    }

    /**
     * The day markers of periods as stored, one read per kind of period (a month and a date range of the same days have one
     * name in Matomo's answer).
     *
     * @param list<Period> $periods
     * @param list<string> $names
     * @param array<string, list<int>> $days the markers of the days
     * @return list<list<int>> of each period, in the order of the names
     */
    private static function markers(int $idSite, array $periods, string $segment, array $names, array $days): array
    {
        $markers = [];
        $ofKind = [];
        foreach ($periods as $n => $period) {
            $markers[$n] = $period->getLabel() === 'day' ? ($days[$period->getDateStart()->toString()] ?? array_fill(0, count($names), 0)) : array_fill(0, count($names), 0);
            if ($period->getLabel() !== 'day') {
                $ofKind[$period->getLabel()][$period->getRangeString()] = $n;
            }
        }
        foreach ($ofKind as $numbers) {
            $asked = array_map(static fn (int $n): Period => $periods[$n], array_values($numbers));
            /** @var Archive $archive */
            $archive = Archive::factory(new Segment($segment, [$idSite]), $asked, [$idSite], false, true);
            $archive->forceFetchingWithoutLaunchingArchiving();
            $tables = $archive->getDataTableFromNumeric($names);
            foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$tables] as $table) {
                $period = $table->getMetadata('period');
                if ($period instanceof Period && isset($numbers[$period->getRangeString()])) {
                    $markers[$numbers[$period->getRangeString()]] = self::numbersOf($table, $names);
                }
            }
        }
        return $markers;
    }

    /**
     * @param list<string> $names
     * @return array<string, list<int>> by day (Y-m-d), in the order of the names
     */
    private static function dayMarkers(int $idSite, string $first, string $last, string $segment, array $names): array
    {
        /** @var Archive $archive */
        $archive = Archive::build($idSite, 'day', $first . ',' . $last, $segment);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $tables = $archive->getDataTableFromNumeric($names);
        $days = [];
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$first => $tables] as $day => $table) {
            $days[(string) $day] = self::numbersOf($table, $names);
        }
        ksort($days);
        return $days;
    }

    /**
     * @param list<string> $names
     * @return list<int>
     */
    private static function numbersOf(DataTable $table, array $names): array
    {
        $row = $table->getFirstRow();
        return array_map(static fn (string $name): int => $row === false ? 0 : (int) round((float) $row->getColumn($name)), $names);
    }

    private static function addDays(string $day, int $days): string
    {
        return gmdate('Y-m-d', strtotime($day . ' 00:00:00 UTC') + $days * 86400);
    }
}
