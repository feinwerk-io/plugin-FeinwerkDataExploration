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
use Piwik\Common;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\Db;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;
use Piwik\Translation\Translator;

/**
 * The notes of a saved report (what its figures lack) reach e-mail plugins and API clients through
 * API.getProcessedReport: metadata.fwdeSource and metadata.fwdeNotes, for the call that answered, never for another
 * call of the same request.
 *
 * @group FeinwerkDataExploration
 * @group FeinwerkDataExplorationSavedReports
 */
class SavedReportProcessedNotesTest extends IntegrationTestCase
{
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
        for ($day = 1; $day <= 10; $day++) {
            $t = Fixture::getTracker(1, sprintf('2026-03-%02d 10:00:00', $day), true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.100.' . $day);
            $t->setUrl('https://example.com/');
            $t->setUserAgent($day % 2 ? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0 Safari/537.36'
                : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Firefox/121.0');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
        // the notes need no request variables: Matomo's scheduler and Email Reports Pro have none of the report's
        unset($_GET['idSite'], $_GET['period'], $_GET['date'], $_GET['idSaved']);
    }

    public function tearDown(): void
    {
        StaticContainer::get(Translator::class)->setCurrentLanguage('en');
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testEachCallCarriesTheNotesOfItsOwnPeriod(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save('browser', 'nb_visits');
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $gap = $this->processed($id, 'range', '2026-03-01,2026-03-10');
        $this->assertSame('live', $gap['metadata']['fwdeSource']);
        $this->assertCount(1, $gap['metadata']['fwdeNotes']);
        $note = $gap['metadata']['fwdeNotes'][0];
        $this->assertSame('raw_data', $note['type']);
        $this->assertStringContainsString("Raw data is missing for 3 of the period's 10 days", $note['text']);
        $this->assertSame([['2026-03-01', '2026-03-03']], $note['missing']);
        $this->assertSame([], $note['incomplete']);
        $this->assertFalse($note['noRawData']);
        $this->assertStringNotContainsString('<', $note['text'], 'plain text');

        // the next call of the same request, another period: its own (no) notes, nothing carried over
        $complete = $this->processed($id, 'range', '2026-03-05,2026-03-10');
        $this->assertSame('live', $complete['metadata']['fwdeSource']);
        $this->assertSame([], $complete['metadata']['fwdeNotes']);
    }

    public function testTheFlatFirstLevelCarriesTheNotes(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save('browser,deviceType', 'nb_visits');
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $flat = $this->processed($id, 'range', '2026-03-01,2026-03-10', ['flat' => 1]);
        $this->assertSame(['raw_data'], array_column($flat['metadata']['fwdeNotes'], 'type'));
    }

    /** an opened row is a table of its own; several periods a table report refuses before it answers */
    public function testSubTablesCarryNoNotes(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save('browser,deviceType', 'nb_visits');
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');

        $first = Request::processRequest('FeinwerkDataExploration.getSavedReport', ['idSite' => 1, 'period' => 'range',
            'date' => '2026-03-01,2026-03-10', 'idSaved' => $id]);
        $idSubtable = (int) $first->getFirstRow()->getIdSubDataTable();
        $this->assertGreaterThan(0, $idSubtable, 'the fixture has a second level');

        $sub = $this->processed($id, 'range', '2026-03-01,2026-03-10', ['idSubtable' => $idSubtable]);
        $this->assertArrayNotHasKey('fwdeNotes', $sub['metadata'], 'an opened row repeats no note');
        $this->assertArrayNotHasKey('fwdeSource', $sub['metadata']);
    }

    public function testAnArchivedMonthNamesTheMetricItLeavesOut(): void
    {
        // pageviews: an exploration that reads actions, which has the archive threshold
        $id = $this->save('browser', 'nb_visits,nb_uniq_visitors,nb_pageviews');
        $this->archiveMonth('2026-03-15');
        // a month with unique visitors runs live up to 31 days unless it has more visits than the threshold
        Piwik::addAction('FeinwerkDataExploration.getLimits', static function (Limits &$limits): void {
            $limits = new Limits(archiveVisits: 5);
        });

        $month = $this->processed($id, 'month', '2026-03-15');
        $this->assertSame('archive', $month['metadata']['fwdeSource']);
        $this->assertSame(['left_out'], array_column($month['metadata']['fwdeNotes'], 'type'));
        $note = $month['metadata']['fwdeNotes'][0];
        $this->assertSame(['nb_uniq_visitors'], $note['metrics']);
        $this->assertSame('sum_daily_nb_uniq_visitors', $note['instead']);
        $this->assertStringContainsString('"Unique visitors with this action" cannot be added up across days', $note['text']);
    }

    public function testTheNotesFollowTheRunsLanguage(): void
    {
        $this->archiveDays('2026-03-01', '2026-03-10');
        $id = $this->save('browser', 'nb_visits');
        $this->deleteRaw('2026-03-01 00:00:00', '2026-03-04 00:00:00');
        // Matomo's scheduler and Email Reports Pro set the report's language before they fetch it
        StaticContainer::get(Translator::class)->setCurrentLanguage('de');

        $report = $this->processed($id, 'range', '2026-03-01,2026-03-10');
        $this->assertStringContainsString('Für 3 der 10 Tage des Zeitraums fehlen Rohdaten', $report['metadata']['fwdeNotes'][0]['text']);
    }

    public function testOtherReportsGetNoNotes(): void
    {
        $report = Request::processRequest('API.getProcessedReport', ['idSite' => 1, 'period' => 'range',
            'date' => '2026-03-01,2026-03-10', 'apiModule' => 'VisitsSummary', 'apiAction' => 'get', 'format_metrics' => 0]);
        $this->assertArrayNotHasKey('fwdeNotes', $report['metadata']);
        $this->assertArrayNotHasKey('fwdeSource', $report['metadata']);
    }

    private function save(string $dims, string $metrics, array $state = []): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', 'Browsers', ['fwdeDims' => $dims, 'fwdeMetrics' => $metrics] + $state, '', true);
    }

    /**
     * a number condition picks the combinations of the last level; the rows above them total every combination the
     * text conditions let through, so a report with more than one level says so below its table
     */
    public function testANumberConditionOnSeveralLevelsHasANote(): void
    {
        $notesOf = fn (int $id): array => array_column($this->processed($id, 'day', '2026-03-01')['metadata']['fwdeNotes'], 'text', 'type');

        $two = $this->save('browser,deviceType', 'nb_visits', ['fwdeFilters' => 'nb_visits~gt~1']);
        $notes = $notesOf($two);
        $this->assertArrayHasKey('number_conditions', $notes);
        $this->assertSame(Piwik::translate('FeinwerkDataExploration_SavedReportNumberConditions'), $notes['number_conditions']);

        $this->assertArrayNotHasKey('number_conditions', $notesOf($this->save('browser', 'nb_visits', ['fwdeFilters' => 'nb_visits~gt~1'])), 'one level');
        $this->assertArrayNotHasKey('number_conditions', $notesOf($this->save('browser,deviceType', 'nb_visits', ['fwdeFilters' => 'label~contains~Fire'])), 'text only');
        // one dimension and a pivot: the condition picks the rows themselves (the pivot's cells take none), so no row
        // totals combinations the condition left out
        $this->assertArrayNotHasKey('number_conditions', $notesOf($this->save('browser', 'nb_visits', ['fwdeFilters' => 'nb_visits~gt~1',
            'fwdePivot' => 'deviceType'])), 'one dimension and a pivot');
    }

    private function processed(int $id, string $period, string $date, array $extra = []): array
    {
        Cache::getTransientCache()->flushAll();
        return Request::processRequest('API.getProcessedReport', array_merge(['idSite' => 1, 'period' => $period, 'date' => $date,
            'apiModule' => 'FeinwerkDataExploration', 'apiAction' => 'getSavedReport', 'apiParameters' => ['idSaved' => $id],
            'format_metrics' => 0], $extra));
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
}
