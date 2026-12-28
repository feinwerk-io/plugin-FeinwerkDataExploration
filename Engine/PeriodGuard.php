<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Date;
use Piwik\Period;

/**
 * Explorations run on exactly one period of at most Limits::$maxDays days, or of up to
 * Limits::$longPeriodDays days while longer periods are on (then the period's visits decide, CostGuard).
 */
final class PeriodGuard
{
    public const PERIODS = ['day', 'week', 'month', 'year', 'range'];

    /**
     * Before the period is built: one day, week, month or range, never several periods (e.g. period=day&date=last7).
     *
     * A year is one period too; its length decides (checkLength).
     */
    public static function checkRequest(string $period, string $date): void
    {
        if (!in_array($period, self::PERIODS, true) || Period::isMultiplePeriod($date, $period)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPeriodNotSupported');
        }
        self::checkOrder($date);
    }

    /** a range of two days: the earlier one first (Matomo builds none of the others, without a word about the parameter) */
    public static function checkOrder(string $date): void
    {
        if (preg_match('/^(\d{4}-\d{2}-\d{2}),(\d{4}-\d{2}-\d{2})$/D', trim($date), $days) === 1 && $days[1] > $days[2]) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorDateOrder', [$days[0]]);
        }
    }

    public static function checkLength(Date $start, Date $end, Limits $limits): void
    {
        if (self::days($start, $end) > $limits->allowedDays()) {
            // a super user is told which settings decide it, while they allow less than the most the plugin explores
            $key = 'FeinwerkDataExploration_ErrorPeriodTooLong';
            throw new ExplorationException($limits->allowedDays() < $limits->longPeriodDays ? RoleText::key($key) : $key, [$limits->allowedDays()]);
        }
    }

    /** Whether the period is longer than maxDays, so the threshold of longer periods applies to its visits. */
    public static function isLong(Date $start, Date $end, Limits $limits): bool
    {
        return self::days($start, $end) > $limits->maxDays;
    }

    /** The days from the first to the last day, both counted. */
    public static function days(Date $start, Date $end): int
    {
        return (int) round((strtotime($end->toString()) - strtotime($start->toString())) / 86400) + 1;
    }
}
