<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive\ArchiveInvalidator;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Date;
use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataRetention;
use Piwik\Segment;
use Piwik\Site;

/**
 * The history of archived explorations, filled in the background. The
 * hourly task reconciles: an exploration whose version is new (saved, copied, its data changed, or every one once
 * after the update) gets a queue entry; the run then marks, for at most `archive_history_batch` entries, the days of
 * the exploration's own website from the latest of today minus `archive_history_months` months, the website's creation
 * and the raw data's start, to yesterday as invalid for the exploration's record only, and core:archive does the work.
 * Failed days are invalidated again (RetryList). Never in a web request, never for another website or record. Segments
 * only as ArchiveSettings::wantsSegmentHistory allows; chosen for an exploration whose history is there already, they
 * get an entry of their own, which leaves the history without a segment alone.
 */
final class HistoryQueue
{
    private const VERSION = 'fw_dataexploration.archive_version.';
    private const QUEUE = 'fw_dataexploration.archive_history.';
    /** the first day of an exploration's queued history (the manage list names it) */
    private const FROM = 'fw_dataexploration.archive_from.';
    /** per exploration, whether its segments are archived: '1' or '0' */
    private const SEGMENTS = 'fw_dataexploration.archive_segments.';
    /** the websites that had archived explorations: the weekly cleanup scans only these */
    private const SITES = 'fw_dataexploration.archive_sites';

    /** @var callable(int): ?string */
    private $rawDataStart;

    /** @var callable(int): string */
    private $todayOf;

    /**
     * @param callable(int): ?string|null $rawDataStart the first day with complete raw data (null: no bound)
     * @param callable(int): string|null $todayOf a website's today (default: in its timezone, websiteToday)
     */
    public function __construct(?callable $rawDataStart = null, private readonly ?RetryList $retries = null, ?callable $todayOf = null)
    {
        $this->rawDataStart = $rawDataStart ?? [RawDataRetention::class, 'earliestCompleteDay'];
        $this->todayOf = $todayOf ?? [self::class, 'websiteToday'];
    }

    /**
     * A website's today in its own timezone (patch 6.3.1 / 5.7.1): Date::factory('today', $timezone) is UTC's midnight
     * moved into the timezone, yesterday on a website west of UTC.
     */
    public static function websiteToday(int $idSite): string
    {
        return Date::factoryInTimezone('today', Site::getTimezoneFor($idSite))->toString();
    }

    /** @param list<ArchivedExploration> $all every archived exploration (ArchivedExplorations::forAllSites) */
    public function reconcile(array $all, ?ArchiveSettings $settings = null): void
    {
        $settings ??= ArchiveSettings::fromConfig();
        $withSegments = [];
        foreach (Option::getLike(self::SEGMENTS . '%') as $name => $value) {
            $withSegments[(int) substr((string) $name, strlen(self::SEGMENTS))] = (string) $value;
        }
        $known = [];
        foreach (Option::getLike(self::VERSION . '%') as $name => $version) {
            $known[(int) substr((string) $name, strlen(self::VERSION))] = (string) $version;
        }
        $current = [];
        $sites = self::archivedSites();
        $knownSites = $sites;
        foreach ($all as $exploration) {
            $current[$exploration->idSaved] = true;
            $sites[] = $exploration->idSite;
            $segments = $settings->wantsSegmentHistory($exploration->archiveSegments);
            $before = $withSegments[$exploration->idSaved] ?? null;
            if ($before !== ($segments ? '1' : '0')) {
                Option::set(self::SEGMENTS . $exploration->idSaved, $segments ? '1' : '0');
            }
            // chosen since, or switched on (again) by its users or for the instance: the days since are to come.
            // Nothing known about it is the first run after the plugin's update: one that the instance archives for
            // segments anyway has its history.
            $fillSegments = $segments && $before !== '1' && ($before === '0' || $exploration->archiveSegments);
            if (($known[$exploration->idSaved] ?? null) === $exploration->version) {
                if ($fillSegments && Option::get(self::QUEUE . $exploration->idSaved) === false) {
                    Option::set(self::QUEUE . $exploration->idSaved, (string) json_encode([
                        'site' => $exploration->idSite, 'version' => $exploration->version, 'queued' => microtime(true), 'segments' => true,
                    ]));
                }
                continue;
            }
            Option::set(self::QUEUE . $exploration->idSaved, (string) json_encode([
                'site' => $exploration->idSite, 'version' => $exploration->version, 'queued' => microtime(true),
            ]));
            Option::set(self::VERSION . $exploration->idSaved, $exploration->version);
            // a new version's history starts with its run
            Option::delete(self::FROM . $exploration->idSaved);
        }
        $sites = array_values(array_unique($sites));
        sort($sites);
        if ($sites !== $knownSites) {
            Option::set(self::SITES, (string) json_encode($sites));
        }
        foreach (array_keys($known) as $idSaved) {
            if (!isset($current[$idSaved])) {
                Option::delete(self::VERSION . $idSaved);
                Option::delete(self::QUEUE . $idSaved);
                Option::delete(self::FROM . $idSaved);
                Option::delete(self::SEGMENTS . $idSaved);
                $this->retries()->forget($idSaved);
            }
        }
    }

