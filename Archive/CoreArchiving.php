<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\CronArchive;
use Piwik\Option;

/**
 * Whether Matomo's core:archive runs on this instance. Only core:archive builds what Matomo's archive_invalidations
 * table asks for (the history of saved explorations, days asked again from the retry list); browser archiving builds
 * only periods whose whole archive is invalid. Without core:archive the history is not queued, and a day is never left
 * for later in a viewer's request (nothing would build it again).
 */
final class CoreArchiving
{
    /**
     * the last start or end of a core:archive run, with or without errors (Matomo's own option counts only runs that
     * ended without one)
     */
    public const OPTION = 'fw_dataexploration.core_archive_seen';

    /** the start of the last run, and of the last one on an earlier day (UTC) */
    private const START_OPTION = 'fw_dataexploration.core_archive_start';
    private const BEFORE_OPTION = 'fw_dataexploration.core_archive_before';

    private const DAY_SECONDS = 86400;

    /** two days: a daily cron with a long run still counts */
    private const RECENT_SECONDS = 172800;

    /** Whether core:archive started or ended within the last two days. */
    public static function inUse(): bool
    {
        $since = time() - self::RECENT_SECONDS;
        foreach ([self::OPTION, CronArchive::OPTION_ARCHIVING_FINISHED_TS] as $name) {
            try {
                if ((int) Option::get($name) > $since) {
                    return true;
                }
            } catch (\Throwable $e) {
                // an unreadable option counts as no run
            }
        }
        return false;
    }

    /**
     * Whether core:archive runs regularly, so that a day left for it will be built: started on two days close to each
     * other, the last time recently. One run by hand is no cron job, also when it ends after midnight.
     */
    public static function isRegular(): bool
    {
        $last = (int) Option::get(self::START_OPTION);
        $before = (int) Option::get(self::BEFORE_OPTION);
        return $last > time() - self::RECENT_SECONDS && $before > $last - self::RECENT_SECONDS;
    }

    /** CronArchive.init.finish: core:archive starts ($now for tests) */
    public static function started(?int $now = null): void
    {
        $now ??= time();
        $last = (int) Option::get(self::START_OPTION);
        if ($last > 0 && intdiv($last, self::DAY_SECONDS) < intdiv($now, self::DAY_SECONDS)) {
            Option::set(self::BEFORE_OPTION, (string) $last);
        }
        Option::set(self::START_OPTION, (string) $now);
        self::ended($now);
    }

    /** CronArchive.end ($now for tests) */
    public static function ended(?int $now = null): void
    {
        Option::set(self::OPTION, (string) ($now ?? time()));
    }

    /** tests and uninstall */
    public static function forget(): void
    {
        Option::delete(self::OPTION);
        Option::delete(self::START_OPTION);
        Option::delete(self::BEFORE_OPTION);
    }
}
