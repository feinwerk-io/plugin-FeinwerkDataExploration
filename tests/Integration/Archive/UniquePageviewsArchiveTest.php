<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\Cache;
use Piwik\Config;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Unique pageviews in archived saved explorations add up across days, as in Matomo's own page reports: a month and a
 * period of more than 31 days show the sum of their days instead of leaving the column out.
 *
 * @group FeinwerkDataExploration
 */
class UniquePageviewsArchiveTest extends IntegrationTestCase
{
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
        $_GET['idSite'] = 1;
        // day 1: one visit views /a twice and /b once; day 2: another visit views /a once; then /a just before and just
        // after midnight of 12 to 13 March, which Matomo splits into two visits (create_new_visit_after_midnight)
        $this->visit('2026-03-10', ['a', 'a', 'b']);
        $this->visit('2026-03-11', ['a']);
        $this->ip++;
        $t = Fixture::getTracker(1, '2026-03-12 23:59:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.' . $this->ip);
        $t->setUrl('https://example.com/a');
        Fixture::checkResponse($t->doTrackPageView('Page A'));
        $t->setForceVisitDateTime('2026-03-13 00:01:00');
        Fixture::checkResponse($t->doTrackPageView('Page A'));
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        parent::tearDown();
    }

    public function testAMonthFromTheArchiveAddsUpItsDays(): void
    {
        $table = $this->report('month', '2026-03-15');
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(['example.com/a' => [5, 4], 'example.com/b' => [1, 1]], $this->cells($table));
        // Matomo starts a new visit after midnight, so no visit spans two days and the sum equals the live count
        Cache::getTransientCache()->flushAll();
        $live = API::getInstance()->getExploration(1, 'range', '2026-03-10,2026-03-13',
            '{"dimensions": ["pageUrl"], "metrics": ["nb_pageviews", "nb_uniq_pageviews"]}');
        $this->assertSame(4, (int) $live->getRowFromLabel('example.com/a')->getColumn('nb_uniq_pageviews'));
    }

    public function testAPeriodOverThirtyOneDaysKeepsTheColumn(): void
    {
        $table = $this->report('range', '2026-03-01,2026-04-15');
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(['example.com/a' => [5, 4], 'example.com/b' => [1, 1]], $this->cells($table));
    }

    public function testAConditionComparesTheSummedValue(): void
    {
        // each day has one unique pageview of /a, the month four: a condition per day would keep nothing
        $table = $this->report('month', '2026-03-15', ['fwdeFilters' => 'nb_uniq_pageviews~gt~1']);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(['example.com/a' => [5, 4]], $this->cells($table));
    }

    public function testUniquePageviewsAloneAreArchived(): void
    {
        // the only metric is the archive's sort and cut column
        $table = $this->report('month', '2026-03-15', ['fwdeMetrics' => 'nb_uniq_pageviews']);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(['example.com/a' => [0, 4], 'example.com/b' => [0, 1]], $this->cells($table));
    }

    /** @param array<string, string> $state */
    private function report(string $period, string $date, array $state = []): \Piwik\DataTable
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Pages',
            $state + ['fwdeDims' => 'pageUrl', 'fwdeMetrics' => 'nb_pageviews,nb_uniq_pageviews'], '', true);
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getSavedReport(1, $period, $date, $id);
    }

    /** @return array<string, array{0: int, 1: int}> label => [pageviews, unique pageviews] */
    private function cells(\Piwik\DataTable $table): array
    {
        $cells = [];
        foreach ($table->getRows() as $row) {
            $uniq = $row->getColumn('nb_uniq_pageviews');
            $cells[(string) $row->getColumn('label')] = [(int) $row->getColumn('nb_pageviews'), $uniq === false || $uniq === null ? -1 : (int) $uniq];
        }
        ksort($cells);
        return $cells;
    }

    /** @param list<string> $pages */
    private function visit(string $day, array $pages): void
    {
        $this->ip++;
        $t = Fixture::getTracker(1, $day . ' 10:00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.' . $this->ip);
        foreach ($pages as $i => $page) {
            $t->setForceVisitDateTime($day . ' 10:0' . $i . ':00');
            $t->setUrl('https://example.com/' . $page);
            Fixture::checkResponse($t->doTrackPageView('Page ' . strtoupper($page)));
        }
    }
}
