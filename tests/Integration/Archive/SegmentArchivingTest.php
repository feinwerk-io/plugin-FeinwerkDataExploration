<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Archive;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Config;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Db;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportUnavailable;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\API\Request;
use Piwik\Segment;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Saved reports viewed with a segment: Matomo archives a segment it does not pre-process when someone views it, and it
 * archives this plugin as a whole, so one report viewed with such a segment would build every archived exploration of
 * the website for it, inside the request. The archive holds a segment only where core:archive builds it
 * (archive_segments = 1 and a segment Matomo pre-processes); any other segment is answered live up to the plugin's days
 * and refused for longer periods, and nothing is archived for it.
 *
 * @group FeinwerkDataExploration
 */
class SegmentArchivingTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0';
    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
    private const AD_HOC = 'browserCode!=XX';
    private const PRE_PROCESSED = 'browserCode==FF';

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
        Config::getInstance()->Segments = ['Segments' => [self::PRE_PROCESSED]];
        Cache::flushAll();
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        foreach ([[self::FIREFOX, '2026-03-10 10:00:00'], [self::FIREFOX, '2026-03-27 10:00:00'], [self::CHROME, '2026-03-28 10:00:00']] as $n => [$ua, $time]) {
            $t = Fixture::getTracker(1, $time, true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.100.' . ($n + 1));
            $t->setUserAgent($ua);
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        Config::getInstance()->FeinwerkDataExploration = [];
        Config::getInstance()->Segments = ['Segments' => []];
        parent::tearDown();
    }

    public function testAReportViewedWithASegmentNotPreProcessedIsLiveAndArchivesNothing(): void
    {
        $browsers = $this->save('Browsers', 'browser');
        $this->save('Devices', 'deviceType');
        $this->assertTrue(Rules::isBrowserTriggerEnabled(), 'the harness archives on request, as a Matomo without cron');

        $month = $this->report($browsers, 'month', '2026-03-15', self::AD_HOC);
        $this->assertEmpty($month->getMetadata('fwde_archived'), 'answered live');
        $this->assertEquals(2, $month->getRowFromLabel('Firefox')->getColumn('nb_visits'));
        $this->assertEquals(1, $month->getRowFromLabel('Chrome')->getColumn('nb_visits'));
        $this->assertSame(0, $this->archivesFor(self::AD_HOC), 'no archive of the plugin for the segment');
        $this->assertSame(0, $this->recordsFor(self::AD_HOC), 'none of the explorations built for it');

        // the same report without a segment still reads the archive
        $this->assertTrue((bool) $this->report($browsers, 'month', '2026-03-15')->getMetadata('fwde_archived'));
    }

    /**
     * A long period with a segment the archive does not hold runs live as on the page while it has few visits, and
     * builds nothing; with longer periods switched off it is refused, and the message says what to do.
     */
    public function testALongPeriodWithASegmentNotPreProcessedIsLiveOrRefused(): void
    {
        $browsers = $this->save('Browsers', 'browser');
        $year = $this->report($browsers, 'year', '2026-03-15', self::AD_HOC);
        $this->assertEmpty($year->getMetadata('fwde_archived'), 'answered live');
        $this->assertEquals(2, $year->getRowFromLabel('Firefox')->getColumn('nb_visits'));
        $this->assertSame(0, $this->archivesFor(self::AD_HOC));
        $this->assertSame(0, $this->recordsFor(self::AD_HOC));

        $this->longPeriodsOff();
        try {
            $this->report($browsers, 'year', '2026-03-15', self::AD_HOC);
            $this->fail('expected a refusal');
        } catch (SavedReportUnavailable $e) {
            $this->assertSame('FeinwerkDataExploration_ArchiveNotForSegment', $e->getTranslationKey());
            $this->assertSame(400, $e->getCode());
            // the message says what to do
            $this->assertStringContainsString('Choose a shorter period', $e->getMessage());
            $this->assertStringContainsString('31', $e->getMessage());
        }
        $this->assertSame(0, $this->archivesFor(self::AD_HOC));
        $this->assertSame(0, $this->recordsFor(self::AD_HOC));
        // without the segment the year is answered from the archive as before
        $this->assertTrue((bool) $this->report($browsers, 'year', '2026-03-15')->getMetadata('fwde_archived'));
    }

    /** archive_segments = 1: core:archive builds the pre-processed segments, so their reports read the archive as before */
    public function testAPreProcessedSegmentWithArchiveSegmentsReadsTheArchive(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_segments' => 1];
        $browsers = $this->save('Browsers', 'browser');

        $month = $this->report($browsers, 'month', '2026-03-15', self::PRE_PROCESSED);
        $this->assertTrue((bool) $month->getMetadata('fwde_archived'));
        $this->assertSame(['Firefox'], $month->getColumn('label'));
        $this->assertEquals(2, $month->getRowFromLabel('Firefox')->getColumn('nb_visits'));
        $this->assertTrue((bool) $this->report($browsers, 'year', '2026-03-15', self::PRE_PROCESSED)->getMetadata('fwde_archived'));

        // a segment not pre-processed stays live, also with archive_segments = 1
        $this->assertEmpty($this->report($browsers, 'month', '2026-03-15', self::AD_HOC)->getMetadata('fwde_archived'));
        $this->assertSame(0, $this->recordsFor(self::AD_HOC));
    }

    /** the exploration's own choice: archived for the pre-processed segments, next to one that is not */
    public function testAChosenExplorationReadsTheArchiveForAPreProcessedSegment(): void
    {
        $chosen = $this->save('Browsers', 'browser', ['fwdeArchiveSegments' => '1']);
        $other = $this->save('Devices', 'deviceType');

        $month = $this->report($chosen, 'month', '2026-03-15', self::PRE_PROCESSED);
        $this->assertTrue((bool) $month->getMetadata('fwde_archived'));
        $this->assertEquals(2, $month->getRowFromLabel('Firefox')->getColumn('nb_visits'));
        $records = $this->recordsFor(self::PRE_PROCESSED);
        $this->assertGreaterThan(0, $records);

        $this->assertEmpty($this->report($other, 'month', '2026-03-15', self::PRE_PROCESSED)->getMetadata('fwde_archived'));
        $this->assertSame($records, $this->recordsFor(self::PRE_PROCESSED), 'the other exploration is not built');
        // a segment Matomo does not pre-process stays live
        $this->assertEmpty($this->report($chosen, 'month', '2026-03-15', self::AD_HOC)->getMetadata('fwde_archived'));
        $this->assertSame(0, $this->recordsFor(self::AD_HOC));
    }

    /** archive_segments = 0: the host forbids it, whatever the exploration's choice */
    public function testTheHostCanForbidSegments(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_segments' => 0];
        $chosen = $this->save('Browsers', 'browser', ['fwdeArchiveSegments' => '1']);
        $this->assertEmpty($this->report($chosen, 'month', '2026-03-15', self::PRE_PROCESSED)->getMetadata('fwde_archived'));
        $this->assertSame(0, $this->recordsFor(self::PRE_PROCESSED));
    }

    /**
     * A day the segment's archive counts no visits for is checked in the raw data with the segment: Chrome's day has
     * raw visits, but none of Firefox, so a Firefox month is complete with its two days (it counted three, the report
     * went live for a short period and named a missing day for a long one).
     */
    public function testCoverageOfASegmentCountsOnlyTheSegmentsDays(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_segments' => 1];
        $browsers = $this->save('Browsers', 'browser');
        $archived = ArchivedExplorations::cachedFind(1, $browsers, ArchiveSettings::fromConfig());
        $reader = new ArchivedReportReader();
        $this->assertSame([2, 2, 0], $reader->coverage($archived, 'month', '2026-03-15', self::PRE_PROCESSED));
        $this->assertSame([], $reader->missingRanges($archived, 'month', '2026-03-15', self::PRE_PROCESSED));
        // without the segment all three days count, read from the same request
        $this->assertSame([3, 3, 0], $reader->coverage($archived, 'month', '2026-03-15', ''));
        // a segment on the actions (Matomo joins the action tables for it): no visit has such a page, so no day of
        // the raw data counts for it either
        $this->assertSame([0, 0, 0], $reader->coverage($archived, 'month', '2026-03-15', 'pageTitle==Nothing'));
        $this->assertSame([0, 3, 0], $reader->coverage($archived, 'month', '2026-03-15', 'pageTitle==Home'));
    }

    /**
     * Without archive_segments core:archive does not build the plugin for a pre-processed segment, so its reports do
     * not read an archive for it; and Matomo's archive of all plugins for that segment (built when someone views any
     * report with it) leaves the explorations out instead of building every one of them.
     */
    public function testAPreProcessedSegmentWithoutArchiveSegmentsIsLiveAndNotBuilt(): void
    {
        $browsers = $this->save('Browsers', 'browser');

        Archive::build(1, 'day', '2026-03-27', self::PRE_PROCESSED)->getNumeric('nb_visits');
        $this->assertGreaterThan(0, $this->archivesFor(self::PRE_PROCESSED), "Matomo archived all plugins for the segment");
        $this->assertSame(0, $this->recordsFor(self::PRE_PROCESSED), 'without the explorations');

        $month = $this->report($browsers, 'month', '2026-03-15', self::PRE_PROCESSED);
        $this->assertEmpty($month->getMetadata('fwde_archived'));
        $this->assertEquals(2, $month->getRowFromLabel('Firefox')->getColumn('nb_visits'));
        $this->assertSame(0, $this->recordsFor(self::PRE_PROCESSED));
        $this->assertEmpty($this->report($browsers, 'year', '2026-03-15', self::PRE_PROCESSED)->getMetadata('fwde_archived'));
        $this->assertSame(0, $this->recordsFor(self::PRE_PROCESSED));
        $this->longPeriodsOff();
        try {
            $this->report($browsers, 'year', '2026-03-15', self::PRE_PROCESSED);
            $this->fail('expected a refusal');
        } catch (SavedReportUnavailable $e) {
            $this->assertSame('FeinwerkDataExploration_ArchiveNotForSegment', $e->getTranslationKey());
        }
    }

    private function longPeriodsOff(): void
    {
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(longPeriodVisits: 0);
        });
    }

    /**
     * Days the segment has no archive for (archiving left to core:archive, which has not run): the raw data is asked
     * with the segment, so the segment's own days count (a check that found none would call the month complete)
     */
    public function testTheRawCheckFindsTheSegmentsVisitsOnDaysNotArchived(): void
    {
        $reader = new ArchivedReportReader();
        $archived = ArchivedExplorations::cachedFind(1, $this->save('Browsers', 'browser'), ArchiveSettings::fromConfig());
        $this->withoutBrowserArchiving(function () use ($reader, $archived): void {
            $this->assertSame([0, 2, 0], $reader->coverage($archived, 'month', '2026-03-15', self::PRE_PROCESSED));
            // a segment on the actions: Matomo joins the action tables
            $this->assertSame([0, 3, 0], $reader->coverage($archived, 'month', '2026-03-15', 'pageTitle==Home'));
        });
    }

    /**
     * "Visits without a checkout page" needs the dates of the days asked: without them Matomo joins the actions
     * directly, and a visit with the home page and the checkout page passes as "a page that is not the checkout"
     */
    public function testANegatedActionSegmentIsCheckedOverTheDaysAsked(): void
    {
        $t = Fixture::getTracker(1, '2026-03-20 10:00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.20');
        $t->setUserAgent(self::FIREFOX);
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
        $t->setForceVisitDateTime('2026-03-20 10:01:00');
        $t->setUrl('https://example.com/checkout');
        Fixture::checkResponse($t->doTrackPageView('Checkout'));

        $reader = new ArchivedReportReader();
        $archived = ArchivedExplorations::cachedFind(1, $this->save('Browsers', 'browser'), ArchiveSettings::fromConfig());
        $this->withoutBrowserArchiving(function () use ($reader, $archived): void {
            // the 10th, 27th and 28th: visits without a checkout page; the 20th's only visit saw it
            $this->assertSame([0, 3, 0], $reader->coverage($archived, 'month', '2026-03-15', 'pageUrl!@checkout'));
        });
    }

    /**
     * The raw check with a segment reads whole visits (and their actions), so its answer is kept for the next views:
     * an hour for past days, as the page's own check of missing raw data
     */
    public function testTheRawCheckIsKeptForTheNextViews(): void
    {
        $reader = new ArchivedReportReader();
        $archived = ArchivedExplorations::cachedFind(1, $this->save('Browsers', 'browser'), ArchiveSettings::fromConfig());
        $this->withoutBrowserArchiving(function () use ($reader, $archived): void {
            $this->assertSame([0, 2, 0], $reader->coverage($archived, 'month', '2026-03-15', self::PRE_PROCESSED));
            Db::query('DELETE FROM ' . Common::prefixTable('log_visit') . " WHERE idsite = 1 AND visit_last_action_time < '2026-03-11'");
            Cache::getTransientCache()->flushAll();
            $this->assertSame([0, 2, 0], $reader->coverage($archived, 'month', '2026-03-15', self::PRE_PROCESSED), 'the next view');
            Cache::getLazyCache()->flushAll();
            Cache::getTransientCache()->flushAll();
            $this->assertSame([0, 1, 0], $reader->coverage($archived, 'month', '2026-03-15', self::PRE_PROCESSED), 'read again');
        });
    }

    /** a report the archive will never hold for this segment says nothing of a history being prepared */
    public function testALiveReportForASegmentTheArchiveDoesNotHoldSaysNothingOfTheHistory(): void
    {
        $browsers = $this->save('Browsers', 'browser');
        $archived = ArchivedExplorations::cachedFind(1, $browsers, ArchiveSettings::fromConfig());
        $queue = new HistoryQueue();
        $queue->reconcile([$archived]);
        $this->assertTrue($queue->isBuilding($archived));

        $types = fn (array $report): array => array_column($report['metadata']['fwdeNotes'] ?? [], 'type');
        $this->assertNotContains('history_pending', $types($this->processed($browsers, self::AD_HOC)));
        // without the segment the note stays: that history is on its way
        $this->assertContains('history_pending', $types($this->processed($browsers, '')));
    }

    /** a segment Matomo cannot read gets its own error, also over a long period */
    public function testAnInvalidSegmentGetsItsOwnErrorOverALongPeriod(): void
    {
        $browsers = $this->save('Browsers', 'browser');
        try {
            $this->report($browsers, 'year', '2026-03-15', 'noSuchSegment==1');
            $this->fail('expected an error');
        } catch (\Exception $e) {
            $this->assertNotInstanceOf(SavedReportUnavailable::class, $e);
            $this->assertStringContainsString('noSuchSegment', $e->getMessage());
        }
    }

    private function withoutBrowserArchiving(callable $check): void
    {
        $general = Config::getInstance()->General;
        Rules::setBrowserTriggerArchiving(false);
        Config::getInstance()->General = array_merge($general, ['browser_archiving_disabled_enforce' => 1]);
        Cache::getTransientCache()->flushAll();
        try {
            $check();
        } finally {
            Config::getInstance()->General = $general;
            Rules::setBrowserTriggerArchiving(true);
        }
    }

    private function processed(int $id, string $segment): array
    {
        Cache::getTransientCache()->flushAll();
        return Request::processRequest('API.getProcessedReport', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15',
            'apiModule' => 'FeinwerkDataExploration', 'apiAction' => 'getSavedReport', 'apiParameters' => ['idSaved' => $id],
            'format_metrics' => 0, 'segment' => $segment]);
    }

    private function save(string $name, string $dimension, array $more = []): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', $name, ['fwdeDims' => $dimension, 'fwdeMetrics' => 'nb_visits'] + $more, '', true);
    }

    private function report(int $id, string $period, string $date, string $segment = ''): DataTable
    {
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getSavedReport(1, $period, $date, $id, $segment);
    }

    /** archives of the plugin alone or of all plugins for the segment, in March's table */
    private function archivesFor(string $segment): int
    {
        $flags = [
            Rules::getDoneFlagArchiveContainsAllPlugins(new Segment($segment, [1])),
            Rules::getDoneFlagArchiveContainsOnePlugin(new Segment($segment, [1]), 'FeinwerkDataExploration'),
        ];
        return (int) Db::fetchOne(
            'SELECT COUNT(*) FROM ' . ArchiveTableCreator::getNumericTable(Date::factory('2026-03-01')) . ' WHERE name IN (?, ?)',
            $flags
        );
    }

    /** the explorations' records in the segment's archives of March */
    private function recordsFor(string $segment): int
    {
        $flags = [
            Rules::getDoneFlagArchiveContainsAllPlugins(new Segment($segment, [1])),
            Rules::getDoneFlagArchiveContainsOnePlugin(new Segment($segment, [1]), 'FeinwerkDataExploration'),
        ];
        $date = Date::factory('2026-03-01');
        $sql = 'SELECT COUNT(*) FROM ' . ArchiveTableCreator::getBlobTable($date) . ' b JOIN '
            . ArchiveTableCreator::getNumericTable($date) . ' n ON n.idarchive = b.idarchive AND n.name IN (?, ?)'
            . " WHERE b.name LIKE 'FeinwerkDataExploration\\_saved%'";
        return (int) Db::fetchOne($sql, $flags);
    }
}
