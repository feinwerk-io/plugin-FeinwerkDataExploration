<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\API\Request;
use Piwik\Cache;
use Piwik\Config;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Unique visitors as a daily sum (Matomo's sum_daily_nb_uniq_visitors): each day's unique visitors of a row, added up
 * over the period, counted by the website's own days. Unlike unique visitors it adds up across days, so archived
 * reports keep it for long periods.
 *
 * @group FeinwerkDataExploration
 */
class ApiDailyUniqueVisitorsTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0';
    private const METRICS = ['nb_visits', 'nb_uniq_visitors', 'sum_daily_nb_uniq_visitors'];

    private int $ip = 0;

    protected static function configureFixture($fixture)
    {
        parent::configureFixture($fixture);
        $fixture->extraTestEnvVars['loadRealTranslations'] = true;
    }

    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        Fixture::loadAllTranslations();
        Fixture::createSuperUser(false);
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'New York', 'https://example.org', 1, null, null, 'America/New_York');
        $_GET['idSite'] = 1;
        // visitor A twice on 10 March and once on 11 March, visitor B on 10 March; all on the home page
        $this->visit(1, 'aaaaaaaaaaaaaaaa', '2026-03-10 10:00:00', 'https://example.com/');
        $this->visit(1, 'aaaaaaaaaaaaaaaa', '2026-03-10 14:00:00', 'https://example.com/');
        $this->visit(1, 'aaaaaaaaaaaaaaaa', '2026-03-11 10:00:00', 'https://example.com/');
        $this->visit(1, 'bbbbbbbbbbbbbbbb', '2026-03-10 12:00:00', 'https://example.com/');
        // New York (UTC-4 since 8 March): one visitor at 22:00 on 9 March and at 01:00 on 10 March local time, both on
        // 10 March in UTC
        $this->visit(2, 'cccccccccccccccc', '2026-03-10 02:00:00', 'https://example.org/');
        $this->visit(2, 'cccccccccccccccc', '2026-03-10 05:00:00', 'https://example.org/');
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        parent::tearDown();
    }

    public function testAVisitorCountsOncePerDayInTheDailySum(): void
    {
        // A: two visits on 10 March and one on 11 March; B: one visit on 10 March
        $row = $this->row(1, ['browser'], 'Firefox');
        $this->assertSame([4, 2, 3], [(int) $row->getColumn('nb_visits'), (int) $row->getColumn('nb_uniq_visitors'),
            (int) $row->getColumn('sum_daily_nb_uniq_visitors')]);
        // the same number as Matomo's unique visitors of each day, added up
        $days = Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day',
            'date' => '2026-03-10,2026-03-11', 'format' => 'original']);
        $sum = 0;
        foreach ($days->getDataTables() as $day) {
            $sum += (int) $day->getFirstRow()->getColumn('nb_uniq_visitors');
        }
        $this->assertSame(3, $sum);
    }

    public function testTheSameUnderADimensionAboutActions(): void
    {
        $row = $this->row(1, ['pageUrl'], 'example.com/');
        $this->assertSame([4, 2, 3], [(int) $row->getColumn('nb_visits'), (int) $row->getColumn('nb_uniq_visitors'),
            (int) $row->getColumn('sum_daily_nb_uniq_visitors')]);
    }

    public function testDaysAreTheWebsitesOwn(): void
    {
        // two local days in New York, one day in UTC
        $row = $this->row(2, ['browser'], 'Firefox', 'range', '2026-03-09,2026-03-10');
        $this->assertSame([1, 2], [(int) $row->getColumn('nb_uniq_visitors'), (int) $row->getColumn('sum_daily_nb_uniq_visitors')]);
    }

    /**
     * Under a dimension of the visit and of the action; one exploration per run, since a month archived before an
     * exploration was saved is answered live until Matomo builds that month again.
     *
     * @dataProvider dimensions
     */
    public function testArchivedReportsAddUpTheDays(string $dimension, string $label): void
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Visitors',
            ['fwdeDims' => $dimension, 'fwdeMetrics' => 'nb_visits,sum_daily_nb_uniq_visitors'], '', true);
        foreach ([['month', '2026-03-15'], ['range', '2026-03-01,2026-04-15']] as [$period, $date]) {
            Cache::getTransientCache()->flushAll();
            $table = API::getInstance()->getSavedReport(1, $period, $date, $id);
            $this->assertTrue((bool) $table->getMetadata('fwde_archived'), $period);
            $row = $table->getRowFromLabel($label);
            $this->assertSame([4, 3], [(int) $row->getColumn('nb_visits'), (int) $row->getColumn('sum_daily_nb_uniq_visitors')], $period);
        }
    }

    public static function dimensions(): array
    {
        return ['visit' => ['browser', 'Firefox'], 'action' => ['pageUrl', 'example.com/']];
    }

    private function row(int $idSite, array $dimensions, string $label, string $period = 'range', string $date = '2026-03-10,2026-03-11'): \Piwik\DataTable\Row
    {
        Cache::getTransientCache()->flushAll();
        $table = API::getInstance()->getExploration($idSite, $period, $date,
            (string) json_encode(['dimensions' => $dimensions, 'metrics' => self::METRICS]));
        $row = $table->getRowFromLabel($label);
        $this->assertNotFalse($row, $label);
        return $row;
    }

    private function visit(int $idSite, string $visitorId, string $dateTime, string $url): void
    {
        $this->ip++;
        $t = Fixture::getTracker($idSite, $dateTime, true, true);
        $t->setVisitorId($visitorId);
        $t->setIp('198.51.100.' . $this->ip);
        $t->setUserAgent(self::FIREFOX);
        $t->setUrl($url);
        Fixture::checkResponse($t->doTrackPageView('Home'));
    }
}
