<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Container\StaticContainer;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\DataAccess\ArchiveWriter;
use Piwik\DataAccess\Model;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Db;
use Piwik\Period;
use Piwik\Period\Day;
use Piwik\Period\Factory;
use Piwik\Period\Range;
use Piwik\Segment;
use Piwik\Site;
use Psr\Log\LoggerInterface;

/**
 * Has Matomo add up a range again once more of its days hold an exploration's record than its stored sum counted, or once
 * one of its days was calculated again since.
 *
 * Matomo stores the sum of a range and goes on using it for a while. A range opened while the history of an exploration
 * was still being built would keep its "0 days" after the days are there: an invalidated day reaches only the ranges
 * that start in the same month, since Matomo 6.1 not even those (the sum of a range built for a page stays as it is), and
 * the newest sum of any exploration decides how old the sums of the same range are.
 * The same holds for a range refused for PHP's memory_limit, which is also tried again once the limit is higher.
 * An earlier sum stays through all of this: a refusal, or a new sum that is refused, must not take its figures away.
 * Only an outdated one goes (dropOutdated()).
 */
class RangeRenewal
{
    private const PLUGIN = 'FeinwerkDataExploration';

    /** the states of an archive that can be read: not the ones still being written */
    private const FINISHED = [ArchiveWriter::DONE_OK, ArchiveWriter::DONE_OK_TEMPORARY, ArchiveWriter::DONE_INVALIDATED, ArchiveWriter::DONE_PARTIAL];

    /** seconds until a sum that stayed short is added up again although no day came: at least and at most */
    private const RETRY_SECONDS = [900, 3600];

    /**
     * Has Matomo add up the range again when its stored sum counts fewer days than are archived (addUpAgain()). Once per
     * number of days: a sum can stay short (a week not built yet, a month too large for PHP's memory), and a long range is
     * too dear to add up on every view. A failure leaves the report with the sum it has.
     *
     * @param string $start the range's first day on the website (Y-m-d)
     * @param string $end its last day
     * @param int $covered the days the stored sum counts
     * @param bool $refused the range or a part of it was too large to add up: a higher memory_limit is a reason too
     * @return bool whether the range has to be read once more
     */
    public function renew(ArchivedExploration $exploration, string $date, string $segment, string $start, string $end, int $covered, bool $refused = false): bool
    {
        try {
            $of = new Segment($segment, [$exploration->idSite]);
            if (!Rules::isArchivingEnabledFor([$exploration->idSite], $of, 'range')) {
                return false;
            }
            $archived = $this->archivedDays($exploration, $segment, $start, $end);
            if ($archived <= $covered) {
                return false;
            }
            $range = self::range($exploration, $date, $segment);
            if ($refused && $covered === 0 && $this->hasSum($exploration, $range, $of)) {
                // a request that is refused itself reads its own archive alone, the next read finds the earlier sum too
                return true;
            }
            [$days, $limit] = Cache::getLazyCache()->fetch(self::key($exploration, $range, $of)) ?: [null, null];
            if ($days === $archived && !($refused && self::memoryLimit() > $limit)) {
                return false;
            }
            self::note($exploration, $range, $of, $archived);
            return $this->addUpAgain($exploration, $range, $of);
        } catch (\Throwable $e) {
            self::logFailure($exploration, $date, $e);
            return false;
        }
    }

    /**
     * Removes the range's stored sum when it is outdated (isOutdated()), so Matomo adds the range up when it is read next.
     * Not again before the range's lifetime is over: while core:archive calculates one day after the other again, a long
     * range is too dear to add up for each of them, and Matomo itself lets a range be as old as that. A failure leaves the
     * report with the sum it has.
     */
    public function dropOutdated(ArchivedExploration $exploration, string $date, string $segment): void
    {
        try {
            $of = new Segment($segment, [$exploration->idSite]);
            if (!Rules::isArchivingEnabledFor([$exploration->idSite], $of, 'range')) {
                return;
            }
            $range = self::range($exploration, $date, $segment);
            $key = self::key($exploration, $range, $of, 'outdated_');
            $cache = Cache::getLazyCache();
            if ($cache->fetch($key)) {
                return;
            }
            $stored = self::stored($exploration, $range, $of);
            if (!self::isOutdated($exploration, $range, $of, $stored)) {
                return;
            }
            $cache->save($key, true, self::retrySeconds((int) Rules::getPeriodArchiveTimeToLiveDefault('range')));
            self::delete($range, array_keys($stored));
        } catch (\Throwable $e) {
            self::logFailure($exploration, $date, $e);
        }
    }

