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
 * Explorations run on exactly one period of at most Limits::$maxDays days (spec 3.1), or of up to
 * Limits::$longPeriodDays days while longer periods are on (2026-11-30: then the period's visits decide, CostGuard).
 */
final class PeriodGuard
{
    public const PERIODS = ['day', 'week', 'month', 'year', 'range'];

    public static function check(string $period, string $date, Date $start, Date $end, Limits $limits): void
    {
        self::checkRequest($period, $date);
        self::checkLength($start, $end, $limits);
    }

    /**
     * Before the period is built: one day, week, month or range, never several periods (e.g. period=day&date=last7).
     *
     * A year is one period too (since 2026-11-30); its length decides (checkLength).
     */
    public static function checkRequest(string $period, string $date): void
    {
        if (!in_array($period, self::PERIODS, true) || Period::isMultiplePeriod($date, $period)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPeriodNotSupported');
        }
    }

    public static function checkLength(Date $start, Date $end, Limits $limits): void
    {
        if (self::days($start, $end) > $limits->allowedDays()) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPeriodTooLong', [$limits->allowedDays()]);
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
