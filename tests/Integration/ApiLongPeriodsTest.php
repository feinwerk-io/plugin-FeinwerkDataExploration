<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\Cache;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Controller;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Longer periods for websites that are not too big: over the longest period in days and up to 366 days an
 * exploration runs when the chosen period has at most longPeriodVisits visits; larger websites keep the 31 days.
 *
 * @group FeinwerkDataExploration
 */
class ApiLongPeriodsTest extends IntegrationTestCase
{
    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        Fixture::createSuperUser(false);
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Fixture::createWebsite('2025-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        foreach (['2025-03-10', '2025-09-10', '2026-02-10'] as $i => $day) {
            $t = Fixture::getTracker(1, $day . ' 10:00:00', true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.100.' . ($i + 1));
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    public function testAYearOfASmallWebsite(): void
    {
        $this->assertSame(['2025-03-10', '2025-09-10'], $this->days('year', '2025-06-01'));
    }

    public function testARangeOfAHundredDays(): void
    {
        $this->assertSame(['2025-03-10'], $this->days('range', '2025-03-01,2025-06-08'));
    }

    public function testALongPeriodOverItsThresholdIsRefused(): void
    {
        $this->limits(new Limits(longPeriodVisits: 1));
        $this->assertSame(['2025-09-10'], $this->days('month', '2025-09-01'), 'up to 31 days the usual threshold');
        try {
            $this->days('year', '2025-06-01');
            $this->fail('two visits over a threshold of one');
        } catch (ExplorationException $e) {
            $this->assertStringStartsWith('FeinwerkDataExploration_ErrorLongPeriodTooManyVisits', $e->getTranslationKey());
        }
    }

    public function testLongPeriodsCanBeSwitchedOff(): void
    {
        $this->limits(new Limits(longPeriodVisits: 0));
        try {
            $this->days('year', '2025-06-01');
            $this->fail('only 31 days without long periods');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorPeriodTooLong', $e->getTranslationKey());
            $this->assertSame([31], $e->getParams());
        }
    }

    public function testPeriodVisitsNameTheThresholdThatApplies(): void
    {
        $this->assertSame(['visits' => 2, 'maxVisits' => 200000, 'timeoutSeconds' => 30], API::getInstance()->getPeriodVisits(1, 'year', '2025-06-01'));
        $this->assertSame(['visits' => 1, 'maxVisits' => 2000000, 'timeoutSeconds' => 30], API::getInstance()->getPeriodVisits(1, 'month', '2025-09-01'));
    }

    public function testTheShorterPeriodSearchesTheLongerRange(): void
    {
        // the year has two visits, one more than a long period may have: its last days with one visit
        $this->limits(new Limits(maxVisits: 10, longPeriodVisits: 1));
        $this->assertSame(['date' => '2025-03-11,2025-12-31', 'days' => 296], API::getInstance()->getSuggestedPeriod(1, 'year', '2025-06-01'));
        // without long periods the last 31 days, as before
        $this->limits(new Limits(maxVisits: 10, longPeriodVisits: 0));
        $this->assertSame(['date' => '2025-12-01,2025-12-31', 'days' => 31], API::getInstance()->getSuggestedPeriod(1, 'year', '2025-06-01'));
    }

    public function testOpenInExplorationKeepsAYearThatFits(): void
    {
        // the third value says whether the period was shortened (the page then says so)
        $this->assertSame(['year', '2025-06-01', false], $this->explorable('year', '2025-06-01'));
        $this->limits(new Limits(longPeriodVisits: 1));
        $this->assertSame(['range', '2025-12-01,2025-12-31', true], $this->explorable('year', '2025-06-01'));
    }

    /** @return string[] the days of the period with visits, as the exploration's date dimension lists them */
    private function days(string $period, string $date): array
    {
        Cache::getTransientCache()->flushAll();
        $table = API::getInstance()->getExploration(1, $period, $date, '{"dimensions": ["date"], "metrics": ["nb_visits"], "sort": "label", "sortOrder": "asc"}');
        return array_values(array_filter($table->getColumn('label'), static fn ($label): bool => (bool) preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $label)));
    }

    /** @return array{0: string, 1: string, 2: bool} period, date and whether it was shortened */
    private function explorable(string $period, string $date): array
    {
        Cache::getTransientCache()->flushAll();
        $method = new \ReflectionMethod(Controller::class, 'explorablePeriod');
        $method->setAccessible(true);
        return $method->invoke(null, 1, $period, $date);
    }

    private function limits(Limits $limits): void
    {
        Cache::getTransientCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$current) use ($limits) {
            $current = $limits;
        });
    }
}
