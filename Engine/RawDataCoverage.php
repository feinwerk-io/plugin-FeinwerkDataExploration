<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Archive;
use Piwik\Common;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Db;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Plugins\FeinwerkDataExploration\Query\StatementTimeLimit;
use Piwik\Site;

/**
 * Checks whether the raw data of a period is complete, day by day, so an exploration can warn when its figures lack
 * days: raw data deleted by "Delete old raw data" or by hand, or reports imported without raw data.
 *
 * Rules for each day from the period's first day up to yesterday of the website (today and later are never checked):
 * - Matomo's day archive counts visits, but no raw visit is left in the day: missing.
 * - The day holds the website's first raw visit, and it has fewer raw visits than Matomo counted: incomplete (the
 *   deletion cut it).
 * - Matomo counts no visits (it writes no day archive without visits): a quiet day, never flagged.
 * - Days before the website's first data (the earlier of its first raw visit and its first day with visits in Matomo's
 *   archives) are neither missing nor incomplete; the result names that first day.
 *
 * Cost: bounded by the days, not by the traffic. One read of Matomo's day archives (never starts archiving), one
 * statement with one index lookup per day that has visits (LIMIT 1 on log_visit's index of a website's visits by time),
 * the website's first raw visit (one index lookup), the first archived day (cached a day), and, only when the period
 * contains the day the raw data starts, that one day's count. Each statement stops after 5 seconds.
 */
final class RawDataCoverage
{
    /** the longest period checked, in days (a year and a leap day) */
    public const MAX_DAYS = 366;

    /** the days one statement looks at, and the most days of a longer period (check(..., $long)) */
    private const DAYS_PER_STATEMENT = 366;
    private const MAX_LONG_DAYS = 3660;

    /** seconds each statement may take */
    private const TIME_LIMIT = 5;

    /** seconds a result is kept when the period ended before yesterday, and otherwise */
    private const TTL_PAST = 3600;
    private const TTL_RECENT = 300;

    /** seconds the website's first archived day is kept */
    private const TTL_FIRST_ARCHIVED = 86400;

    private Remember $remember;

    /** the database of the running check, chosen on its first statement (null between checks) */
    private ?object $db = null;

    public function __construct(?Remember $remember = null)
    {
        $this->remember = $remember ?? new Remember();
    }

