<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\API\Request;
use Piwik\Archive;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Archive\ArchiveInvalidator;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Db;
use Piwik\Piwik;
use Piwik\Plugins\CoreAdminHome\API as CoreAdminHomeApi;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\SavedReportNotes;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A day the history builds for this plugin only, after Matomo's own archive of the day: when the website's raw data
 * starts inside the day (or after it) and holds fewer visits than Matomo counted, the exploration's figures of that
 * day are too low, and the day is marked beside its record: 1 for a day its raw data starts in, 2 for a day without
 * raw data (imported websites, whose days Matomo archives without raw visits). A day inside the raw data is never
 * marked: Matomo's count of an old day can use other day bounds (a changed timezone), and the live check sees such
 * deletions as little. A day Matomo archives anew for all plugins counts the same raw data itself: nothing to mark.
 *
 * @group FeinwerkDataExploration
 */
class ArchivedRawDataTest extends IntegrationTestCase
{
    private const MONDAY = '2026-03-02';
    private const DAYS = ['2026-03-02', '2026-03-03', '2026-03-04'];
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0';
    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

    /** @var list<int> websites that import their data instead of using the tracker */
    private array $notUsingTracker = [];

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
        $this->notUsingTracker = [];
        Piwik::addAction('CronArchive.getIdSitesNotUsingTracker', function (array &$idSites): void {
            $idSites = array_merge($idSites, $this->notUsingTracker);
        });
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        $this->visits(1, [[self::FIREFOX, '2026-03-02 10:00:00'], [self::FIREFOX, '2026-03-02 11:00:00'],
            [self::CHROME, '2026-03-03 10:00:00'], [self::FIREFOX, '2026-03-03 11:00:00'], [self::CHROME, '2026-03-04 10:00:00']]);
    }

    public function tearDown(): void
    {
        unset($_GET['idSite'], $_GET['trigger'], $_GET['pluginOnly']);
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Config::getInstance()->Segments = ['Segments' => []];
        parent::tearDown();
    }

    /** the history's archives are partial (one record); a whole archive of this plugin (core:invalidate-report-data --plugin) */
    public function plugin(): array
    {
        return ['partial (the history)' => [true], 'whole plugin archive' => [false]];
    }

    /** @dataProvider plugin */
    public function testTheDayTheRawDataStartsInIsMarked(bool $partial): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        // the website's first visits are deleted, Matomo's reports are kept (as "Delete old raw data" does)
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        foreach (self::DAYS as $day) {
            $this->archive(1, 'day', $day, $partial ? $exploration->recordName() : '');
        }

        $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', self::MONDAY), 'the day is archived');
        $this->assertSame(1.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', self::MONDAY));
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', '2026-03-03'));
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', '2026-03-04'));

        $this->archive(1, 'week', self::MONDAY);
        $this->assertSame(1.0, $this->numeric(1, $exploration->incompleteRawName(), 'week', self::MONDAY), 'one day of the week');
    }

    /**
     * a day after the raw data's start with fewer raw visits than Matomo counted: a visit deleted by hand, or Matomo's
     * count of the day in the bounds of an earlier timezone; the live check does not see it either
     */
    public function testADayInsideTheRawDataIsNotMarked(): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        $this->deleteVisit(1, '2026-03-03 11:00:00');
        $this->archive(1, 'day', '2026-03-03', $exploration->recordName());

        $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', '2026-03-03'), 'the day is archived');
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', '2026-03-03'));
    }

    /** Matomo archives the days of a website that imports its data although they have no raw visits */
    public function testADayWithoutRawDataOfAnImportingWebsiteIsMarkedMissing(): void
    {
        $this->notUsingTracker = [1];
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        $this->deleteVisit(1, '2026-03-02 11:00:00');
        $this->archive(1, 'day', self::MONDAY, $exploration->recordName());

        $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', self::MONDAY), 'the day is archived');
        $this->assertSame(2.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', self::MONDAY));
    }

    /** a website using the tracker: Matomo skips a day without raw visits, the coverage note names it */
    public function testATrackerWebsiteSkipsADayWithoutRawData(): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        $this->deleteVisit(1, '2026-03-02 11:00:00');
        $this->archive(1, 'day', self::MONDAY, $exploration->recordName());

        $this->assertSame(0.0, $this->numeric(1, $exploration->markerName(), 'day', self::MONDAY));
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', self::MONDAY));
    }

    public function testCompleteRawDataMarksNothing(): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        foreach (self::DAYS as $day) {
            $this->archive(1, 'day', $day, $exploration->recordName());
        }

        foreach (self::DAYS as $day) {
            $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', $day), 'archived: ' . $day);
            $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', $day), 'complete: ' . $day);
        }
    }

    /** Matomo archives the day anew for all plugins (as after a deletion of a visitor's data): its count is the raw data's */
    public function testADayMatomoCountsAnewIsNotMarked(): void
    {
        $exploration = $this->exploration(1, $this->save(1));
        foreach (self::DAYS as $day) {
            $this->archive(1, 'day', $day);
        }
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        StaticContainer::get(ArchiveInvalidator::class)->markArchivesAsInvalidated([1], [Date::factory(self::MONDAY)], 'day');
        $this->archive(1, 'day', self::MONDAY);

        $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', self::MONDAY));
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', self::MONDAY));
    }

    /** a segment's count is not the day's: its archives are not checked */
    public function testSegmentArchivesAreNotChecked(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_segments' => 1];
        $segment = 'browserCode==FF';
        // the archive holds only the segments Matomo pre-processes
        Config::getInstance()->Segments = ['Segments' => [$segment]];
        Cache::flushAll();
        foreach (self::DAYS as $day) {
            $this->archive(1, 'day', $day, null, $segment);
        }
        $exploration = $this->exploration(1, $this->save(1));
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        $this->archive(1, 'day', self::MONDAY, $exploration->recordName(), $segment);

        $this->assertSame(1.0, $this->numeric(1, $exploration->markerName(), 'day', self::MONDAY, $segment));
        $this->assertSame(0.0, $this->numeric(1, $exploration->incompleteRawName(), 'day', self::MONDAY, $segment));
    }

    /**
     * a website east of UTC: "Delete old raw data" deletes up to midnight UTC, which lies inside the website's day, so
     * that day keeps only its later visits
     */
    public function testAWebsiteEastOfUtcMarksTheDayItsRawDataStartsIn(): void
    {
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Berlin', 'https://example.de', 1, null, null, 'Europe/Berlin');
        // 3 March in Berlin runs from 2 March 23:00 to 3 March 22:59 UTC
        $this->visits(2, [[self::FIREFOX, '2026-03-02 23:30:00'], [self::CHROME, '2026-03-03 10:00:00'], [self::FIREFOX, '2026-03-03 12:00:00']]);
        $exploration = $this->archivedThenSaved(2, ['2026-03-03']);
        Db::query('DELETE FROM ' . Common::prefixTable('log_link_visit_action') . " WHERE idsite = 2 AND server_time < '2026-03-03 00:00:00'");
        Db::query('DELETE FROM ' . Common::prefixTable('log_visit') . " WHERE idsite = 2 AND visit_last_action_time < '2026-03-03 00:00:00'");
        $this->archive(2, 'day', '2026-03-03', $exploration->recordName());

        $this->assertSame(1.0, $this->numeric(2, $exploration->markerName(), 'day', '2026-03-03'), 'the day is archived');
        $this->assertSame(1.0, $this->numeric(2, $exploration->incompleteRawName(), 'day', '2026-03-03'));
    }

    /**
     * the report names the marked days of its period with the live reports' sentence: what it shows for them is too
     * low (the coverage is complete, so nothing else would tell)
     */
    public function testTheReportNamesTheMarkedDays(): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        foreach (self::DAYS as $day) {
            $this->archive(1, 'day', $day, $exploration->recordName());
        }
        $this->archive(1, 'week', self::MONDAY);

        $reader = new ArchivedReportReader();
        $this->assertSame(['missing' => [], 'incomplete' => [self::MONDAY], 'days' => 7], $reader->rawDataDays($exploration, 'week', self::MONDAY));
        $this->assertSame(['missing' => [], 'incomplete' => [], 'days' => 1], $reader->rawDataDays($exploration, 'day', '2026-03-03'));

        $report = $this->processed($exploration->idSaved, 'week', self::MONDAY);
        $this->assertSame('archive', $report['metadata']['fwdeSource']);
        $raw = $this->rawNotes($report['metadata']['fwdeNotes']);
        $this->assertCount(1, $raw);
        $this->assertSame([], $raw[0]['missing']);
        $this->assertSame([self::MONDAY], $raw[0]['incomplete']);
        $this->assertFalse($raw[0]['noRawData']);
        $this->assertSame("Raw data is missing for 1 of the period's 7 days (Mar 2, 2026 incomplete), so the figures are too low.", $raw[0]['text']);
        $this->assertSame([], $this->processed($exploration->idSaved, 'day', '2026-03-03')['metadata']['fwdeNotes'], 'a complete day');
    }

    /** days without raw data are named as runs; more than three runs and incomplete days are counted, not listed */
    public function testManyMarkedDaysAreCounted(): void
    {
        $this->notUsingTracker = [1];
        $days = ['2026-03-10', '2026-03-12', '2026-03-14', '2026-03-16', '2026-03-17', '2026-03-20'];
        $this->visits(1, array_map(static fn (string $day): array => [self::CHROME, $day . ' 09:00:00'], $days));
        $exploration = $this->archivedThenSaved(1, array_merge(self::DAYS, $days));
        // the raw data before the 20th is gone: Matomo kept its reports of the days from the 2nd to the 17th
        Db::query('DELETE FROM ' . Common::prefixTable('log_link_visit_action') . " WHERE idsite = 1 AND server_time < '2026-03-20 00:00:00'");
        Db::query('DELETE FROM ' . Common::prefixTable('log_visit') . " WHERE idsite = 1 AND visit_last_action_time < '2026-03-20 00:00:00'");
        foreach (array_merge(self::DAYS, $days) as $day) {
            $this->archive(1, 'day', $day, $exploration->recordName());
        }
        $this->archive(1, 'week', '2026-03-16');
        $this->archive(1, 'month', '2026-03-01');

        $reader = new ArchivedReportReader();
        $this->assertSame(['missing' => ['2026-03-16', '2026-03-17'], 'incomplete' => [], 'days' => 7], $reader->rawDataDays($exploration, 'week', '2026-03-16'));
        $this->assertSame("Raw data is missing for 2 of the period's 7 days (Mar 16, 2026 to Mar 17, 2026), so the figures are too low.",
            $this->rawNote($exploration, 'week', '2026-03-16')['text']);
        $this->assertSame(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-10', '2026-03-12', '2026-03-14', '2026-03-16', '2026-03-17'],
            $reader->rawDataDays($exploration, 'month', '2026-03-01')['missing']);
        $this->assertSame("Raw data is missing for 8 of the period's 31 days, so the figures are too low.",
            $this->rawNote($exploration, 'month', '2026-03-01')['text']);
    }

    /** a report for a segment reads the segment's archive, built at another time than the day's mark: no note */
    public function testNoNoteForARequestSegment(): void
    {
        $exploration = $this->archivedThenSaved(1, self::DAYS);
        $this->deleteVisit(1, '2026-03-02 10:00:00');
        $this->archive(1, 'day', self::MONDAY, $exploration->recordName());

        $this->assertNotNull($this->rawNote($exploration, 'day', self::MONDAY));
        $this->assertNull($this->rawNote($exploration, 'day', self::MONDAY, 'browserCode==FF'));
    }

    /** Matomo's archives of the days, then the saved exploration (whose history is then built for it alone) */
    private function archivedThenSaved(int $idSite, array $days): ArchivedExploration
    {
        foreach ($days as $day) {
            $this->archive($idSite, 'day', $day);
        }
        return $this->exploration($idSite, $this->save($idSite));
    }

    /** the raw data note SavedReportNotes builds for an answer from the archive of that period */
    private function rawNote(ArchivedExploration $exploration, string $period, string $date, string $segment = ''): ?array
    {
        Cache::getTransientCache()->flushAll();
        $table = new DataTable();
        $table->setMetadata('fwde_archived', true);
        $table->setMetadata(SavedReportTable::ARCHIVE_SOURCE, [$period, $date, $segment]);
        $notes = (new SavedReportNotes())->build($exploration->idSite, $exploration, $period, $date, $table, [])['notes'];
        return $this->rawNotes($notes)[0] ?? null;
    }

    private function rawNotes(array $notes): array
    {
        return array_values(array_filter($notes, static fn (array $note): bool => $note['type'] === 'raw_data'));
    }

    private function processed(int $id, string $period, string $date): array
    {
        Cache::getTransientCache()->flushAll();
        return Request::processRequest('API.getProcessedReport', ['idSite' => 1, 'period' => $period, 'date' => $date,
            'apiModule' => 'FeinwerkDataExploration', 'apiAction' => 'getSavedReport', 'apiParameters' => ['idSaved' => $id],
            'format_metrics' => 0]);
    }

    /** an archive as core:archive asks for it: all plugins, or this plugin only (its record, or all its records) */
    private function archive(int $idSite, string $period, string $date, ?string $record = null, string $segment = ''): void
    {
        Cache::getTransientCache()->flushAll();
        $_GET['trigger'] = 'archivephp';
        if ($record === null) {
            unset($_GET['pluginOnly']);
            CoreAdminHomeApi::getInstance()->archiveReports($idSite, $period, $date, $segment === '' ? false : $segment);
        } else {
            $_GET['pluginOnly'] = 1;
            CoreAdminHomeApi::getInstance()->archiveReports($idSite, $period, $date, $segment === '' ? false : $segment, 'FeinwerkDataExploration', $record === '' ? false : $record);
        }
        unset($_GET['trigger'], $_GET['pluginOnly']);
    }

    /** a numeric record as stored, without archiving on read (0 when the archive does not hold it) */
    private function numeric(int $idSite, string $name, string $period, string $date, string $segment = ''): float
    {
        Cache::getTransientCache()->flushAll();
        Rules::setBrowserTriggerArchiving(false);
        $value = Archive::build($idSite, $period, $date, $segment)->getNumeric($name);
        Rules::setBrowserTriggerArchiving(true);
        // one name still comes back as an array by name
        return (float) (is_array($value) ? ($value[$name] ?? 0) : $value);
    }

    private function deleteVisit(int $idSite, string $time): void
    {
        Db::query('DELETE FROM ' . Common::prefixTable('log_link_visit_action') . ' WHERE idsite = ? AND server_time = ?', [$idSite, $time]);
        Db::query('DELETE FROM ' . Common::prefixTable('log_visit') . ' WHERE idsite = ? AND visit_last_action_time = ?', [$idSite, $time]);
    }

    private function visits(int $idSite, array $visits): void
    {
        foreach ($visits as $n => [$userAgent, $time]) {
            $t = Fixture::getTracker($idSite, $time, true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.' . $idSite . '.' . ($n + 1));
            $t->setUserAgent($userAgent);
            $t->setForceVisitDateTime($time);
            $t->setUrl('https://example.com/page');
            Fixture::checkResponse($t->doTrackPageView('Page'));
        }
        // the tracker remembers past days to invalidate, and the first read with browser archiving would rebuild them for
        // all plugins; here the days are archived once, as on an instance whose raw data is deleted long after tracking
        StaticContainer::get(ArchiveInvalidator::class)->forgetRememberedArchivedReportsToInvalidateForSite($idSite);
    }

    private function save(int $idSite): int
    {
        return (new SavedExplorationStore())->add($idSite, 'superUserLogin', 'Browsers', ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits'], '', true);
    }

    private function exploration(int $idSite, int $id): ArchivedExploration
    {
        $exploration = (new ArchivedExplorations(new ArchiveSettings()))->find($idSite, $id);
        $this->assertNotNull($exploration);
        return $exploration;
    }
}
