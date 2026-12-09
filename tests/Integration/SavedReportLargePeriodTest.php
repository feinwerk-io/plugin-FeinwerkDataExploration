<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\API\Request;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Concurrency\LockBackend;
use Piwik\Config;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\Date;
use Piwik\Db;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ConcurrencyGate;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A saved report of up to 31 days on a website with many visits: computing it live from the raw data can take longer
 * than the time limit (a month with unique visitors always ran live, as did a period the archive did not cover
 * completely). Over the visit threshold of longer periods the archive answers when it holds any day of the period, and
 * a live run that is refused falls back to the archive instead of an error.
 *
 * @group FeinwerkDataExploration
 */
class SavedReportLargePeriodTest extends IntegrationTestCase
{
    /** @var bool every exploration slot is taken (the live run is refused as busy, at once) */
    public static $slotsTaken = false;

    /** @var int tries to take a slot, i.e. live runs started */
    public static $slotTries = 0;

    protected static function configureFixture($fixture)
    {
        parent::configureFixture($fixture);
        $fixture->extraTestEnvVars['loadRealTranslations'] = true;
    }

    public function provideContainerConfig()
    {
        return [
            'Piwik\\Access' => new FakeAccess(),
            // the container keeps one gate: its slots ask the flag on every try
            ConcurrencyGate::class => \Piwik\DI::factory(static function () {
                return new ConcurrencyGate(self::slots(), static function (): void {
                });
            }),
        ];
    }