    /**
     * Queues the history of the oldest entries and the due retries.
     *
     * @param list<ArchivedExploration> $all every archived exploration
     * @param string|null $today the day the history ends before (null: each website's today, websiteToday)
     * @return int the number of explorations whose history was queued
     */
    public function run(array $all, ArchiveSettings $settings, ?string $today = null): int
    {
        $byId = [];
        foreach ($all as $exploration) {
            $byId[$exploration->idSaved] = $exploration;
        }
        $entries = [];
        $onlySegments = [];
        foreach (Option::getLike(self::QUEUE . '%') as $name => $value) {
            $entry = json_decode((string) $value, true);
            $id = (int) substr((string) $name, strlen(self::QUEUE));
            $entries[$id] = is_array($entry) ? (float) ($entry['queued'] ?? 0) : 0.0;
            $onlySegments[$id] = self::isForSegmentsOnly($value);
        }
        asort($entries);
        $handled = 0;
        foreach (array_keys($entries) as $idSaved) {
            if ($handled >= $settings->historyBatch) {
                break;
            }
            Option::delete(self::QUEUE . $idSaved);
            $exploration = $byId[$idSaved] ?? null;
            if ($exploration === null || $settings->historyMonths <= 0) {
                continue;
            }
            // the history up to the website's yesterday (patch 6.3.1: UTC's yesterday left out a day east of UTC)
            $days = $this->days($exploration->idSite, $settings->historyMonths, $today ?? ($this->todayOf)($exploration->idSite));
            $this->invalidate($exploration, $days, $settings, $onlySegments[$idSaved]);
            if ($days !== [] && !$onlySegments[$idSaved]) {
                Option::set(self::FROM . $idSaved, $days[0]);
            }
            $handled++;
        }
        foreach ($this->retries()->due() as $idSaved => $days) {
            $exploration = $byId[$idSaved] ?? null;
            if ($exploration === null) {
                $this->retries()->forget($idSaved);
                continue;
            }
            $this->invalidate($exploration, $days, $settings);
            $this->retries()->tried($idSaved, $days);
        }
        return $handled;
    }

    /** @return list<int> the websites that had archived explorations, in order */
    public static function archivedSites(): array
    {
        $sites = json_decode((string) Option::get(self::SITES), true);
        if (!is_array($sites)) {
            return [];
        }
        $sites = array_values(array_unique(array_map('intval', $sites)));
        sort($sites);
        return $sites;
    }

