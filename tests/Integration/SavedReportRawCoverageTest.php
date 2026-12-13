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
use Piwik\Common;
use Piwik\Config;
use Piwik\Db;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Remember;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\API\Request;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A saved report that is answered live from the raw data says under the table when raw data is missing for days of
 * its period; one read from the archive does not (the archive keeps the days it holds).
 *
 * @group FeinwerkDataExploration
 * @group FeinwerkDataExplorationRawCoverage
 */
class SavedReportRawCoverageTest extends IntegrationTestCase
{
    /** @var bool the raw data check fails (its cache answers with an error) */
    public static $checkFails = false;

    protected static function configureFixture($fixture)
    {
        parent::configureFixture($fixture);
        $fixture->extraTestEnvVars['loadRealTranslations'] = true;
    }

    public function provideContainerConfig()
    {
        return [
            'Piwik\\Access' => new FakeAccess(),
            RawDataCoverage::class => \Piwik\DI::factory(static function () {
                return new RawDataCoverage(self::$checkFails
                    ? new Remember(static function (): void {
                        throw new \RuntimeException('the check fails');
                    })
                    : null);
            }),
        ];
    }

    public function setUp(): void
    {
        parent::setUp();
        self::$checkFails = false;
        Fixture::loadAllTranslations();
        Fixture::createSuperUser(false);
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        for ($day = 1; $day <= 10; $day++) {
            $t = Fixture::getTracker(1, sprintf('2026-03-%02d 10:00:00', $day), true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.100.' . $day);
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        self::$checkFails = false;
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testLiveReportNamesTheMissingDays(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save();
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $this->assertEmpty($this->report($id, 'range', '2026-03-01,2026-03-10')->getMetadata('fwde_archived'), 'answered live');
        $message = (string) $this->view($id, 'range', '2026-03-01,2026-03-10')->config->show_header_message;
        $this->assertStringContainsString("Raw data is missing for 3 of the period's 10 days", $message);
        $this->assertStringStartsWith('<div class="alert alert-warning">', $message, 'the figures are too low: a warning');
        $this->assertStringContainsString('Mar 1, 2026', $message);
        $this->assertStringContainsString('Mar 3, 2026', $message);
    }

    /** an expanded row is a table of its own in the same report: the note stands once, above the first level */
    public function testAnExpandedRowRepeatsNoNote(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', ['fwdeDims' => 'browser,deviceType', 'fwdeMetrics' => 'nb_visits'], '', true);
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $this->assertStringContainsString('Raw data is missing', (string) $this->view($id, 'range', '2026-03-01,2026-03-10')->config->show_header_message);
        $sub = (int) $this->report($id, 'range', '2026-03-01,2026-03-10')->getFirstRow()->getIdSubDataTable();
        $this->assertGreaterThan(0, $sub);
        $nested = $this->view($id, 'range', '2026-03-01,2026-03-10', $sub);
        $this->assertSame('', (string) $nested->config->show_header_message);
        $this->assertSame('', (string) $nested->config->show_footer_message);
    }

    public function testLiveReportNamesTheDaysWhenEveryDayLacksRawData(): void
    {
        $t = Fixture::getTracker(1, '2026-03-02 12:00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.99');
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save();
        // 1 March without raw data, 2 March with one of its two visits
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-02 11:00:00');

        $message = (string) $this->view($id, 'range', '2026-03-01,2026-03-02')->config->show_header_message;
        $this->assertStringContainsString('Raw data is missing for this period (Mar 1, 2026; Mar 2, 2026 incomplete)', $message);
        $this->assertStringNotContainsString("of the period's", $message);
    }

    public function testLiveReportSaysWhenThereIsNoRawData(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save();
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-11 00:00:00');

        // an empty table: the note stands in its place, instead of Matomo's "There is no data for this report."
        $config = $this->view($id, 'range', '2026-03-01,2026-03-10')->config;
        $this->assertSame('', (string) $config->show_header_message);
        $message = (string) $config->no_data_message;
        $this->assertStringContainsString('There is no raw data for this period, so the table is empty.', $message);
        $this->assertStringNotContainsString('too low', $message);
    }

    public function testCompleteLivePeriodHasNoNote(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save();

        $this->assertSame('', (string) $this->view($id, 'range', '2026-03-01,2026-03-10')->config->show_header_message);
    }

    public function testArchivedMonthHasNoRawDataNote(): void
    {
        $id = $this->save();
        $this->archiveDays('2026-03-01', '2026-03-31');
        $this->archiveMonth('2026-03-15');
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $this->assertTrue((bool) $this->report($id, 'month', '2026-03-15')->getMetadata('fwde_archived'), 'read from the archive');
        $this->assertStringNotContainsString('Raw data', (string) $this->view($id, 'month', '2026-03-15')->config->show_header_message);
    }

    public function testAFailingCheckLeavesTheReportAsItIs(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save();
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');
        self::$checkFails = true;

        $view = $this->view($id, 'range', '2026-03-01,2026-03-10');
        $this->assertSame('', (string) $view->config->show_header_message);
        $this->assertCount(1, $this->report($id, 'range', '2026-03-01,2026-03-10')->getRows(), 'the report still answers');
    }

    private function save(): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits'], '', true);
    }

    /** Matomo's day archives of every plugin (the exploration's record only when it is saved before) */
    private function archiveDays(string $first, string $last): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => $first . ',' . $last]);
        Rules::setBrowserTriggerArchiving(false);
    }

    private function archiveMonth(string $date): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'month', 'date' => $date]);
        Rules::setBrowserTriggerArchiving(false);
    }

    private function deleteRaw(string $fromUtc, string $toUtc): void
    {
        $visit = Common::prefixTable('log_visit');
        $ids = Db::fetchAll('SELECT idvisit FROM ' . $visit . ' WHERE idsite = 1 AND visit_last_action_time >= ? AND visit_last_action_time < ?', [$fromUtc, $toUtc]);
        $this->assertNotEmpty($ids, 'the fixture has raw visits there');
        foreach ($ids as $row) {
            Db::query('DELETE FROM ' . Common::prefixTable('log_link_visit_action') . ' WHERE idvisit = ?', [$row['idvisit']]);
            Db::query('DELETE FROM ' . $visit . ' WHERE idvisit = ?', [$row['idvisit']]);
        }
    }

    private function report(int $id, string $period, string $date): \Piwik\DataTable
    {
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getSavedReport(1, $period, $date, $id);
    }

    private function view(int $id, string $period, string $date, int $idSubtable = 0): \Piwik\Plugin\ViewDataTable
    {
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        $params = ['idSite' => 1, 'period' => $period, 'date' => $date, 'idSaved' => $id];
        if ($idSubtable > 0) {
            $params['idSubtable'] = $idSubtable;
        }
        $_GET = array_merge($_GET, $params);
        try {
            $view = \Piwik\ViewDataTable\Factory::build('table', 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true);
            // the notes come with the data
            $view->render();
            return $view;
        } finally {
            foreach (['period', 'date', 'idSaved', 'idSubtable'] as $key) {
                unset($_GET[$key]);
            }
        }
    }
}
