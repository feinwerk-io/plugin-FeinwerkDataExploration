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
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\SavedReportNotes;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A saved report of up to 31 days on a website with many visits: computing it live from the raw data can take longer
 * than the time limit (a month with unique visitors always ran live, as did a period the archive did not cover
 * completely). Over the archive threshold (archiveVisits) the archive answers when it holds any day of the period, and
 * a live run that is refused falls back to the archive instead of an error.
 *
 * @group FeinwerkDataExploration
 */
class SavedReportLargePeriodTest extends IntegrationTestCase
{
    /** metrics of an exploration that reads actions (pageviews), so the archive threshold applies to it */
    private const READS_ACTIONS = 'nb_visits,nb_uniq_visitors,nb_pageviews';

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

    /** an exploration that reads actions (here pageviews) reads the archive above the archive threshold */
    public function testAMonthWithUniqueVisitorsOverTheThresholdReadsTheArchive(): void
    {
        $id = $this->save(self::READS_ACTIONS);
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'), 'read from the archive');
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
        $this->assertSame(['nb_uniq_visitors'], $table->getMetadata('fwde_left_out'));
        $this->assertFalse($this->hasColumn($table, 'nb_uniq_visitors'), 'the archive cannot add up unique visitors');
    }

    /**
     * a saved chart whose chart metric the archive leaves out (unique visitors over a month) shows the exploration's
     * other metrics, not the visits Matomo's chart falls back to without a metric
     */
    public function testAChartWhoseMetricTheArchiveLeavesOutShowsTheOtherMetrics(): void
    {
        $id = $this->saveState(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_uniq_visitors,nb_pageviews', 'fwdeView' => 'chart',
            'fwdeChart' => 'nb_uniq_visitors']);
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        foreach (['graphVerticalBar', 'graphPie'] as $type) {
            $view = $this->view($id, $type);
            $this->assertSame(['nb_pageviews'], array_values(array_diff((array) $view->config->columns_to_display, ['label'])), $type);
        }
    }

    /**
     * an exploration that reads no actions (visit dimensions, visit and goal metrics) stays live over the archive
     * threshold up to the largest number of visits, as before: it keeps its unique visitors
     */
    public function testAnExplorationOfVisitsOverTheThresholdStaysLive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $table = $this->report($id);
        $this->assertEmpty($table->getMetadata('fwde_archived'), 'answered live');
        $this->assertSame(9, $this->sum($table, 'nb_uniq_visitors'));
    }

    /** over the largest number of visits a live run would be refused: such an exploration reads the archive at once */
    public function testAnExplorationOfVisitsOverTheLargestNumberOfVisitsReadsTheArchive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5, 5);
        self::$slotTries = 0;

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
        $this->assertSame(0, self::$slotTries, 'no live run tried first');
    }

    /**
     * a saved segment on actions (page URL) makes Matomo join the actions to every visit of the live query: the
     * exploration reads actions, so the archive threshold applies
     */
    public function testASavedSegmentOnActionsKeepsTheThreshold(): void
    {
        $id = $this->saveState(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,nb_uniq_visitors'], 'pageUrl=@example.com');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $this->assertTrue((bool) $this->report($id)->getMetadata('fwde_archived'));
    }

    /** a saved segment on the visit alone (the browser) keeps the exploration about visits: it stays live */
    public function testASavedSegmentOnTheVisitStaysLive(): void
    {
        $id = $this->saveState(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,nb_uniq_visitors'], 'browserCode!=XX');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $this->assertEmpty($this->report($id)->getMetadata('fwde_archived'), 'answered live');
    }

    /** a pivot about actions makes the exploration read actions: the archive threshold applies */
    public function testAPivotAboutActionsKeepsTheThreshold(): void
    {
        $id = $this->saveState(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,nb_uniq_visitors', 'fwdePivot' => 'pageTitle', 'fwdePivotLimit' => '3']);
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $this->assertTrue((bool) $this->report($id)->getMetadata('fwde_archived'));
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

    /** with the archive threshold switched off (0) saved reports run live as before; a refused run still falls back */
    public function testWithTheArchiveThresholdOffAMonthWithUniqueVisitorsStaysLive(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(0);

        $table = $this->report($id);
        $this->assertFalse((bool) $table->getMetadata('fwde_archived'));
        $this->assertSame(9, $this->sum($table, 'nb_uniq_visitors'));
    }

    /**
     * switching longer periods off on the exploration page keeps the archive threshold of saved reports: a large month
     * still reads the archive instead of running into the time limit
     */
    public function testWithLongerPeriodsOffAMonthOverTheArchiveThresholdReadsTheArchive(): void
    {
        $id = $this->save(self::READS_ACTIONS);
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5, longPeriodVisits: 0);

        $table = $this->report($id);
        $this->assertTrue((bool) $table->getMetadata('fwde_archived'), 'read from the archive');
        $this->assertSame(10, $this->sum($table, 'nb_visits'));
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

    /**
     * a flat report (Matomo's scheduled e-mails ask flat=1 for a date inside the period) loads each row's next level
     * with the period's first day as its date: it still follows the source that answered the first level
     */
    public function testAFlatReportOfADateInsideThePeriodFollowsTheArchiveOnEveryLevel(): void
    {
        $this->archive('2026-03-06', '2026-03-10', false);
        $id = $this->save('nb_visits', 'browser,deviceType');
        $this->archive('2026-03-01', '2026-03-05');
        $this->limits(100);
        self::$slotsTaken = true;
        Cache::getTransientCache()->flushAll();

        $flat = Request::processRequest('FeinwerkDataExploration.getSavedReport', [
            'idSite' => 1, 'period' => 'month', 'date' => '2026-03-15', 'idSaved' => $id, 'flat' => 1, 'format' => 'original',
        ]);
        $this->assertGreaterThan(0, $flat->getRowsCount());
        $this->assertSame(5, $this->sum($flat, 'nb_visits'), 'the archive\'s five days, on every row of the flat report');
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

    /**
     * right after saving (the one-click "show it in the menu and open its report" leads there at once) a period over
     * the longest one with more visits than longer periods allow reads the archive, which holds none of its days yet:
     * the report says its history is being prepared, as the manage list does, instead of only "0 of the period's days"
     */
    public function testAFreshExplorationOverTheLongestPeriodSaysItsHistoryIsBeingPrepared(): void
    {
        $this->archive('2026-03-01', '2026-03-31');
        $id = $this->save('nb_visits');
        Cache::getTransientCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(maxDays: 7, longPeriodVisits: 1);
        });

        $header = (string) $this->view($id)->config->show_header_message;
        $this->assertStringContainsString(Piwik::translate('FeinwerkDataExploration_ArchiveHistoryPending'), $header);
        $this->assertStringContainsString("holds 0 of the period's", $header, 'with the coverage it explains');
        // the figures lack days: a warning in Matomo's yellow alert; that the history is being built is information,
        // in Matomo's info alert (the plain header message is light grey, too faint to read)
        // (preg_match: PHPUnit 8.5, Matomo 5's runner, has no assertMatchesRegularExpression)
        $this->assertSame(1, preg_match('#^<div class="alert alert-info">[^<]*'
            . preg_quote(Piwik::translate('FeinwerkDataExploration_ArchiveHistoryPending'), '#')
            . '[^<]*</div><div class="alert alert-warning">[^<]*holds 0 of the period\'s[^<]*</div>$#', $header), $header);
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

    /** a widget waits about 20 seconds for a slot (four tries a second on each of the two slots), not 65 */
    public function testAWidgetWaitsAboutTwentySecondsForASlot(): void
    {
        // not archived: no fallback to the archive, whose day builds would try the slots too
        Config::getInstance()->FeinwerkDataExploration = ['archive_reports' => 0];
        $id = $this->save('nb_visits');
        self::$slotsTaken = true;
        self::$slotTries = 0;
        try {
            $this->report($id);
            $this->fail('expected busy');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorBusy', $e->getTranslationKey());
        }
        $this->assertSame(2 * (1 + 20 * 4), self::$slotTries);
    }

    /** the report's call has a budget of twice the time limit, its wait for a slot included */
    public function testAWidgetsWaitEndsWithItsBudget(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_reports' => 0];
        $id = $this->save('nb_visits');
        Cache::getTransientCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            // 10 seconds in all: 8 whole seconds of waiting, one left for a statement
            $limits = new Limits(timeoutSeconds: 5);
        });
        self::$slotsTaken = true;
        self::$slotTries = 0;
        try {
            $this->report($id);
            $this->fail('expected busy');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorBusy', $e->getTranslationKey());
        }
        $this->assertSame(2 * (1 + 8 * 4), self::$slotTries);
    }

    public function testTheViewNamesTheLeftOutColumnAndDropsIt(): void
    {
        $id = $this->save(self::READS_ACTIONS);
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(5);

        $view = $this->view($id);
        $this->assertNotContains('nb_uniq_visitors', $view->config->columns_to_display);
        $message = (string) $view->config->show_footer_message;
        $this->assertStringContainsString('The metric "Unique visitors with this action" cannot be added up across days', $message);
        $this->assertStringContainsString('The metric "Unique visitors with this action (daily sum)" adds up the days instead.', $message);
    }

    /** the coverage stands above the table, with the days the archive lacks */
    public function testTheViewSaysHowManyDaysTheArchiveHoldsAndWhichAreMissing(): void
    {
        $id = $this->incomplete();
        $this->limits(5);

        $view = $this->view($id);
        $message = (string) $view->config->show_header_message;
        $this->assertStringContainsString("This report holds 5 of the period's 10 days with visits; missing: Mar 6, 2026 to Mar 10, 2026.", $message);
        $this->assertStringNotContainsString('Raw data', $message);
        $this->assertStringNotContainsString('This report holds', (string) $view->config->show_footer_message);
    }

    /** many separate runs of missing days are counted, not listed */
    public function testMoreThanThreeRunsAreNotListed(): void
    {
        $runs = [['2026-03-01', '2026-03-01'], ['2026-03-03', '2026-03-03'], ['2026-03-05', '2026-03-06']];
        $this->assertSame('Mar 1, 2026; Mar 3, 2026; Mar 5, 2026 to Mar 6, 2026', SavedReportNotes::missingDaysText($runs));
        $this->assertSame('', SavedReportNotes::missingDaysText(array_merge($runs, [['2026-03-09', '2026-03-09']])));
        $this->assertSame('', SavedReportNotes::missingDaysText([]));
    }

    public function testALiveViewKeepsItsColumnsAndHasNoArchiveNote(): void
    {
        $id = $this->save('nb_visits,nb_uniq_visitors');
        $this->archive('2026-03-01', '2026-03-31');
        $this->limits(100);

        $view = $this->view($id);
        $this->assertContains('nb_uniq_visitors', $view->config->columns_to_display);
        $this->assertSame('', (string) $view->config->show_footer_message);
        $this->assertSame('', (string) $view->config->show_header_message);
    }

    /** days 6 to 10 archived before the exploration exists, 1 to 5 after: the archive holds 5 of 10 days with visits */
    private function incomplete(): int
    {
        $this->archive('2026-03-06', '2026-03-10', false);
        // pageviews: an exploration that reads actions, which has the archive threshold
        $id = $this->save('nb_visits,nb_pageviews');
        $this->archive('2026-03-01', '2026-03-05', false);
        $this->archiveMonth();
        return $id;
    }

    private function save(string $metrics, string $dimensions = 'browser'): int
    {
        return $this->saveState(['fwdeDims' => $dimensions, 'fwdeMetrics' => $metrics]);
    }

    private function saveState(array $state, string $segment = ''): int
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', $state, $segment, true);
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

    /** the visits above which saved reports read the archive, the largest number of visits and longer periods */
    private function limits(int $archiveVisits, int $maxVisits = 2000000, int $longPeriodVisits = 200000): void
    {
        Cache::getTransientCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) use ($archiveVisits, $maxVisits, $longPeriodVisits) {
            $limits = new Limits(maxVisits: $maxVisits, longPeriodVisits: $longPeriodVisits, archiveVisits: $archiveVisits);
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
    private function view(int $id, string $type = 'table'): \Piwik\Plugin\ViewDataTable
    {
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        $params = ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15', 'idSaved' => $id];
        $_GET = array_merge($_GET, $params);
        try {
            $view = \Piwik\ViewDataTable\Factory::build($type, 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true);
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
