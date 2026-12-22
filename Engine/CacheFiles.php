<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

/**
 * The plugin's entries in Matomo's file cache (results, totals, suggestions, visit counts ...). Matomo's file backend
 * only reports an expired entry as missing and never deletes it, while the plugin's keys change with every exploration,
 * window and segment: without a cleanup the files pile up until Matomo's next update, and PHP's opcode cache fills with
 * them. No entry of the plugin lives longer than a day.
 */
final class CacheFiles
{
    /** the longest lifetime of an entry (RawDataCoverage's first archived day), plus an hour */
    public const MAX_AGE = 90000;

    /** at most this many files per run */
    private const MAX_FILES = 50000;

    /**
     * Deletes the plugin's cache files in $directory written more than MAX_AGE seconds before $now.
     *
     * @return int the files deleted
     */
    public static function removeExpired(string $directory, int $now): int
    {
        if (!function_exists('glob') || !is_dir($directory)) {
            return 0;
        }
        $removed = 0;
        foreach (array_slice(glob(rtrim($directory, '/') . '/matomocache_fwde_*.php', GLOB_NOSORT) ?: [], 0, self::MAX_FILES) as $file) {
            $written = @filemtime($file);
            if ($written !== false && $written < $now - self::MAX_AGE && @unlink($file)) {
                $removed++;
            }
        }
        return $removed;
    }
}
