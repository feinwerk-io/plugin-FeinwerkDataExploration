<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Archive;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedTrend;

/**
 * The points of an archived trend: days up to 92 days, weeks up to two years, months beyond; a week or month the
 * period cuts is read from its days.
 *
 * @group FeinwerkDataExploration
 * @group FeinwerkDataExploration_Unit
 * @group Plugins
 */
class ArchivedTrendUnitsTest extends TestCase
{
    public function testUpTo92DaysEachDayIsAPoint(): void
    {
        [$unit, $points] = ArchivedTrend::points('2026-01-01', '2026-04-02');
        $this->assertSame('day', $unit);
        $this->assertCount(92, $points);
        $this->assertSame(['time' => '2026-01-01', 'until' => '2026-01-01', 'reads' => [['day', '2026-01-01']]], $points[0]);
        $this->assertSame('week', ArchivedTrend::points('2026-01-01', '2026-04-03')[0]);
    }

    public function testWeeksWithTheCutOnesFromTheirDays(): void
    {
        // Thursday 2026-01-01 to Tuesday 2026-12-29
        [$unit, $points] = ArchivedTrend::points('2026-01-01', '2026-12-29');
        $this->assertSame('week', $unit);
        $this->assertCount(53, $points);
        $this->assertSame(['time' => '2026-01-01', 'until' => '2026-01-04',
            'reads' => [['day', '2026-01-01'], ['day', '2026-01-02'], ['day', '2026-01-03'], ['day', '2026-01-04']]], $points[0]);
        $this->assertSame(['time' => '2026-01-05', 'until' => '2026-01-11', 'reads' => [['week', '2026-01-05']]], $points[1]);
        $this->assertSame(['time' => '2026-12-28', 'until' => '2026-12-29', 'reads' => [['day', '2026-12-28'], ['day', '2026-12-29']]], $points[52]);
        $this->assertSame('week', ArchivedTrend::points('2024-01-01', '2025-12-31')[0], 'two years');
    }

    public function testBeyondTwoYearsMonths(): void
    {
        [$unit, $points] = ArchivedTrend::points('2023-12-30', '2026-02-28');
        $this->assertSame('month', $unit);
        $this->assertCount(27, $points);
        $this->assertSame(['time' => '2023-12-30', 'until' => '2023-12-31', 'reads' => [['day', '2023-12-30'], ['day', '2023-12-31']]], $points[0]);
        $this->assertSame(['time' => '2024-02-01', 'until' => '2024-02-29', 'reads' => [['month', '2024-02-01']]], $points[2]);
        $this->assertSame([['month', '2026-02-01']], $points[26]['reads']);
    }

    /** at most 120 points: the longest period keeps its last ones */
    public function testTheLastPointsOfAVeryLongPeriod(): void
    {
        [$unit, $points] = ArchivedTrend::points('2010-01-01', '2026-12-31');
        $this->assertSame('month', $unit);
        $this->assertCount(120, $points);
        $this->assertSame('2026-12-01', $points[119]['time']);
    }

    /** the last points up to today, not those of years to come */
    public function testAVeryLongPeriodShowsThePointsUpToToday(): void
    {
        [, $points] = ArchivedTrend::points('2010-01-01', '2030-12-31', '2026-06-15');
        $this->assertCount(120, $points);
        $this->assertSame('2026-06-01', $points[119]['time']);
        // a shorter one keeps its days to come, as the live trend
        $this->assertSame('2026-12-28', ArchivedTrend::points('2026-01-01', '2026-12-31', '2026-06-15')[1][52]['time']);
    }

    /** whatever PHP's default timezone is */
    public function testThePointsDoNotDependOnThePhpTimezone(): void
    {
        $before = date_default_timezone_get();
        $expected = ArchivedTrend::points('2026-01-01', '2026-12-29');
        try {
            foreach (['America/New_York', 'Asia/Tokyo'] as $timezone) {
                date_default_timezone_set($timezone);
                $this->assertSame($expected, ArchivedTrend::points('2026-01-01', '2026-12-29'));
            }
        } finally {
            date_default_timezone_set($before);
        }
    }

    public function testAnEmptyPeriodHasNoPoints(): void
    {
        $this->assertSame(['day', []], ArchivedTrend::points('2026-05-02', '2026-05-01'));
    }
}