    /**
     * @param string $period day, week, month, year or range (one period, never several)
     * @param string $date the period's date as Matomo takes it (e.g. 2026-03-01, or 2026-03-01,2026-03-31 for a range)
     * @param string|null $today Y-m-d in the website's time zone; null: the website's today
     * @param bool $long whether the period may have more than 366 days: up to ten years since the website's first data
     * @throws ExplorationException 400 for several periods or too many days, 503 when a statement hits its time
     *         limit
     */
    public function check(int $idSite, string $period, string $date, ?string $today = null, bool $long = false): RawDataCoverageResult
    {
        $this->db = null;
        PeriodGuard::checkRequest($period, $date);
        $timezone = Site::getTimezoneFor($idSite);
        $built = PeriodFactory::makePeriodFromQueryParams($timezone, $period, $date);
        $start = $built->getDateStart();
        $end = $built->getDateEnd();
        if (!$long && PeriodGuard::days($start, $end) > self::MAX_DAYS) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorCoverageTooLong', [self::MAX_DAYS]);
        }
        $first = $start->toString();
        $last = $end->toString();
        $today ??= Date::factoryInTimezone('today', $timezone)->toString();
        $yesterday = self::addDays($today, -1);
        $key = 'fwde_rawcov_' . $idSite . '_' . $first . '_' . $last . '_' . $today;
        $data = $this->remember->get(
            $key,
            $last < $yesterday ? self::TTL_PAST : self::TTL_RECENT,
            fn (): array => $this->compute($idSite, $timezone, $first, $last, min($last, $yesterday))->toArray()
        );
        return RawDataCoverageResult::fromArray($data);
    }

    /**
     * The probe: one row with a column d<n> per day, 1 when the day has at least one raw visit. Each column is an
     * EXISTS with LIMIT 1 on log_visit's index (idsite, visit_last_action_time), so a busy day costs as little as a
     * quiet one.
     *
     * @param list<string> $days Y-m-d, days of the website
     * @param string $timezone the website's time zone
     * @return array{0: string, 1: list<string>} SQL and bind values (start and end of each day in UTC)
     */
    public static function probeSql(int $idSite, array $days, string $timezone): array
    {
        $table = Common::prefixTable('log_visit');
        $columns = [];
        $bind = [];
        foreach (array_values($days) as $n => $day) {
            [$from, $to] = self::bounds($day, $timezone);
            $columns[] = 'EXISTS (SELECT 1 FROM ' . $table . ' WHERE idsite = ' . $idSite
                . ' AND visit_last_action_time >= ? AND visit_last_action_time < ? LIMIT 1) AS d' . $n;
            array_push($bind, $from, $to);
        }
        return ['SELECT ' . implode(', ', $columns), $bind];
    }

    private function compute(int $idSite, string $timezone, string $first, string $last, string $lastChecked): RawDataCoverageResult
    {
        if ($lastChecked < $first) {
            return new RawDataCoverageResult($first, $last, 0, 0, [], [], null, 0);
        }
        $days = [];
        for ($day = $first; $day <= $lastChecked; $day = self::addDays($day, 1)) {
            $days[] = $day;
        }

        $firstRaw = $this->firstRawDay($idSite, $timezone);
        $firstArchived = $this->firstArchivedDay($idSite);
        $known = array_filter([$firstRaw, $firstArchived]);
        $dataFrom = $known === [] ? null : min($known);

        $archived = [];
        if (count($days) <= self::MAX_DAYS) {
            $archived = self::archivedVisits($idSite, $first, $lastChecked);
        } elseif ($dataFrom !== null && $dataFrom <= $lastChecked) {
            $from = max($first, $dataFrom);
            if ($from < self::addDays($lastChecked, 1 - self::MAX_LONG_DAYS)) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorCoverageTooLong', [self::MAX_LONG_DAYS]);
            }
            $archived = self::archivedVisits($idSite, $from, $lastChecked);
        }
        $missing = $this->missingDays($idSite, $timezone, array_keys($archived));

        $incomplete = [];
        if ($firstRaw !== null && $firstRaw >= $first && $firstRaw <= $lastChecked && ($archived[$firstRaw] ?? 0) > 0
            && $this->rawVisits($idSite, $timezone, $firstRaw) < $archived[$firstRaw]
        ) {
            $incomplete[] = $firstRaw;
        }

        // three kinds of day: bad (missing, incomplete, before the data), complete (Matomo counted visits and the raw
        // data has them) and quiet (no visits in Matomo's archive: no visits, or not archived yet); a quiet day
        // neither ends the gap at the start nor counts as a gap
        $anyBad = false;
        $firstComplete = null;
        $badAfterComplete = false;
        foreach ($days as $n => $day) {
            if (isset($missing[$day]) || in_array($day, $incomplete, true) || ($dataFrom !== null && $day < $dataFrom)) {
                $anyBad = true;
                if ($firstComplete !== null) {
                    $badAfterComplete = true;
                    break;
                }
            } elseif (isset($archived[$day])) {
                $firstComplete ??= $n;
            }
        }
        if (!$anyBad) {
            $leadingGapDays = 0;
        } elseif ($badAfterComplete) {
            $leadingGapDays = null;
        } else {
            $leadingGapDays = $firstComplete ?? count($days);
        }

        // no complete or incomplete day: one look at the whole window tells whether a quiet day holds raw visits
        $noRawData = $missing !== [] && $firstComplete === null && $incomplete === []
            && !$this->anyRawVisit($idSite, $timezone, $first, $last);

        return new RawDataCoverageResult(
            $first,
            $last,
            count($days),
            count($missing),
            self::ranges(array_keys($missing), $archived),
            $incomplete,
            $dataFrom !== null && $dataFrom > $first ? $dataFrom : null,
            $leadingGapDays,
            $noRawData
        );
    }

    /**
     * Matomo's visits per day from its day archives, only days with visits; never starts archiving.
     *
     * @return array<string, int> Y-m-d => visits
     */
    private static function archivedVisits(int $idSite, string $first, string $last): array
    {
        $archive = Archive::build($idSite, 'day', $first . ',' . $last);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $visits = $archive->getDataTableFromNumeric('nb_visits');
        $tables = $visits instanceof DataTable\Map ? $visits->getDataTables() : [$first => $visits];
        $days = [];
        foreach ($tables as $day => $table) {
            $row = $table instanceof DataTable ? $table->getFirstRow() : false;
            $count = $row !== false ? (int) round((float) $row->getColumn('nb_visits')) : 0;
            if ($count > 0 && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $day) === 1) {
                $days[(string) $day] = $count;
            }
        }
        ksort($days);
        return $days;
    }

    /**
     * The days among $days without a single raw visit.
     *
     * @param list<string> $days
     * @return array<string, true>
     */
    private function missingDays(int $idSite, string $timezone, array $days): array
    {
        $missing = [];
        foreach (array_chunk($days, self::DAYS_PER_STATEMENT) as $some) {
            [$sql, $bind] = self::probeSql($idSite, $some, $timezone);
            $row = $this->fetch(static fn ($db, string $limited) => $db->fetchRow($limited, $bind), $sql);
            foreach ($some as $n => $day) {
                if ((int) ($row['d' . $n] ?? 0) === 0) {
                    $missing[$day] = true;
                }
            }
        }
        return $missing;
    }

    /** The website's day its raw data begins on, null without raw data; kept for five minutes. */
    public function rawDataFrom(int $idSite): ?string
    {
        $this->db = null;
        $timezone = Site::getTimezoneFor($idSite);
        // hashed: Matomo's cache takes neither the "/" of Europe/Berlin nor the "+" of UTC+2
        $day = (string) $this->remember->get('fwde_rawfrom_' . $idSite . '_' . md5($timezone), self::TTL_RECENT,
            fn (): string => (string) $this->firstRawDay($idSite, $timezone));
        return $day === '' ? null : $day;
    }

    /**
     * The website's day of the first figure in its raw data, null without raw data; kept for five minutes. A visit counts on
     * the day of its last action, a page view on its own, so a visit over midnight has figures on the day before its own.
     */
    public function figuresFrom(int $idSite): ?string
    {
        $this->db = null;
        $timezone = Site::getTimezoneFor($idSite);
        $day = (string) $this->remember->get('fwde_figuresfrom_' . $idSite . '_' . md5($timezone), self::TTL_RECENT, function () use ($idSite, $timezone): string {
            $row = $this->fetch(static fn ($db, string $limited) => $db->fetchRow($limited), self::firstFiguresSql($idSite));
            $times = array_filter(is_array($row) ? $row : [], static fn ($time): bool => is_string($time) && $time !== '');
            return $times === [] ? '' : Date::factory(min($times), $timezone)->toString();
        });
        return $day === '' ? null : $day;
    }

    /**
     * The website's first day with data: of the first figure in its raw data, or the first day Matomo's archives count
     * visits for where the raw data of its beginning is deleted. Null without any.
     */
    public function dataFrom(int $idSite): ?string
    {
        $this->db = null;
        $days = array_filter([$this->figuresFrom($idSite), $this->firstArchivedDay($idSite)]);
        return $days === [] ? null : min($days);
    }

    /** The first visit and the first action (UTC): each one the first entry of an index that begins with the website. */
    public static function firstFiguresSql(int $idSite): string
    {
        $columns = [];
        foreach (['log_visit' => 'visit_last_action_time', 'log_link_visit_action' => 'server_time'] as $table => $time) {
            $columns[] = '(SELECT MIN(' . $time . ') FROM ' . Common::prefixTable($table) . ' WHERE idsite = ' . $idSite . ') AS first_' . $table;
        }
        return 'SELECT ' . implode(', ', $columns);
    }

    /** The website's day of its first raw visit, null without raw visits. */
    private function firstRawDay(int $idSite, string $timezone): ?string
    {
        $sql = 'SELECT MIN(visit_last_action_time) FROM ' . Common::prefixTable('log_visit') . ' WHERE idsite = ?';
        $min = $this->fetch(static fn ($db, string $limited) => $db->fetchOne($limited, [$idSite]), $sql);
        if (!is_string($min) || $min === '') {
            return null;
        }
        // the stored time is UTC; factory() with a time zone gives the website's local time
        return Date::factory($min, $timezone)->toString();
    }

    /**
     * The first day Matomo's day archives count visits for, over every archive table, kept a day ('' for none).
     */
    private function firstArchivedDay(int $idSite): ?string
    {
        $day = $this->remember->get('fwde_rawcov_from_' . $idSite, self::TTL_FIRST_ARCHIVED, function () use ($idSite): string {
            $tables = ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE);
            if ($tables === []) {
                return '';
            }
            $row = $this->fetch(static fn ($db, string $limited) => $db->fetchRow($limited), self::firstArchivedDaySql($idSite, $tables));
            return self::firstArchivedDayFrom(is_array($row) ? $row : []);
        });
        return is_string($day) && $day !== '' ? $day : null;
    }

    /**
     * The first archived day's statement: one column per archive table, each reading Matomo's archive index (idsite,
     * date1, ...) in date order and stopping at the first day archive with visits, so the cost does not grow with the
     * website's archives.
     *
     * @param list<string> $tables Matomo's numeric archive tables
     */
    public static function firstArchivedDaySql(int $idSite, array $tables): string
    {
        $columns = [];
        foreach (array_values($tables) as $n => $table) {
            $columns[] = '(SELECT date1 FROM ' . $table . ' WHERE idsite = ' . $idSite
                . " AND period = 1 AND name = 'nb_visits' AND value > 0 ORDER BY date1 LIMIT 1) AS d" . $n;
        }
        return 'SELECT ' . implode(', ', $columns);
    }

    /**
     * The earliest day in firstArchivedDaySql()'s row, '' when no table has one.
     *
     * @param array<string, mixed> $row
     */
    public static function firstArchivedDayFrom(array $row): string
    {
        $days = [];
        foreach ($row as $value) {
            if (is_string($value) && $value !== '') {
                $days[] = substr($value, 0, 10);
            }
        }
        return $days === [] ? '' : min($days);
    }

    /** Whether any day from $first to $last of the website has a raw visit (one EXISTS on the index). */
    private function anyRawVisit(int $idSite, string $timezone, string $first, string $last): bool
    {
        $from = self::bounds($first, $timezone)[0];
        $to = self::bounds($last, $timezone)[1];
        $sql = 'SELECT EXISTS (SELECT 1 FROM ' . Common::prefixTable('log_visit')
            . ' WHERE idsite = ? AND visit_last_action_time >= ? AND visit_last_action_time < ? LIMIT 1)';
        return (int) $this->fetch(static fn ($db, string $limited) => $db->fetchOne($limited, [$idSite, $from, $to]), $sql) === 1;
    }

    /** The raw visits of one day of the website. */
    private function rawVisits(int $idSite, string $timezone, string $day): int
    {
        [$from, $to] = self::bounds($day, $timezone);
        $sql = 'SELECT COUNT(*) FROM ' . Common::prefixTable('log_visit')
            . ' WHERE idsite = ? AND visit_last_action_time >= ? AND visit_last_action_time < ?';
        return (int) $this->fetch(static fn ($db, string $limited) => $db->fetchOne($limited, [$idSite, $from, $to]), $sql);
    }

    /**
     * Runs a SELECT with the time limit on the database explorations read raw data from (the read replica only while
     * the plugin's setting allows it).
     *
     * @param callable(object, string): mixed $run
     * @throws ExplorationException 503 when the statement hits its time limit
     */
    private function fetch(callable $run, string $sql)
    {
        $db = $this->db ??= ((new LimitsProvider())->get()->useReader ? Db::getReader() : Db::get());
        $limited = StatementTimeLimit::apply(StatementTimeLimit::tag($sql), self::TIME_LIMIT, (string) $db->getServerVersion());
        try {
            return $run($db, $limited);
        } catch (\Exception $e) {
            if (StatementTimeLimit::isTimeoutError($e, $db)) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorCoverageUnavailable', [], 503);
            }
            throw $e;
        }
    }

    /**
     * The start of a day of the website and the start of the next one, in UTC, as Matomo's periods compute them (a
     * day of the time change has 23 or 25 hours).
     *
     * @return array{0: string, 1: string}
     */
    private static function bounds(string $day, string $timezone): array
    {
        return [
            Date::factory($day . ' 00:00:00')->setTimezone($timezone)->getDatetime(),
            Date::factory($day . ' 00:00:00')->addDay(1)->setTimezone($timezone)->getDatetime(),
        ];
    }

    /**
     * Runs of missing days; days without visits in Matomo's archive between two missing days join the run, so a
     * deleted year of a website with quiet weekends is one run, not fifty.
     *
     * @param list<string> $days Y-m-d, ascending
     * @param array<string, int> $archived Y-m-d => visits Matomo counted, only days with visits
     * @return list<array{0: string, 1: string}>
     */
    private static function ranges(array $days, array $archived): array
    {
        $ranges = [];
        foreach ($days as $day) {
            $n = count($ranges);
            if ($n > 0 && self::onlyQuietBetween($ranges[$n - 1][1], $day, $archived)) {
                $ranges[$n - 1][1] = $day;
            } else {
                $ranges[] = [$day, $day];
            }
        }
        return $ranges;
    }

    /** No day after $from and before $to has visits in Matomo's archive. */
    private static function onlyQuietBetween(string $from, string $to, array $archived): bool
    {
        for ($day = self::addDays($from, 1); $day < $to; $day = self::addDays($day, 1)) {
            if (isset($archived[$day])) {
                return false;
            }
        }
        return true;
    }

    private static function addDays(string $day, int $days): string
    {
        return gmdate('Y-m-d', strtotime($day . ' 00:00:00 UTC') + $days * 86400);
    }
}