    public function setUp(): void
    {
        parent::setUp();
        self::$slotsTaken = false;
        self::$slotTries = 0;
        Fixture::loadAllTranslations();
        Fixture::createSuperUser(false);
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        // one visit on each of 1 to 10 March, by the same visitor on 1 and 2 March: 10 visits, 9 unique visitors
        for ($day = 1; $day <= 10; $day++) {
            $t = Fixture::getTracker(1, sprintf('2026-03-%02d 10:00:00', $day), true, true);
            $t->setVisitorId($day <= 2 ? '1111111111111111' : sprintf('%016d', $day));
            $t->setIp('198.51.100.' . $day);
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        self::$slotsTaken = false;
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testAMonthWithUniqueVisitorsOverTheThresholdReadsTheArchive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'), 'read from the archive');
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
        $this->assertSame(['nb_uniq_visitors'], $table->getMetadata('fwde_left_out'));
        $this->assertFalse($this->hasColumn($table, 'nb_uniq_visitors'), 'the archive cannot add up unique visitors');
    }

    /** a website under the threshold runs live as before, without reading (or, by the browser, building) the archive */
    public function testASmallWebsiteRunsLiveWithoutTouchingTheArchive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->limits(100);
        Rules::setBrowserTriggerArchiving(true);
        try {
            $table = $this->report($id);
        } finally {
            Rules::setBrowserTriggerArchiving(false);
        }
        $this->assertFalse((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(9, $this->sum($table, 'nb_uniq_visitors'));
        $this->assertSame(0, $this->explorationArchiveRows(), 'no day archived for a coverage check');
    }

    /** with longer periods switched off (0) there is no threshold: saved reports run live as before */
    public function testWithLongerPeriodsOffAMonthWithUniqueVisitorsStaysLive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(0);

        $table = $this->report($id);
        $this->assertFalse((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(9, $this->sum($table, 'nb_uniq_visitors'));
    }

    public function testUnderTheThresholdAMonthWithUniqueVisitorsStaysLive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(100);

        $table = $this->report($id);
        $this->assertEmpty($table->getMetadata('fwde_archived'), 'answered live');
        $this->assertSame(9, $this->sum($table, 'nb_uniq_visitors'));
    }

    public function testAnIncompleteMonthOverTheThresholdReadsWhatTheArchiveHolds(): void
    {
        $id = $this->incomplete();
        $this->limits(5);

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame([5, 10], $table->getMetadata('fwde_archive_coverage'));
        $this->assertSame(5, $this->sum($table, 'nb_visits'), 'the days the archive holds');
    }

    public function testNothingArchivedYetStillTriesLive(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        $this->limits(5);

        $table = $this->report($id);
        $this->assertEmpty($table->getMetadata('fwde_archived'), 'nothing to read: live as before');
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
    }

    public function testARefusedLiveRunFallsBackToTheArchive(): void
    {
        $id = $this->incomplete();
        $this->limits(100);
        self::$slotsTaken = true;

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'), 'the archive answers instead of an error');
        $this->assertSame([5, 10], $table->getMetadata('fwde_archive_coverage'));
        $this->assertSame(5, $this->sum($table, 'nb_visits'));
    }

    public function testARefusedLiveRunWithUniqueVisitorsLeavesThemOut(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(100);
        self::$slotsTaken = true;

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(['nb_uniq_visitors'], $table->getMetadata('fwde_left_out'));
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
    }

    /** a refused live run is not tried again while its result would still be fresh: the archive answers at once */
    public function testARefusedLiveRunIsNotRetriedForTheNextRequest(): void
    {
        $id = $this->incomplete();
        $this->limits(100);
        self::$slotsTaken = true;
        $this->assertTrue((bool) $this->report($id)->getMetadata('fwde_archived'));

        self::$slotTries = 0;
        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(0, self::$slotTries, 'no second wait for a slot or the time limit');
    }

    /** the rows below a row read from the archive come from the archive too, also when a live run would now succeed */
    public function testRowsBelowAnArchivedFirstLevelComeFromTheArchive(): void
    {
        $this->archive('2026-03-06', '2026-03-10', false);
        $id = $this->save('nb_visits', 'browser,deviceType');
        $this->archive('2026-03-01', '2026-03-05');
        $this->limits(100);
        self::$slotsTaken = true;
        $first = $this->report($id);
        $this->assertTrue((bool) $first->getMetadata('fwde_archived'));
        $idSubtable = (int) $first->getFirstRow()->getIdSubDataTable();
        $this->assertGreaterThan(0, $idSubtable);

        self::$slotsTaken = false;
        Cache::getTransientCache()->flushAll();
        $rows = API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id, '', $idSubtable);
        $this->assertTrue((bool) $rows->getMetadata('fwde_archived'), 'the archive\'s sub table id is read in the archive');
        $this->assertSame($this->sum($first, 'nb_visits'), $this->sum($rows, 'nb_visits'));
    }

    /** a row's next level asked live is never answered with an empty table from the archive, whose ids differ */
    public function testRowsBelowALiveFirstLevelAreNotTakenFromTheArchive(): void
    {
        $this->archive('2026-03-06', '2026-03-10', false);
        $id = $this->save('nb_visits', 'browser,deviceType');
        $this->archive('2026-03-01', '2026-03-05');
        $this->limits(100);
        $first = $this->report($id);
        $this->assertFalse((bool) $first->getMetadata('fwde_archived'));
        $idSubtable = (int) $first->getFirstRow()->getIdSubDataTable();

        // the live result has expired and the instance is busy now
        Cache::getLazyCache()->flushAll();
        Cache::getTransientCache()->flushAll();
        self::$slotsTaken = true;
        try {
            API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id, '', $idSubtable);
            $this->fail('a busy instance is reported, not an empty level');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorBusy', $e->getTranslationKey());
        }
    }

    /**
     * Matomo's e-mails, PDFs and Email Reports Pro (API.getProcessedReport) show no column of zeros for the unique
     * visitors the archive leaves out: Matomo itself drops them from reports with a dimension outside a day
     */
    public function testProcessedReportsLeaveOutTheColumnTheArchiveCannotAddUp(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);
        Cache::getTransientCache()->flushAll();