    /**
     * A range was just refused for PHP's memory_limit: renew() leaves it as it is until the limit is higher, other days are
     * archived or the note has expired. Without the note the next view would only try once more.
     */
    public function noteRefusal(ArchivedExploration $exploration, Period $range, Segment $segment): void
    {
        try {
            $archived = $this->archivedDays($exploration, $segment->getString(), $range->getDateStart()->toString(), $range->getDateEnd()->toString());
            self::note($exploration, $range, $segment, $archived);
        } catch (\Throwable $ignored) {
            // the period's other records are worth more than the note
        }
    }

    /**
     * Whether a sum of the range is stored that Matomo still reads. An outdated one does not count (isOutdated()).
     */
    public function hasSum(ArchivedExploration $exploration, Period $range, Segment $segment): bool
    {
        try {
            $stored = self::stored($exploration, $range, $segment);
            return (self::newestSum($stored)['days'] ?? 0) > 0 && !self::isOutdated($exploration, $range, $segment, $stored);
        } catch (\Throwable $ignored) {
            // as if there were none: the range is then stored as empty, not added up on every view
            return false;
        }
    }

    /** as Matomo reads the date ("last30" too); its sum is stored with the month it starts in */
    private static function range(ArchivedExploration $exploration, string $date, string $segment): Period
    {
        /** @var Archive $archive */
        $archive = Archive::build($exploration->idSite, 'range', $date, $segment);
        return $archive->getParams()->getPeriods()[0];
    }

    private static function logFailure(ArchivedExploration $exploration, string $date, \Throwable $e): void
    {
        StaticContainer::get(LoggerInterface::class)->warning('Feinwerk Data Exploration: the sum of saved exploration {id} for {range} was not renewed: {message}', [
            'id' => $exploration->idSaved, 'range' => $date, 'message' => $e->getMessage(),
        ]);
    }

    /** remembers what the range was last added up with: its archived days and PHP's memory_limit */
    private static function note(ArchivedExploration $exploration, Period $range, Segment $segment, int $archived): void
    {
        Cache::getLazyCache()->save(self::key($exploration, $range, $segment), [$archived, self::memoryLimit()],
            self::retrySeconds((int) Rules::getPeriodArchiveTimeToLiveDefault('range')));
    }

    private static function key(ArchivedExploration $exploration, Period $range, Segment $segment, string $of = ''): string
    {
        return 'fwde_range_' . $of . md5((string) json_encode([$exploration->recordName(), $range->getRangeString(), $segment->getString()]));
    }

    /** in bytes; no limit is the highest one */
    private static function memoryLimit(): int
    {
        return MemoryBudget::parseLimit(StaticContainer::get(PhpMemory::class)->limit()) ?? PHP_INT_MAX;
    }

    /** the range's own lifetime within these bounds: a week built meanwhile shows within the hour on every server */
    public static function retrySeconds(int $lifetime): int
    {
        return min(self::RETRY_SECONDS[1], max(self::RETRY_SECONDS[0], $lifetime));
    }