    /** @param list<int> $idSites websites the cleanup found clean and without explorations */
    public static function forgetSites(array $idSites): void
    {
        $left = array_values(array_diff(self::archivedSites(), array_map('intval', $idSites)));
        if ($left === []) {
            Option::delete(self::SITES);
            return;
        }
        Option::set(self::SITES, (string) json_encode($left));
    }

    /** every option of the archive (versions, queue, retry list): the plugin's uninstall */
    public static function deleteOptions(): void
    {
        Option::deleteLike('fw_dataexploration.archive%');
    }

    /** whether its history without a segment waits for the hourly run */
    public function isPending(int $idSaved): bool
    {
        $entry = Option::get(self::QUEUE . $idSaved);
        return $entry !== false && !self::isForSegmentsOnly($entry);
    }

    private static function isForSegmentsOnly(mixed $entry): bool
    {
        $entry = json_decode((string) $entry, true);
        return is_array($entry) && !empty($entry['segments']);
    }

    /**
     * Whether the exploration's history (for a segment, or without one) is still to come: queued for the hourly run, or
     * its days marked for Matomo's archiving, which has not built them yet (Matomo deletes an invalidation once it has
     * archived its period). One lookup among the website's open invalidations (index idsite, date1, period).
     */
    public function isBuilding(ArchivedExploration $exploration, string $segment = ''): bool
    {
        if ($segment === '' ? $this->isPending($exploration->idSaved) : Option::get(self::QUEUE . $exploration->idSaved) !== false) {
            return true;
        }
        $sql = 'SELECT 1 FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE idsite = ? AND report = ? AND name = ? LIMIT 1';
        return Db::fetchOne($sql, [$exploration->idSite, $exploration->recordName(), self::doneFlag($exploration->idSite, $segment)]) !== false;
    }

    /** the name of the plugin's archives for a segment (or none) among Matomo's invalidations */
    private static function doneFlag(int $idSite, string $segment): string
    {
        return Rules::getDoneFlagArchiveContainsOnePlugin(new Segment($segment, [$idSite]), 'FeinwerkDataExploration');
    }

    /**
     * Whether the hourly run has seen the exploration in its current version (and so queued its history); not yet
     * right after saving or a change, the case the manage list counts as being prepared (states()).
     */
    public function isSeen(ArchivedExploration $exploration): bool
    {
        return Option::get(self::VERSION . $exploration->idSaved) === $exploration->version;
    }

    /**
     * The history of each of the website's archived explorations, for the manage list: whether it is still to come (as
     * isBuilding, and before the hourly run has seen the exploration in its current version: the records of that
     * version hold no day yet) and the first day of its queued history (null before its first run, or when it queued
     * no days). One lookup of the known versions, one of the queue, one of the first days and one among the website's
     * open invalidations for all of them.
     *
     * @param list<ArchivedExploration> $explorations the website's archived explorations
     * @return array<int, array{building: bool, from: ?string}> by saved exploration id
     */
    public function states(int $idSite, array $explorations): array
    {
        if ($explorations === []) {
            return [];
        }
        $known = [];
        foreach (Option::getLike(self::VERSION . '%') as $name => $version) {
            $known[(int) substr((string) $name, strlen(self::VERSION))] = (string) $version;
        }
        $queued = [];
        foreach (Option::getLike(self::QUEUE . '%') as $name => $entry) {
            if (!self::isForSegmentsOnly($entry)) {
                $queued[(int) substr((string) $name, strlen(self::QUEUE))] = true;
            }
        }
        $from = [];
        foreach (Option::getLike(self::FROM . '%') as $name => $day) {
            $from[(int) substr((string) $name, strlen(self::FROM))] = (string) $day;
        }
        $open = [];
        $sql = 'SELECT DISTINCT report FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE idsite = ? AND name = ? AND report LIKE ?';
        foreach (Db::fetchAll($sql, [$idSite, self::doneFlag($idSite, ''), 'FeinwerkDataExploration\\_saved%']) as $row) {
            $open[(string) $row['report']] = true;
        }
        $states = [];
        foreach ($explorations as $exploration) {
            if (($known[$exploration->idSaved] ?? null) !== $exploration->version) {
                // not seen by the hourly run in this version: its history is to come, an older first day is not its own
                $states[$exploration->idSaved] = ['building' => true, 'from' => null];
                continue;
            }
            $states[$exploration->idSaved] = [
                'building' => isset($queued[$exploration->idSaved]) || isset($open[$exploration->recordName()]),
                'from' => $from[$exploration->idSaved] ?? null,
            ];
        }
        return $states;
    }

