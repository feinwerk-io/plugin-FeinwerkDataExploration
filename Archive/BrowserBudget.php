<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/**
 * The time browser archiving may spend on saved explorations in one request: Matomo builds a day's archive (today's
 * every 15 minutes, a past day the first time it is read) inside the request of the viewer who asked, and with every
 * archived exploration of the website. The budget starts with the request's first exploration; once it is spent the
 * request builds no further exploration (ExplorationRecordBuilder: a past day goes to the retry list, today is built
 * again at its next expiry). Command line archiving has no such budget.
 */
final class BrowserBudget
{
    private static ?float $until = null;
    private static ?float $request = null;
    private static bool $fixed = false;
    /** @var array<int, true> the saved explorations the request reads: never left for later */
    private static array $reading = [];

    /** whether the request's budget is spent; the first call of a request starts it with $seconds */
    public static function spent(int $seconds): bool
    {
        $now = microtime(true);
        if (!self::$fixed) {
            // one PHP process runs many tests: a budget of the whole run would stop the later ones
            if (defined('PIWIK_TEST_MODE') && PIWIK_TEST_MODE) {
                return false;
            }
            $request = (float) ($_SERVER['REQUEST_TIME_FLOAT'] ?? 0);
            if (self::$until === null || self::$request !== $request) {
                self::$request = $request;
                self::$until = $now + max(1, $seconds);
            }
        }
        return $now >= (float) self::$until;
    }

    /** The request reads this saved exploration's archive: it is built whatever the budget. */
    public static function markReading(int $idSaved): void
    {
        self::$reading[$idSaved] = true;
    }

    public static function isReading(int $idSaved): bool
    {
        return isset(self::$reading[$idSaved]);
    }

    /** tests: a fixed end of the budget (null: one budget per request again, nothing read) */
    public static function fixForTests(?float $until): void
    {
        self::$fixed = $until !== null;
        self::$until = $until;
        self::$request = null;
        if ($until === null) {
            self::$reading = [];
        }
    }
}
