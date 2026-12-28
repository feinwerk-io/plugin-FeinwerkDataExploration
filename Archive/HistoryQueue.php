<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\Date;
use Piwik\Db;
use Piwik\Option;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataRetention;
use Piwik\Plugins\FeinwerkDataExploration\Engine\WholeVisits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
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
    /**
     * per exploration, whether its segments are archived: '0', or '1' and, after a space, the version of its records for
     * segments on actions where that is another one (ArchivedExploration::under)
     */
    private const SEGMENTS = 'fw_dataexploration.archive_segments.';
    /** the segments of a queue entry that leaves the days without one alone */
    private const EVERY_SEGMENT = 'all';
    private const SEGMENTS_ON_ACTIONS = 'actions';
    /** the websites that had archived explorations: the weekly cleanup scans only these */
    private const SITES = 'fw_dataexploration.archive_sites';
    /**
     * per exploration, the first day its records may lack: archiving was switched off, or the exploration left the list
     * (over the per-website cap) while still saved. Back, its version unchanged, only the days since are built again.
     */
    private const GAP = 'fw_dataexploration.archive_gap.';
    /** days before the day archiving stopped that are built again too: a website's day east or west of UTC */
    private const GAP_MARGIN_DAYS = 2;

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

    /**
     * @param list<ArchivedExploration> $all every archived exploration (ArchivedExplorations::forAllSites)
     * @param string|null $today the day of this run (null: UTC's today); a gap starts two days before it
     */
    public function reconcile(array $all, ?ArchiveSettings $settings = null, ?string $today = null): void
    {
        $settings ??= ArchiveSettings::fromConfig();
        $gapFrom = Date::factory($today ?? 'today')->subDay(self::GAP_MARGIN_DAYS)->toString();
        $gaps = self::gaps();
        if (!$settings->reports) {
            $this->pauseSince($gapFrom, $gaps);
            return;
        }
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
            $wanted = $segments ? self::segmentsState($exploration) : '0';
            // chosen since, or switched on (again) by its users or for the instance: the days since are to come.
            // Nothing known about it is the first run after the plugin's update: one that the instance archives for
            // segments anyway has its history.
            $fillSegments = $segments && ($before === '0' || ($before === null && $exploration->archiveSegments))
                ? self::EVERY_SEGMENT : null;
            if ($segments && $fillSegments === null && ($before ?? '1') !== $wanted) {
                // what a segment on actions counts has changed: its days are to come in the records of that way
                $fillSegments = self::SEGMENTS_ON_ACTIONS;
            }
            $gap = $gaps[$exploration->idSaved] ?? null;
            $isKnown = ($known[$exploration->idSaved] ?? null) === $exploration->version;
            if (!$isKnown) {
                self::queue($exploration);
                Option::set(self::VERSION . $exploration->idSaved, $exploration->version);
                // a new version's history starts with its run
                Option::delete(self::FROM . $exploration->idSaved);
            } elseif ($gap !== null || $fillSegments !== null) {
                // the same version is back: its records cover every day before the gap, but not those of segments
                // chosen or counted differently since
                self::queue($exploration, $gap, $fillSegments);
            }
            // remembered only once the entry is there
            if ($gap !== null) {
                Option::delete(self::GAP . $exploration->idSaved);
            }
            if ($before !== $wanted) {
                Option::set(self::SEGMENTS . $exploration->idSaved, $wanted);
            }
        }
        $sites = array_values(array_unique($sites));
        sort($sites);
        if ($sites !== $knownSites) {
            Option::set(self::SITES, (string) json_encode($sites));
        }
        $left = array_values(array_filter(array_keys($known), static fn (int $idSaved): bool => !isset($current[$idSaved])));
        $saved = $left === [] ? [] : self::savedIds();
        $newlyLeft = [];
        foreach ($left as $idSaved) {
            if (isset($saved[$idSaved]) && !isset($gaps[$idSaved])) {
                $newlyLeft[$idSaved] = $known[$idSaved];
            }
        }
        // the history not built yet is lost while the exploration is out of the list: all of it comes back
        $unfinished = $this->unfinished($newlyLeft);
        foreach ($left as $idSaved) {
            if (isset($unfinished[$idSaved])) {
                unset($saved[$idSaved]);
            }
            Option::delete(self::QUEUE . $idSaved);
            $this->retries()->forget($idSaved);
            if (isset($saved[$idSaved])) {
                // still saved, out of the list for a while: its version and history stay, the days from now on are missing
                if (!isset($gaps[$idSaved])) {
                    Option::set(self::GAP . $idSaved, $gapFrom);
                }
                continue;
            }
            Option::delete(self::VERSION . $idSaved);
            Option::delete(self::FROM . $idSaved);
            Option::delete(self::SEGMENTS . $idSaved);
            Option::delete(self::GAP . $idSaved);
        }
    }

    /**
     * Queues an exploration's history: all of it, or the days since one of them and/or the whole history of some
     * segments. An entry that still waits keeps its turn and what it asks for, whatever its version: run() reads it so too.
     *
     * @param string|null $since the days from this one on, for no segment and every archived one
     * @param string|null $segments whose whole history is to come: EVERY_SEGMENT or SEGMENTS_ON_ACTIONS
     */
    private static function queue(ArchivedExploration $exploration, ?string $since = null, ?string $segments = null): void
    {
        $entry = ['site' => $exploration->idSite, 'version' => $exploration->version, 'queued' => microtime(true)];
        $stored = Option::get(self::QUEUE . $exploration->idSaved);
        if ($stored !== false) {
            $waiting = json_decode((string) $stored, true);
            [$waitingSince, $waitingSegments] = self::asked($waiting);
            if (($waitingSince ?? $waitingSegments) === null || ($since ?? $segments) === null) {
                [$since, $segments] = [null, null];
            } else {
                $since = $since === null || $waitingSince === null ? $since ?? $waitingSince : min($since, $waitingSince);
                $segments = in_array(self::EVERY_SEGMENT, [$segments, $waitingSegments], true) ? self::EVERY_SEGMENT : $segments ?? $waitingSegments;
            }
            $entry['queued'] = $waiting['queued'] ?? $entry['queued'];
        }
        Option::set(self::QUEUE . $exploration->idSaved, (string) json_encode($entry
            + ($since === null ? [] : ['since' => $since]) + ($segments === null ? [] : ['segments' => $segments])));
    }

    /** @return array{0: ?string, 1: ?string} the day and the segments of a queue entry (queue()); both null: everything */
    private static function asked(mixed $entry): array
    {
        $segments = is_array($entry) ? $entry['segments'] ?? null : null;
        return [
            is_array($entry) && is_string($entry['since'] ?? null) ? $entry['since'] : null,
            // true: an entry of an earlier version
            $segments === true ? self::EVERY_SEGMENT : (is_string($segments) && $segments !== '' ? $segments : null),
        ];
    }

    /** what SEGMENTS remembers of an exploration whose segments are archived */
    private static function segmentsState(ArchivedExploration $exploration): string
    {
        $other = $exploration->versions()[1] ?? null;
        return $other !== null && WholeVisits::enabled() ? '1 ' . $other : '1';
    }

    /**
     * The plugin is about to be deactivated: until it is active again Matomo archives the days without it and drops
     * the days queued for it, as while archiving is off (reconcile() with the setting off).
     */
    public function pause(): void
    {
        $this->pauseSince(Date::factory('today')->subDay(self::GAP_MARGIN_DAYS)->toString(), self::gaps());
    }

    /**
     * What is known stays, and each exploration remembers since when its days are missing; one whose history was not
     * built yet is forgotten, so that all of it comes back.
     *
     * @param array<int, string> $gaps the explorations already paused
     */
    private function pauseSince(string $from, array $gaps): void
    {
        $versions = [];
        foreach (Option::getLike(self::VERSION . '%') as $name => $version) {
            $idSaved = (int) substr((string) $name, strlen(self::VERSION));
            if (!isset($gaps[$idSaved])) {
                $versions[$idSaved] = (string) $version;
            }
        }
        $unfinished = $this->unfinished($versions);
        foreach (array_keys($versions) as $idSaved) {
            if (isset($unfinished[$idSaved])) {
                Option::delete(self::VERSION . $idSaved);
                continue;
            }
            Option::set(self::GAP . $idSaved, $from);
        }
    }

    /** @return array<int, string> per exploration the day since which its days are missing */
    private static function gaps(): array
    {
        $gaps = [];
        foreach (Option::getLike(self::GAP . '%') as $name => $value) {
            $gaps[(int) substr((string) $name, strlen(self::GAP))] = (string) $value;
        }
        return $gaps;
    }

    /**
     * The explorations whose history is not built yet: queued, retried, or days marked for Matomo's archiving that it has
     * not archived yet (Matomo deletes an invalidation once it has archived it).
     *
     * @param array<int, string> $versions per exploration its known version
     * @return array<int, true>
     */
    private function unfinished(array $versions): array
    {
        if ($versions === []) {
            return [];
        }
        $unfinished = [];
        $due = $this->retries()->due();
        foreach (array_keys($versions) as $idSaved) {
            if (Option::get(self::QUEUE . $idSaved) !== false || isset($due[$idSaved])) {
                $unfinished[$idSaved] = true;
            }
        }
        $byRecord = [];
        foreach ($versions as $idSaved => $version) {
            $byRecord[ArchivedExploration::recordNameOf($idSaved, $version)] = $idSaved;
        }
        foreach (Option::getLike(self::SEGMENTS . '%') as $name => $value) {
            $idSaved = (int) substr((string) $name, strlen(self::SEGMENTS));
            $forActions = substr((string) $value, 2);
            if (isset($versions[$idSaved]) && $forActions !== '') {
                $byRecord[ArchivedExploration::recordNameOf($idSaved, $forActions)] = $idSaved;
            }
        }
        $sql = 'SELECT DISTINCT `report` FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE `report` LIKE ?';
        foreach (Db::fetchAll($sql, ['FeinwerkDataExploration\\_saved%']) as $row) {
            $idSaved = $byRecord[(string) $row['report']] ?? null;
            if ($idSaved !== null) {
                $unfinished[$idSaved] = true;
            }
        }
        return $unfinished;
    }

    /** @return array<int, true> the ids of every saved exploration */
    private static function savedIds(): array
    {
        $rows = Db::fetchAll('SELECT idsaved FROM ' . Common::prefixTable(SavedExplorationStore::TABLE));
        return array_fill_keys(array_map(static fn (array $row): int => (int) $row['idsaved'], $rows), true);
    }

    /**
     * Queues the history of the explorations changed last, a few per run, and the due retries.
     *
     * @param list<ArchivedExploration> $all every archived exploration
     * @param string|null $today the day the history ends before (null: each website's today, websiteToday)
     * @param float|null $until a time (microtime) after which no further entry or retry is queued; what is left waits
     *                          for the next run (null: no deadline)
     * @return int the number of explorations whose history was queued
     */
    public function run(array $all, ArchiveSettings $settings, ?string $today = null, ?float $until = null): int
    {
        $late = static fn (): bool => $until !== null && microtime(true) >= $until;
        $byId = [];
        foreach ($all as $exploration) {
            $byId[$exploration->idSaved] = $exploration;
        }
        $entries = [];
        $asked = [];
        foreach (Option::getLike(self::QUEUE . '%') as $name => $value) {
            $entry = json_decode((string) $value, true);
            $id = (int) substr((string) $name, strlen(self::QUEUE));
            $asked[$id] = self::asked($entry);
            // the one changed last first: an update or a pause can ask for many at once, and one saved meanwhile would wait
            // hours behind them. Then the one that waits longest
            $entries[$id] = [isset($byId[$id]) ? $byId[$id]->updated : '', -(is_array($entry) ? (float) ($entry['queued'] ?? 0) : 0.0)];
        }
        arsort($entries);
        $handled = 0;
        foreach (array_keys($entries) as $idSaved) {
            if ($handled >= $settings->historyBatch || $late()) {
                break;
            }
            $exploration = $byId[$idSaved] ?? null;
            if ($exploration === null || $settings->historyMonths <= 0) {
                Option::delete(self::QUEUE . $idSaved);
                continue;
            }
            // the history up to the website's yesterday (UTC's yesterday left out a day east of UTC)
            $days = $this->days($exploration->idSite, $settings->historyMonths, $today ?? ($this->todayOf)($exploration->idSite));
            [$since, $segments] = $asked[$idSaved];
            try {
                if ($since !== null) {
                    // the same version back after a gap: only the days since, and older ones Matomo built again meanwhile
                    $rebuilt = $this->rebuiltSince($exploration->idSite, $days, $since);
                    $this->invalidate($exploration, array_values(array_filter($days, static fn (string $day): bool => $day >= $since || isset($rebuilt[$day]))), $settings);
                }
                if ($since === null || $segments !== null) {
                    // Matomo keeps one mark of a day that is asked for twice
                    $this->invalidate($exploration, $days, $settings, $segments);
                }
                if ($days !== [] && $since === null && $segments === null) {
                    Option::set(self::FROM . $idSaved, $days[0]);
                }
                // done only now: an entry whose invalidation failed is tried again in the next hour
                Option::delete(self::QUEUE . $idSaved);
            } catch (\Throwable $e) {
                self::warn('the history of saved exploration ' . $idSaved . ' could not be queued: ' . $e->getMessage());
            }
            $handled++;
        }
        foreach ($this->retries()->due() as $idSaved => $days) {
            if ($late()) {
                break;
            }
            $exploration = $byId[$idSaved] ?? null;
            if ($exploration === null) {
                $this->retries()->forget($idSaved);
                continue;
            }
            try {
                // asked for already and Matomo's archiving has not come to them yet: for these this hour is no try
                $days = array_values(array_diff($days, $this->openAmong($exploration, $days)));
                if ($days === []) {
                    continue;
                }
                $this->invalidate($exploration, $days, $settings);
            } catch (\Throwable $e) {
                self::warn('days of saved exploration ' . $idSaved . ' could not be queued again: ' . $e->getMessage());
            }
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

    /**
     * The exploration's records were carried over to a new version (RecordRename): the queue goes on with that version,
     * as seen and with its history's first day, so nothing is queued again.
     */
    public function followVersion(ArchivedExploration $before, ArchivedExploration $after): void
    {
        $idSaved = $after->idSaved;
        [$from, $to] = [$before->version, $after->version];
        if (Option::get(self::VERSION . $idSaved) === $from) {
            Option::set(self::VERSION . $idSaved, $to);
        }
        if (Option::get(self::SEGMENTS . $idSaved) === self::segmentsState($before)) {
            Option::set(self::SEGMENTS . $idSaved, self::segmentsState($after));
        }
        $entry = json_decode((string) Option::get(self::QUEUE . $idSaved), true);
        if (is_array($entry) && ($entry['version'] ?? null) === $from) {
            $entry['version'] = $to;
            Option::set(self::QUEUE . $idSaved, (string) json_encode($entry));
        }
    }

    /** whether its history without a segment waits for the hourly run */
    public function isPending(int $idSaved): bool
    {
        $entry = Option::get(self::QUEUE . $idSaved);
        return $entry !== false && !self::isForSegmentsOnly($entry);
    }

    private static function isForSegmentsOnly(mixed $entry): bool
    {
        [$since, $segments] = self::asked(json_decode((string) $entry, true));
        return $since === null && $segments !== null;
    }

    /**
     * Whether the exploration's history (for a segment, or without one) is still to come: queued for the hourly run, or
     * its days marked for Matomo's archiving, which has not built them yet (Matomo deletes an invalidation once it has
     * archived its period). One lookup among the website's open invalidations (index idsite, date1, period). Never
     * without core:archive, which alone builds them (CoreArchiving).
     */
    public function isBuilding(ArchivedExploration $exploration, string $segment = ''): bool
    {
        if (!CoreArchiving::inUse()) {
            return false;
        }
        $entry = Option::get(self::QUEUE . $exploration->idSaved);
        if ($entry !== false) {
            [$since, $segments] = self::asked(json_decode((string) $entry, true));
            // an entry for some segments alone says nothing of the others
            if ($since !== null || $segments === null || ($segment !== ''
                && ($segments === self::EVERY_SEGMENT || WholeVisits::picksActions($segment, $exploration->idSite)))) {
                return true;
            }
        }
        $exploration = $exploration->under($segment);
        $sql = 'SELECT 1 FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE idsite = ? AND report = ? AND name = ? LIMIT 1';
        return Db::fetchOne($sql, [$exploration->idSite, $exploration->recordName(), self::doneFlag($exploration->idSite, $segment)]) !== false;
    }

    /**
     * Whether days of the exploration, for whatever segment, wait for core:archive under its record's name, also when it
     * runs seldom (isBuilding() counts only recent runs).
     */
    public function hasOpenDays(ArchivedExploration $exploration): bool
    {
        $records = array_map(static fn (string $version): string => ArchivedExploration::recordNameOf($exploration->idSaved, $version), $exploration->versions());
        $sql = 'SELECT 1 FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE idsite = ? AND report IN ('
            . Common::getSqlStringFieldsArray($records) . ') LIMIT 1';
        return Db::fetchOne($sql, [$exploration->idSite, ...$records]) !== false;
    }

    /**
     * Those of the days that wait for Matomo's archiving under the exploration's record, without a segment. Only the days
     * themselves: a week, month or year can stay open for good where core:archive builds only some periods.
     *
     * @param list<string> $days
     * @return list<string>
     */
    private function openAmong(ArchivedExploration $exploration, array $days): array
    {
        $sql = 'SELECT DISTINCT date1 FROM ' . Common::prefixTable('archive_invalidations') . ' WHERE idsite = ? AND period = 1'
            . ' AND report = ? AND name = ? AND date1 IN (' . Common::getSqlStringFieldsArray($days) . ')';
        $rows = Db::fetchAll($sql, [$exploration->idSite, $exploration->recordName(), self::doneFlag($exploration->idSite, ''), ...$days]);
        return array_map(static fn (array $row): string => (string) $row['date1'], $rows);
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
        if (!CoreArchiving::inUse()) {
            // nothing builds a history without core:archive: none is said to be coming
            $states = [];
            foreach ($explorations as $exploration) {
                $states[$exploration->idSaved] = ['building' => false, 'from' => null];
            }
            return $states;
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

    /**
     * The first day of the history of an exploration's current version (Y-m-d, the website's days): as it was planned, else
     * as the settings would plan it today.
     */
    public static function startOf(ArchivedExploration $exploration, ArchiveSettings $settings): string
    {
        $from = (string) (Option::get(self::FROM . $exploration->idSaved) ?: '');
        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $from) ? $from : self::monthsBefore(self::websiteToday($exploration->idSite), $settings->historyMonths);
    }

    /**
     * The first day an archived exploration's archive reaches back to (Y-m-d, the website's days): its history's first
     * day once the history is planned, else the day the settings' history would start; never later than its last
     * change, from which on its days are archived as they come.
     */
    public static function reachOf(ArchivedExploration $exploration, ArchiveSettings $settings): string
    {
        $from = self::startOf($exploration, $settings);
        $changed = substr($exploration->updated, 0, 10);
        return preg_match('/^\d{4}-\d{2}-\d{2}$/', $changed) && $changed < $from ? $changed : $from;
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
     * The days whose reports of every plugin Matomo has built since a day (a deleted or a late visit): of a day it reads
     * the newest such archive and nothing older, so a record it lacks is gone.
     *
     * @param list<string> $days
     * @return array<string, true>
     */
    private function rebuiltSince(int $idSite, array $days, string $since): array
    {
        $byTable = [];
        $installed = array_flip(ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE));
        foreach ($days as $day) {
            $table = Common::prefixTable('archive_numeric_' . str_replace('-', '_', substr($day, 0, 7)));
            if ($day < $since && isset($installed[$table])) {
                $byTable[$table][] = $day;
            }
        }
        $rebuilt = [];
        foreach ($byTable as $table => $ofMonth) {
            $sql = 'SELECT DISTINCT date1 FROM ' . $table
                . " WHERE idsite = ? AND date1 BETWEEN ? AND ? AND date2 = date1 AND period = 1 AND name = 'done' AND ts_archived >= ?";
            foreach (Db::fetchAll($sql, [$idSite, min($ofMonth), max($ofMonth), $since . ' 00:00:00']) as $row) {
                $rebuilt[(string) $row['date1']] = true;
            }
        }
        return $rebuilt;
    }

    /**
     * @param list<string> $days
     * @param string|null $onlySegments leaves the days without a segment alone: EVERY_SEGMENT or SEGMENTS_ON_ACTIONS
     */
    private function invalidate(ArchivedExploration $exploration, array $days, ArchiveSettings $settings, ?string $onlySegments = null): void
    {
        if ($days === []) {
            return;
        }
        $dates = array_map(static fn (string $day): Date => Date::factory($day), $days);
        $report = static fn (string $segment): string => 'FeinwerkDataExploration.' . $exploration->under($segment)->recordName();
        $invalidator = StaticContainer::get(RecordInvalidator::class);
        if ($onlySegments === null) {
            $invalidator->markArchivesAsInvalidated([$exploration->idSite], $dates, 'day', null, false, false, $report(''));
        }
        if ($settings->wantsSegmentHistory($exploration->archiveSegments)) {
            foreach (Rules::getSegmentsToProcess([$exploration->idSite]) as $definition) {
                if ($onlySegments === self::SEGMENTS_ON_ACTIONS && !WholeVisits::picksActions((string) $definition, $exploration->idSite)) {
                    continue;
                }
                try {
                    $segment = new Segment($definition, [$exploration->idSite]);
                } catch (\Throwable $e) {
                    // a segment Matomo cannot read any more (a deleted custom dimension, a plugin switched off) is left
                    // out, as core:archive leaves it out
                    self::warn('segment "' . $definition . '" left out of the history of saved exploration '
                        . $exploration->idSaved . ': ' . $e->getMessage());
                    continue;
                }
                $invalidator->markArchivesAsInvalidated([$exploration->idSite], $dates, 'day', $segment, false, false, $report((string) $definition));
            }
        }
    }

    private static function warn(string $message): void
    {
        try {
            StaticContainer::get(\Psr\Log\LoggerInterface::class)->warning('Feinwerk Data Exploration: ' . $message);
        } catch (\Throwable $e) {
            // no logger, no message
        }
    }

    private function retries(): RetryList
    {
        return $this->retries ?? new RetryList();
    }
}
