<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration;

use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CoreArchiving;
use Piwik\Plugins\FeinwerkDataExploration\Engine\CacheFiles;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\RecordCleanup;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ConditionCodes;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;

/**
 * Background work of archived saved explorations: every hour their history is queued for Matomo's archiving, every
 * week the records no exploration reads any more are removed. Matomo also runs its scheduled tasks outside the command
 * line (web cron, Matomo for WordPress, the tracker): there each task stops after WEB_SECONDS, and what is left waits
 * for the next run.
 */
class Tasks extends \Piwik\Plugin\Tasks
{
    /** the longest a weekly cleanup deletes old records on the command line */
    private const CLEANUP_SECONDS = 300;
    /** the longest a task works outside the command line, inside someone's web request */
    private const WEB_SECONDS = 10;
    /** rows the weekly cleanup deletes per chunk */
    private const CLEANUP_BATCH = 10000;

    public function schedule()
    {
        $this->hourly('archiveHistory');
        $this->hourly('convertConditions');
        $this->weekly('archiveCleanup');
        $this->daily('cacheCleanup');
    }

    /**
     * Once after the update: the text conditions of explorations saved before are stored as the codes they mean
     * (Saved/ConditionCodes), each in its owner's language. Nothing to do once it is done.
     */
    public function convertConditions(): void
    {
        try {
            // within a time budget (also on the command line: a big instance has many archive tables), the rest in the
            // next hour
            ConditionCodes::convertStored(null, microtime(true) + (Common::isPhpCliMode() ? self::CLEANUP_SECONDS : self::WEB_SECONDS));
        } catch (\Throwable $e) {
            // tried again in the next hour; the conditions work as written meanwhile
        }
    }

    /**
     * Deletes the plugin's expired entries from Matomo's file cache (Engine/CacheFiles.php): Matomo never deletes an
     * expired file itself. Nothing to do with another cache backend.
     */
    public function cacheCleanup(): void
    {
        try {
            CacheFiles::removeExpired((string) StaticContainer::get('path.cache'), time());
        } catch (\Throwable $e) {
            // a cache that cannot be cleaned is no reason to fail Matomo's tasks
        }
    }

    /**
     * Removes old records weekly, in chunks of $batch rows (Archive/RecordCleanup.php): only an older version's and a
     * deleted exploration's. History that cannot be rebuilt stays: nothing while archiving is off, the
     * cap is ignored, and an exploration that exists but does not resolve for now keeps every record.
     *
     * @param int|null $batch rows deleted per chunk; null (what Matomo's scheduler passes for a task without a
     *                       parameter): 10,000
     */
    public function archiveCleanup(?int $batch = null): void
    {
        $batch ??= self::CLEANUP_BATCH;
        if (!ArchiveSettings::fromConfig()->reports) {
            return;
        }
        // only the websites that had archived explorations: none, nothing to scan
        $sites = HistoryQueue::archivedSites();
        if ($sites === []) {
            return;
        }
        $current = (new ArchivedExplorations(new ArchiveSettings(maxExplorationsPerSite: 0)))->forAllSites();
        $resolved = array_flip(array_map(static fn ($exploration): int => $exploration->idSaved, $current));
        $unresolved = [];
        $withExplorations = [];
        foreach ((new SavedExplorationStore())->listEverySite() as $row) {
            $withExplorations[(int) $row['idsite']] = true;
            if (!isset($resolved[(int) $row['idsaved']])) {
                $unresolved[] = (int) $row['idsaved'];
            }
        }
        // one edit of an exploration leaves its old version in every archive of its history (thousands of rows): batch
        // after batch until none is left, within five minutes; the rest waits for next week
        $until = microtime(true) + (Common::isPhpCliMode() ? self::CLEANUP_SECONDS : self::WEB_SECONDS);
        $cleanup = new RecordCleanup();
        do {
            $deleted = $cleanup->run($current, $batch, $unresolved, $sites, null, $until);
        } while ($deleted >= $batch && microtime(true) < $until && !$cleanup->stoppedEarly());
        if ($deleted < $batch && !$cleanup->stoppedEarly()) {
            // a website without explorations is clean now: the next cleanups leave it out
            HistoryQueue::forgetSites(array_values(array_filter($sites, static fn (int $idSite): bool => !isset($withExplorations[$idSite]))));
        }
    }

    public function archiveHistory(): void
    {
        // outside the command line only where core:archive runs: it alone builds the days the queue asks Matomo for
        if (!Common::isPhpCliMode() && !CoreArchiving::inUse()) {
            return;
        }
        $settings = ArchiveSettings::fromConfig();
        $all = (new ArchivedExplorations($settings))->forAllSites();
        $queue = new HistoryQueue();
        $queue->reconcile($all, $settings);
        if ($settings->reports) {
            // each website's own yesterday ends its history; outside the command line within the time budget
            $queue->run($all, $settings, null, Common::isPhpCliMode() ? null : microtime(true) + self::WEB_SECONDS);
        }
    }
}