    /**
     * The first day a rebuilt history of the website reaches when earlier days of it cannot come back (the save panel
     * warns before a change starts the history again): today minus `archive_history_months` months or the raw data's
     * start, whichever is later; today when no history is rebuilt; null when the history reaches the website's creation.
     */
    public function lostBefore(int $idSite, int $months, string $today): ?string
    {
        $start = $this->bound($idSite, max(0, $months), $today);
        return $start->isLater($this->created($idSite)) ? $start->toString() : null;
    }

    /** @return list<string> the history days of a website, oldest first */
    private function days(int $idSite, int $months, string $today): array
    {
        $end = Date::factory($today)->subDay(1);
        $start = $this->bound($idSite, $months, $today);
        if ($this->created($idSite)->isLater($start)) {
            $start = $this->created($idSite);
        }
        $days = [];
        for ($day = $start; !$day->isLater($end); $day = $day->addDay(1)) {
            $days[] = $day->toString();
        }
        return $days;
    }

    /** today minus the months or the raw data's start, whichever is later */
    private function bound(int $idSite, int $months, string $today): Date
    {
        $start = Date::factory(self::monthsBefore($today, $months));
        $raw = ($this->rawDataStart)($idSite);
        if (is_string($raw) && $raw !== '' && Date::factory($raw)->isLater($start)) {
            $start = Date::factory($raw);
        }
        return $start;
    }

    /** the website's creation day as Matomo keeps it (a day early, for timezones) */
    private function created(int $idSite): Date
    {
        return Date::factory(substr((string) Site::getCreationDateFor($idSite), 0, 10));
    }

    /** the same day $months months earlier, the last day of a shorter month (Matomo's subMonth goes to the 1st) */
    public static function monthsBefore(string $day, int $months): string
    {
        [$year, $month, $date] = array_map('intval', explode('-', $day));
        $index = $year * 12 + ($month - 1) - $months;
        $year = intdiv($index, 12);
        $month = $index % 12 + 1;
        $date = min($date, (int) date('t', gmmktime(0, 0, 0, $month, 1, $year)));
        return sprintf('%04d-%02d-%02d', $year, $month, $date);
    }

    /**
     * @param list<string> $days
     * @param bool $onlySegments leaves the days without a segment alone
     */
    private function invalidate(ArchivedExploration $exploration, array $days, ArchiveSettings $settings, bool $onlySegments = false): void
    {
        if ($days === []) {
            return;
        }
        $dates = array_map(static fn (string $day): Date => Date::factory($day), $days);
        $name = 'FeinwerkDataExploration.' . $exploration->recordName();
        $invalidator = StaticContainer::get(ArchiveInvalidator::class);
        if (!$onlySegments) {
            $invalidator->markArchivesAsInvalidated([$exploration->idSite], $dates, 'day', null, false, false, $name);
        }
        if ($settings->wantsSegmentHistory($exploration->archiveSegments)) {
            foreach (Rules::getSegmentsToProcess([$exploration->idSite]) as $definition) {
                $invalidator->markArchivesAsInvalidated([$exploration->idSite], $dates, 'day', new Segment($definition, [$exploration->idSite]), false, false, $name);
            }
        }
    }

    private function retries(): RetryList
    {
        return $this->retries ?? new RetryList();
    }
}
