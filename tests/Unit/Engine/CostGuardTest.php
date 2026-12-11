<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Engine;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Engine\CostGuard;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;

/**
 * @group FeinwerkDataExploration
 */
class CostGuardTest extends TestCase
{
    public function testCountsTheVisitsOfAWindowOnce(): void
    {
        $runner = self::runner(5);
        $guard = new CostGuard($runner, RememberTest::inMemory(), static fn (string $table) => $table);
        $limits = new Limits(maxVisits: 10);

        $guard->check(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', $limits, 300);
        $guard->check(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', $limits, 300);
        $this->assertSame(5, $guard->visits(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', $limits, 300));

        $this->assertSame(1, $runner->calls);
    }

    public function testRejectsMoreVisitsThanTheThreshold(): void
    {
        $guard = new CostGuard(self::runner(11), RememberTest::inMemory(), static fn (string $table) => $table);

        $this->expectException(ExplorationException::class);
        $guard->check(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', new Limits(maxVisits: 10), 300);
    }

    public function testAnotherThresholdCountsAgain(): void
    {
        $runner = self::runner(5);
        $guard = new CostGuard($runner, RememberTest::inMemory(), static fn (string $table) => $table);

        $guard->visits(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', new Limits(maxVisits: 10), 300);
        $guard->visits(1, '2026-03-27 00:00:00', '2026-03-27 23:59:59', new Limits(maxVisits: 20), 300);

        $this->assertSame(2, $runner->calls, 'the count stops at the threshold, so it belongs to it');
    }

    /** a period over maxDays (a long window) is explored up to its own, lower threshold */
    public function testALongWindowHasItsOwnThreshold(): void
    {
        $runner = self::runner(11);
        $guard = new CostGuard($runner, RememberTest::inMemory(), static fn (string $table) => $table);
        $limits = new Limits(maxVisits: 100, longPeriodVisits: 10);

        $guard->check(1, '2026-01-01 00:00:00', '2026-03-31 23:59:59', $limits, 300);
        try {
            $guard->check(1, '2026-01-01 00:00:00', '2026-03-31 23:59:59', $limits, 300, true);
            $this->fail('a long window over its threshold is refused');
        } catch (ExplorationException $e) {
            $this->assertStringStartsWith('FeinwerkDataExploration_ErrorLongPeriodTooManyVisits', $e->getTranslationKey());
            $this->assertCount(2, $e->getParams());
            $this->assertSame(31, $e->getParams()[0], 'the longest period in days, then the threshold as Matomo formats it');
        }
        $this->assertStringContainsString('LIMIT 11)', $runner->sql, 'the long count stops at its threshold');
    }

    public function testTheLongThresholdNeverExceedsMaxVisits(): void
    {
        $this->assertSame(5, (new Limits(maxVisits: 5, longPeriodVisits: 10))->visitThreshold(true));
        $this->assertSame(10, (new Limits(maxVisits: 100, longPeriodVisits: 10))->visitThreshold(true));
        $this->assertSame(100, (new Limits(maxVisits: 100, longPeriodVisits: 10))->visitThreshold(false));
        $this->assertSame(200000, (new Limits())->longPeriodVisits);
        $this->assertSame(366, (new Limits())->longPeriodDays);
    }

    /** saved reports' archive threshold: its own number, capped by maxVisits; visits alone: maxVisits; 0: none */
    public function testTheArchiveThresholdIsItsOwnSetting(): void
    {
        $this->assertSame(200000, (new Limits())->archiveThreshold(false));
        $this->assertSame(5, (new Limits(longPeriodVisits: 0, archiveVisits: 5))->archiveThreshold(false), 'longer periods off keep it');
        $this->assertSame(100, (new Limits(maxVisits: 100, archiveVisits: 500))->archiveThreshold(false));
        $this->assertSame(0, (new Limits(archiveVisits: 0))->archiveThreshold(false));
        $this->assertSame(100, (new Limits(maxVisits: 100, archiveVisits: 5))->archiveThreshold(true));
    }

    private static function runner(int $visits): QueryRunner
    {
        return new class ($visits) extends QueryRunner {
            public int $calls = 0;
            public string $sql = '';

            public function __construct(private readonly int $visits)
            {
            }

            public function fetchAll(array $query): array
            {
                $this->calls++;
                $this->sql = $query['sql'];
                return [['visits' => $this->visits]];
            }
        };
    }
}
