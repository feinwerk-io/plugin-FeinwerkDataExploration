<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Config;
use Piwik\Date;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Controller;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationWindow;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * "Today" of a website is its own day (patch 6.3.1 / 5.7.1). `Date::factory('today', $timezone)` is UTC's midnight moved
 * into the timezone: on a website west of UTC that is yesterday all day long (east of UTC from local midnight to UTC
 * midnight). New York shows it at any time of day, so these tests do not depend on the clock.
 *
 * @group FeinwerkDataExploration
 */
class WebsiteTodayTest extends IntegrationTestCase
{
    private const ZONE = 'America/New_York';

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
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::createWebsite('2025-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, self::ZONE);
        $_GET['idSite'] = 1;
    }

    public function tearDown(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        unset($_GET['idSite'], $_GET['idSaved'], $_GET['period'], $_GET['date']);
        parent::tearDown();
    }

    public function testWebsiteToday(): void
    {
        $this->assertSame($this->today(), HistoryQueue::websiteToday(1));
    }

    /** a saved report of today, before Matomo archived it: today's visit makes it live, not an empty archive */
    public function testSavedReportOfToday(): void
    {
        $t = Fixture::getTracker(1, Date::now()->getDatetime(), true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.1');
        $t->setForceVisitDateTime(Date::now()->getDatetime());
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits'], '', true);
        Cache::getTransientCache()->flushAll();
        $exploration = (new ArchivedExplorations(new ArchiveSettings()))->find(1, $id);
        $this->assertNotNull($exploration);
        Rules::setBrowserTriggerArchiving(false);
        Cache::getTransientCache()->flushAll();
        $this->assertSame([0, 1, 0], (new ArchivedReportReader())->coverage($exploration, 'day', 'today', ''));
    }

    /** "Open in exploration" under this year's report opens the last 31 days up to the website's today (without longer periods) */
    public function testOpenInExplorationEndsToday(): void
    {
        \Piwik\Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(longPeriodVisits: 0);
        });
        $_GET['idSaved'] = (int) API::getInstance()->addSavedExploration(1, 'Team view', (string) json_encode(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits']), '', 1)['id'];
        $_GET['period'] = 'year';
        $_GET['date'] = 'today';
        $html = html_entity_decode((new Controller())->reportFooter());
        $this->assertSame(1, preg_match('/period=range&date=(\d{4}-\d{2}-\d{2}),(\d{4}-\d{2}-\d{2})/', $html, $m), $html);
        $this->assertSame($this->today(), $m[2]);
    }

    /** the shorter period offered for this year ends with the website's today */
    public function testSuggestedPeriodEndsToday(): void
    {
        $suggestion = API::getInstance()->getSuggestedPeriod(1, 'year', 'today');
        $this->assertStringEndsWith(',' . $this->today(), (string) ($suggestion['date'] ?? ''));
    }

    /** yesterday is complete (results cached like the past), today is not */
    public function testWindowKnowsToday(): void
    {
        $this->assertTrue(ExplorationWindow::for(1, 'day', 'today', new Limits())->includesToday);
        $this->assertFalse(ExplorationWindow::for(1, 'day', 'yesterday', new Limits())->includesToday);
    }

    private function today(): string
    {
        return (new \DateTime('now', new \DateTimeZone(self::ZONE)))->format('Y-m-d');
    }
}