    /** how many days of the range hold the exploration's record; starts no archiving */
    private function archivedDays(ArchivedExploration $exploration, string $segment, string $start, string $end): int
    {
        $name = $exploration->markerName();
        /** @var Archive $archive */
        $archive = Archive::build($exploration->idSite, 'day', $start . ',' . $end, $segment);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $tables = $archive->getDataTableFromNumeric($name);
        $archived = 0;
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$tables] as $table) {
            $row = $table instanceof DataTable ? $table->getFirstRow() : false;
            $archived += $row !== false && (float) $row->getColumn($name) > 0 ? 1 : 0;
        }
        return $archived;
    }

    /**
     * Matomo adds up a range again when a record it is asked for is missing. So an earlier sum loses only the record that
     * says whether it was refused and stays until a newer one is stored (Matomo reads the newest of each record, and
     * removes old ranges every day); a refusal, or a sum of no day at all, goes as a whole. Marking them as outdated would
     * not do: Matomo goes on using a marked range with today in it.
     */
    private function addUpAgain(ArchivedExploration $exploration, Period $range, Segment $segment): bool
    {
        $stored = self::stored($exploration, $range, $segment);
        if ($stored === []) {
            return false;
        }
        $sums = array_keys(array_filter($stored, static fn (array $archive): bool => $archive['days'] > 0));
        $empty = array_values(array_diff(array_keys($stored), $sums));
        if ($empty !== []) {
            self::delete($range, $empty);
        }
        if ($sums !== []) {
            Db::query('DELETE FROM `' . ArchiveTableCreator::getNumericTable($range->getDateStart(), true) . '` WHERE name = ? AND idarchive IN (' . implode(',', $sums) . ')', [$exploration->memoryRefusedName()]);
        }
        return true;
    }

    /**
     * The range's archives with a sum or a refusal of the exploration, except outdated ones. None where the range was
     * built for all plugins too (by the command line): Matomo judges the range's age by that archive, and once it is too
     * old it adds up on every request and reads nothing but the new archive.
     *
     * @return array<int, array{days: int, since: string|null}> by its number (idarchive): the days each one counts, 0 for a
     *                                                          refusal, and when they were stored, null for a refusal beside a sum
     */
    private static function stored(ArchivedExploration $exploration, Period $range, Segment $segment): array
    {
        $table = ArchiveTableCreator::getNumericTable($range->getDateStart(), false);
        if ($table === null) {
            // no archive of that month at all
            return [];
        }
        $rows = Db::fetchAll('SELECT flag.idarchive, MAX(CASE WHEN own.name = ? THEN own.value ELSE 0 END) AS days,'
            . ' MAX(CASE WHEN own.name = ? THEN own.ts_archived END) AS since FROM `' . $table . '` flag INNER JOIN `' . $table . '` own'
            . ' ON own.idarchive = flag.idarchive AND own.name IN (?, ?)'
            . ' WHERE flag.idsite = ? AND flag.period = ' . Range::PERIOD_ID . ' AND flag.date1 = ? AND flag.date2 = ? AND flag.name = ? AND flag.value = ?'
            . ' AND NOT EXISTS (SELECT 1 FROM `' . $table . '` whole WHERE whole.idsite = flag.idsite AND whole.period = flag.period'
            . ' AND whole.date1 = flag.date1 AND whole.date2 = flag.date2 AND whole.name = ?)'
            . ' GROUP BY flag.idarchive', [
                $exploration->markerName(), $exploration->markerName(), $exploration->markerName(), $exploration->memoryRefusedName(),
                $exploration->idSite, $range->getDateStart()->toString(), $range->getDateEnd()->toString(),
                Rules::getDoneFlagArchiveContainsOnePlugin($segment, self::PLUGIN), ArchiveWriter::DONE_PARTIAL,
                Rules::getDoneFlagArchiveContainsAllPlugins($segment),
            ]);
        $stored = [];
        foreach ($rows as $row) {
            $stored[(int) $row['idarchive']] = ['days' => (int) round((float) $row['days']), 'since' => $row['since'] === null ? null : (string) $row['since']];
        }
        return $stored;
    }

    /** @param int[] $archives */
    private static function delete(Period $range, array $archives): void
    {
        $start = $range->getDateStart();
        (new Model())->deleteArchiveIds(ArchiveTableCreator::getNumericTable($start, true), ArchiveTableCreator::getBlobTable($start, true), $archives);
    }

    /**
     * The sum Matomo reads: of each record the one stored last.
     *
     * @param array<int, array{days: int, since: string|null}> $stored
     * @return array{days: int, since: string}|null
     */
    private static function newestSum(array $stored): ?array
    {
        $newest = null;
        ksort($stored);
        foreach ($stored as $archive) {
            if ($archive['since'] !== null && ($newest === null || $archive['since'] >= $newest['since'])) {
                $newest = $archive;
            }
        }
        return $newest;
    }

    /**
     * Whether one of the parts the range is added up from was calculated again after the stored sum (isNewer()), while the
     * parts together count as many days as the sum does. With more days the sum is short, not outdated: renew() has them
     * added, and the sum stays where that does not fit into PHP's memory. With fewer, a day has lost its record (the
     * exploration failed when the day was calculated again), and the whole sum is worth more than a new one without it.
     *
     * @param array<int, array{days: int, since: string|null}> $stored
     */
    private static function isOutdated(ArchivedExploration $exploration, Period $range, Segment $segment, array $stored): bool
    {
        $sum = self::newestSum($stored);
        if ($sum === null || $sum['days'] === 0) {
            return false;
        }
        $today = Date::factoryInTimezone('today', Site::getTimezoneFor($exploration->idSite))->toString();
        $buildsWeeks = Rules::isArchivingEnabledFor([$exploration->idSite], $segment, 'week');
        $parts = self::partsOf($range);
        $pastDays = [];
        foreach ($parts as $n => $part) {
            $pastDays[$n] = $buildsWeeks || !self::isOver($part, $today) ? self::pastDaysOf($part, $today) : [];
        }
        $archives = self::newestArchives($exploration, $segment, array_merge($parts, ...$pastDays), $sum['since']);
        $days = 0;
        $newer = false;
        foreach ($parts as $n => $part) {
            $days += $archives[self::nameOf($part)]['days'] ?? 0;
            $newer = $newer || self::isNewer($part, $pastDays[$n], $archives, $sum['since'], $today, $buildsWeeks);
        }
        return $newer && $days === $sum['days'];
    }

    /**
     * The days, weeks, months and years Matomo adds the range up from. Asked for as its archiver does it: for a range with
     * today in it the page's own period names the week, month or year that is running where the archiver takes the days.
     *
     * @return list<Period>
     */
    private static function partsOf(Period $range): array
    {
        return array_values(Factory::build('range', $range->getRangeString())->getSubperiods());
    }

    /**
     * The days of a part that are over on the website.
     *
     * @return list<Period>
     */
    private static function pastDaysOf(Period $part, string $today): array
    {
        $days = [];
        for ($day = $part->getDateStart(); $day->toString() < $today && !$day->isLater($part->getDateEnd()); $day = $day->addDay(1)) {
            $days[] = new Day($day);
        }
        return $days;
    }

    /**
     * Whether adding the range up again would bring new figures of this part: it is over and was calculated again after the
     * sum. Today changes all day long, and how old a range with today may be is up to Matomo. So of a week, month or year
     * that is running only its past days count, and only once it was calculated again after them: before, it would bring
     * the old figures, in a sum younger than the day. A request that builds weeks itself brings every part up to date.
     *
     * @param list<Period> $pastDays those of its days to look at
     * @param array<string, array{days: int, written: string}> $archives by nameOf()
     * @param string $since when the range's sum was stored
     */
    private static function isNewer(Period $part, array $pastDays, array $archives, string $since, string $today, bool $buildsWeeks): bool
    {
        $written = $archives[self::nameOf($part)]['written'] ?? '';
        if (self::isOver($part, $today) && $written > $since) {
            return true;
        }
        foreach ($pastDays as $day) {
            $dayWritten = $archives[self::nameOf($day)]['written'] ?? '';
            if ($dayWritten > $since && ($buildsWeeks || $written >= $dayWritten)) {
                return true;
            }
        }
        return false;
    }

    private static function isOver(Period $period, string $today): bool
    {
        return $period->getDateEnd()->toString() < $today;
    }

    private static function nameOf(Period $period): string
    {
        return $period->getId() . ' ' . $period->getDateStart()->toString();
    }

    /**
     * The newest archive with the exploration's record of each of these periods: the days it counts and when it was written.
     *
     * @param Period[] $periods
     * @param string $since when the range's sum was stored
     * @return array<string, array{days: int, written: string}> by nameOf()
     */
    private static function newestArchives(ArchivedExploration $exploration, Segment $segment, array $periods, string $since): array
    {
        $months = [];
        foreach ($periods as $period) {
            $start = $period->getDateStart()->toString();
            $months[substr($start, 0, 7)][self::nameOf($period)] = [(int) $period->getId(), $start, $period->getDateEnd()->toString()];
        }
        $newest = [];
        foreach ($months as $month => $ofMonth) {
            $newest += self::archivesOf($exploration, $segment, $month, array_values($ofMonth), $since);
        }
        return $newest;
    }

    /**
     * newestArchives() of periods that all start in one month: of a period's archives the record stored last, as Matomo reads
     * them. An archive still being written is left out, and a finished one is as old as its last record: an archive of all
     * plugins goes on for minutes after this plugin's records, and a range added up meanwhile has read the one before.
     *
     * @param list<array{0: int, 1: string, 2: string}> $periods Matomo's number of the period, its first and last day
     * @param string $since when the range's sum was stored
     * @return array<string, array{days: int, written: string}> by nameOf()
     */
    private static function archivesOf(ArchivedExploration $exploration, Segment $segment, string $month, array $periods, string $since): array
    {
        $table = ArchiveTableCreator::getNumericTable(Date::factory($month . '-01'), false);
        if ($table === null) {
            return [];
        }
        // each period by its own dates: a span of dates would read every record of the website's archives in it
        $rows = Db::fetchAll('SELECT flag.period, flag.date1, own.value AS days,'
            . ' CASE WHEN own.ts_archived > ? AND own.ts_archived <= ?'
            . ' THEN (SELECT MAX(record.ts_archived) FROM `' . $table . '` record WHERE record.idarchive = flag.idarchive)'
            . ' ELSE own.ts_archived END AS written'
            . ' FROM `' . $table . '` flag INNER JOIN `' . $table . '` own ON own.idarchive = flag.idarchive AND own.name = ?'
            . ' WHERE flag.idsite = ? AND flag.name IN (?, ?) AND flag.value IN (' . implode(', ', self::FINISHED) . ')'
            . ' AND (' . implode(' OR ', array_fill(0, count($periods), '(flag.period = ? AND flag.date1 = ? AND flag.date2 = ?)')) . ')'
            . ' ORDER BY own.ts_archived, flag.idarchive', [
                Date::factory($since)->subDay(1)->getDatetime(), $since, $exploration->markerName(), $exploration->idSite,
                Rules::getDoneFlagArchiveContainsAllPlugins($segment), Rules::getDoneFlagArchiveContainsOnePlugin($segment, self::PLUGIN),
                ...array_merge(...$periods),
            ]);
        $newest = [];
        foreach ($rows as $row) {
            $newest[$row['period'] . ' ' . $row['date1']] = ['days' => (int) round((float) $row['days']), 'written' => (string) $row['written']];
        }
        return $newest;
    }
}