        $report = Request::processRequest('API.getProcessedReport', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15',
            'apiModule' => 'FeinwerkDataExploration', 'apiAction' => 'getSavedReport', 'apiParameters' => ['idSaved' => $id]]);
        $this->assertArrayHasKey('nb_visits', $report['columns']);
        $this->assertArrayNotHasKey('nb_uniq_visitors', $report['columns'], 'no column of zeros');
        $this->assertArrayNotHasKey('nb_uniq_visitors', $report['metadata']['metrics']);
    }

    public function testATooLargePeriodWithNothingArchivedSaysTheReportIsNotArchivedYet(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        // the history reaches March, whatever today is
        Config::getInstance()->FeinwerkDataExploration = ['archive_history_months' => 1200];
        // the live run's cost check refuses the period (more visits than allowed), as a time limit would stop it
        $this->limits(100, 5);

        try {
            $this->report($id);
            $this->fail('expected the not archived yet message');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ArchiveNotReady', $e->getTranslationKey());
        }
    }

    /**
     * a segment of the request that Matomo does not archive on request (its real-time segments switched off) never gets
     * archived figures: the refusal stays as it was
     */
    public function testATooLargePeriodWithARequestSegmentKeepsItsRefusal(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        Config::getInstance()->FeinwerkDataExploration = ['archive_history_months' => 1200];
        Config::getInstance()->General['browser_archiving_disabled_enforce'] = 1;
        $this->limits(100, 5);

        try {
            API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id, 'browserCode==FF');
            $this->fail('expected the refusal');
        } catch (ExplorationException $e) {
            $this->assertStringStartsWith('FeinwerkDataExploration_ErrorTooManyVisits', $e->getTranslationKey());
        }
    }

    /** a period before the history Matomo's archiving builds never gets its figures: the refusal stays as it was */
    public function testATooLargePeriodBeforeTheHistoryKeepsItsRefusal(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        // no history: only periods from today on are archived from now
        Config::getInstance()->FeinwerkDataExploration = ['archive_history_months' => 0];
        $this->limits(100, 5);

        try {
            $this->report($id);
            $this->fail('expected the refusal');
        } catch (ExplorationException $e) {
            $this->assertStringStartsWith('FeinwerkDataExploration_ErrorTooManyVisits', $e->getTranslationKey());
        }
    }

    public function testBusyWithNothingArchivedKeepsTheBusyMessage(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        $this->limits(100);
        self::$slotsTaken = true;

        try {
            $this->report($id);
            $this->fail('expected busy');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorBusy', $e->getTranslationKey());
        }
    }

    public function testTheViewNamesTheLeftOutColumnAndDropsIt(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $view = $this->view($id);
        $this->assertNotContains('nb_uniq_visitors', $view->config->columns_to_display);
        $message = (string) $view->config->show_footer_message;
        $this->assertStringContainsString('The metric "Unique visitors" cannot be added up across days', $message);
        $this->assertStringContainsString('The metric "Unique visitors (daily sum)" adds up the days instead.', $message);
    }

    public function testTheViewSaysHowManyDaysTheArchiveHolds(): void
    {
        $id = $this->incomplete();
        $this->limits(5);

        $message = (string) $this->view($id)->config->show_footer_message;
        $this->assertStringContainsString("This report holds 5 of the period's 10 days with visits.", $message);
        $this->assertStringNotContainsString('Raw data', $message);
    }

    public function testALiveViewKeepsItsColumnsAndHasNoArchiveNote(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(100);

        $view = $this->view($id);
        $this->assertContains('nb_uniq_visitors', $view->config->columns_to_display);
        $this->assertSame('', (string) $view->config->show_footer_message);
    }

    /** days 6 to 10 archived before the exploration exists, 1 to 5 after: the archive holds 5 of 10 days with visits */
    private function incomplete(): int
    {
        $this->archive('2026-03-06', '2026-03-10', false);
        $id = $this->save('nb_visits');
        $this->archive('2026-03-01', '2026-03-05', false);
        $this->archiveMonth();
        return $id;
    }

    private function save(string $metrics, string $dimensions = 'browser'): int
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', ['fwdeDims' => $dimensions, 'fwdeMetrics' => $metrics], '', true);
        // the archived explorations are listed once per request: days archived from now on build this one's record
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        return $id;
    }

    /** Matomo's archives of the days (and the month), as core:archive leaves them; browser archiving off afterwards */
    private function archive(string $first, string $last, bool $month = true): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => $first . ',' . $last]);
        Rules::setBrowserTriggerArchiving(false);
        if ($month) {
            $this->archiveMonth();
        }
    }

    private function archiveMonth(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15']);
        Rules::setBrowserTriggerArchiving(false);
    }

    /** the visit threshold of longer periods (and of large saved reports) */
    private function limits(int $longPeriodVisits, int $maxVisits = 2000000): void
    {
        Cache::getTransientCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) use ($longPeriodVisits, $maxVisits) {
            $limits = new Limits(maxVisits: $maxVisits, longPeriodVisits: $longPeriodVisits);
        });
    }

    /** the exploration's archive rows of March (markers and records) */
    private function explorationArchiveRows(): int
    {
        $count = 0;
        foreach ([ArchiveTableCreator::getNumericTable(Date::factory('2026-03-01')), ArchiveTableCreator::getBlobTable(Date::factory('2026-03-01'))] as $table) {
            try {
                $count += (int) Db::fetchOne('SELECT COUNT(*) FROM ' . $table . " WHERE name LIKE 'FeinwerkDataExploration\\_%'");
            } catch (\Throwable $e) {
                // no such table: nothing archived
            }
        }
        return $count;
    }

    private function report(int $id): \Piwik\DataTable
    {
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id);
    }

    private function sum(\Piwik\DataTable $table, string $column): int
    {
        $sum = 0;
        foreach ($table->getRows() as $row) {
            $sum += (int) $row->getColumn($column);
        }
        return $sum;
    }

    private function hasColumn(\Piwik\DataTable $table, string $column): bool
    {
        foreach ($table->getRows() as $row) {
            $value = $row->getColumn($column);
            if ($value !== false && $value !== null) {
                return true;
            }
        }
        return false;
    }

    /** the report's view after rendering (its notes come with the data) */
    private function view(int $id): \Piwik\Plugin\ViewDataTable
    {
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        $params = ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15', 'idSaved' => $id];
        $_GET = array_merge($_GET, $params);
        try {
            $view = \Piwik\ViewDataTable\Factory::build('table', 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true);
            $view->render();
            return $view;
        } finally {
            foreach (['period', 'date', 'idSaved'] as $key) {
                unset($_GET[$key]);
            }
        }
    }

    /** slots in memory, all taken while $slotsTaken */
    private static function slots(): LockBackend
    {
        return new class () implements LockBackend {
            /** @var array<string, string> */
            private array $store = [];

            public function getKeysMatchingPattern($pattern)
            {
                return array_keys($this->store);
            }

            public function setIfNotExists($lockKey, $lockValue, $ttlInSeconds)
            {
                SavedReportLargePeriodTest::$slotTries++;
                if (SavedReportLargePeriodTest::$slotsTaken || isset($this->store[$lockKey])) {
                    return false;
                }
                $this->store[$lockKey] = (string) $lockValue;
                return true;
            }

            public function get($lockKey)
            {
                return $this->store[$lockKey] ?? null;
            }

            public function deleteIfKeyHasValue($lockKey, $lockValue)
            {
                unset($this->store[$lockKey]);
                return true;
            }

            public function expireIfKeyHasValue($lockKey, $lockValue, $ttlInSeconds)
            {
                return isset($this->store[$lockKey]);
            }

            public function keyExists($key)
            {
                return isset($this->store[$key]);
            }
        };
    }
}
