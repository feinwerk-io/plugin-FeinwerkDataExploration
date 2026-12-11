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
use Piwik\Config;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportUnavailable;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\ArchivedResult;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The archived result of a saved exploration for the exploration page (getArchivedExploration): Matomo's archived
 * report of the exploration, in the rows the page's own table takes.
 *
 * @group FeinwerkDataExploration
 * @group Plugins
 */
class ApiArchivedExplorationTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0';
    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
    private const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15';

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
        // the home page each day from 1 to 10 March with Firefox; pages 3 to 6 on their day with three browsers, page 5
        // with Chrome twice
        for ($day = 1; $day <= 10; $day++) {
            $this->visit($day, 'home' . $day, self::FIREFOX, 'Home');
        }
        foreach ([self::CHROME, self::FIREFOX, self::SAFARI] as $browser => $agent) {
            for ($day = 3; $day <= 6; $day++) {
                $this->visit($day, 'p' . $browser . $day, $agent, 'Page ' . $day);
            }
        }
        $this->visit(5, 'extra', self::CHROME, 'Page 5');
    }

    public function tearDown(): void
    {
        unset($_GET['idSite'], $_GET['segment'], $_SERVER['QUERY_STRING']);
        ArchivedResult::$maxNestedReads = ArchivedResult::MAX_NESTED_READS;
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    /** the archived month answers the rows the live exploration of the month has, each with the segment of all its dimensions */
    public function testAnArchivedMonthAnswersTheRowsOfTheLiveExploration(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits,nb_pageviews', 'fwdeSort' => 'nb_pageviews',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();

        $result = $this->archived($id);
        $this->assertSame('archive', $result['source']);
        $this->assertSame([], $result['leftOut']);
        $this->assertSame(['label' => 'Home', 'secondary_label' => 'Firefox', 'segment' => 'pageTitle==Home;browserCode==FF',
            'fwde_value' => 'Home', 'nb_visits' => 10, 'nb_pageviews' => 10], $result['rows'][0]);
        $this->assertSame(['label' => 'Page 5', 'secondary_label' => 'Chrome', 'segment' => 'pageTitle==Page%2B5;browserCode==CH',
            'fwde_value' => 'Page 5', 'nb_visits' => 2, 'nb_pageviews' => 2], $result['rows'][1], 'sorted by the saved sort');

        $live = Request::processRequest('FeinwerkDataExploration.getExploration', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15',
            'definition' => json_encode(['dimensions' => ['pageTitle', 'browser'], 'metrics' => ['nb_visits', 'nb_pageviews'],
                'sort' => 'nb_pageviews', 'sortOrder' => 'desc', 'limit' => 100]), 'format' => 'original', 'filter_limit' => -1]);
        $liveRows = [];
        foreach ($live->getRows() as $row) {
            $liveRows[] = ['label' => $row->getColumn('label'), 'secondary_label' => $row->getColumn('secondary_label'),
                'segment' => $row->getMetadata('segment'), 'nb_visits' => $row->getColumn('nb_visits'), 'nb_pageviews' => $row->getColumn('nb_pageviews')];
        }
        $this->assertSame($this->byLabel($liveRows), $this->byLabel(array_map(
            static fn (array $row): array => array_intersect_key($row, array_flip(['label', 'secondary_label', 'segment', 'nb_visits', 'nb_pageviews'])),
            $result['rows']
        )));
    }

    /** a level the archive cut keeps its shown values: its "Others" row is left out, and the saved row limit applies */
    public function testACutLevelLeavesOutItsOthersRowAndTheRowLimitApplies(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows_subtable' => 2];
        $id = $this->save(['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'asc', 'fwdeLimit' => '5']);
        $this->archiveMarch();

        $rows = $this->archived($id)['rows'];
        $this->assertCount(5, $rows);
        $labels = array_column($rows, 'secondary_label');
        $this->assertNotContains(Piwik::translate('General_Others'), $labels);
        $visits = array_column($rows, 'nb_visits');
        $sorted = $visits;
        sort($sorted);
        $this->assertSame($sorted, $visits, 'ascending as saved');
    }

    /**
     * a metric the archive cannot add up across days (unique visitors) is left out of an archived month: named in
     * leftOut and in one note, and the rows sort by the next metric
     */
    public function testAMetricTheArchiveLeavesOutIsNamedAndTheSortFallsBack(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_uniq_visitors,nb_visits', 'fwdeSort' => 'nb_uniq_visitors',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();

        $result = $this->archived($id);
        $this->assertSame('archive', $result['source']);
        $this->assertSame(['nb_uniq_visitors'], $result['leftOut']);
        $this->assertSame(['left_out'], array_column($result['notes'], 'type'));
        foreach ($result['rows'] as $row) {
            $this->assertArrayNotHasKey('nb_uniq_visitors', $row);
        }
        $this->assertSame(['Home', 'Page 5'], array_slice(array_column($result['rows'], 'label'), 0, 2));
    }

    /**
     * an exploration of visits alone answers a month of a small website live: that is no archived result, and its rows
     * would lack the stored values of coded dimensions
     */
    public function testALiveAnswerIsRefused(): void
    {
        $id = $this->save(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_uniq_visitors,nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();

        try {
            $this->archived($id);
            $this->fail('expected a refusal of the live answer');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorArchivedResultLive', $e->getTranslationKey());
            $this->assertSame(400, $e->getCode());
            $this->assertSame(['period'], $e->getParams());
        }
    }

    /** the stored values of each level as the exploration page's own rows carry them: only for dimensions that filter by them */
    public function testStoredValuesFollowTheLiveRows(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,pageTitle', 'fwdeMetrics' => 'nb_visits,nb_pageviews', 'fwdeSort' => 'nb_pageviews',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();

        $live = Request::processRequest('FeinwerkDataExploration.getExploration', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15',
            'definition' => json_encode(['dimensions' => ['browser', 'pageTitle'], 'metrics' => ['nb_visits', 'nb_pageviews'],
                'sort' => 'nb_pageviews', 'sortOrder' => 'desc', 'limit' => 100]), 'format' => 'original', 'filter_limit' => -1]);
        $stored = static function (array $row): array {
            return [$row['label'], $row['secondary_label'], $row['fwde_value'] ?? null, $row['fwde_value2'] ?? null];
        };
        $liveRows = [];
        foreach ($live->getRows() as $row) {
            $liveRows[] = $stored(['label' => $row->getColumn('label'), 'secondary_label' => $row->getColumn('secondary_label')] + $row->getMetadata());
        }
        $archivedRows = array_map($stored, $this->archived($id)['rows']);
        sort($liveRows);
        sort($archivedRows);
        $this->assertSame($liveRows, $archivedRows);
        $this->assertContains(['Firefox', 'Home', null, 'Home'], $archivedRows, 'a coded browser filters by its label, a title by its stored value');
    }

    /**
     * the exploration's own segment applies; the page sends it as its segment too (unchanged setup), which must not
     * count as a second segment (the report would run live and refuse long periods)
     */
    public function testTheSavedSegmentAppliesAndTheRequestSegmentIsIgnored(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc',
            'fwdeLimit' => '100'], 'browserCode==CH');
        $this->archiveMarch();
        // the page's request carries the segment in its query string too, where Matomo's own requests read it
        $_GET['segment'] = 'browserCode==CH';
        $_SERVER['QUERY_STRING'] = 'module=API&method=FeinwerkDataExploration.getArchivedExploration&segment=' . rawurlencode('browserCode==CH');

        $result = $this->archived($id);
        $this->assertSame('archive', $result['source']);
        $this->assertSame(['Page 5', 'Page 3', 'Page 4', 'Page 6'], array_column($result['rows'], 'label'));
        $this->assertSame('pageTitle==Page%2B5', $result['rows'][0]['segment'], 'the page adds its segment to a row\'s itself');
    }

    public function testThreeDimensionsKeepEachLevel(): void
    {
        // few rows per sub table: the worst case of the flat read stays within the bound (5 x (10 + 2) reads)
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows_subtable' => 10];
        Cache::getTransientCache()->flushAll();
        $id = $this->save(['fwdeDims' => 'pageTitle,browser,deviceType', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();

        $first = $this->archived($id)['rows'][0];
        $this->assertSame(['Home', 'Firefox', 'Desktop'], [$first['label'], $first['secondary_label'], $first['tertiary_label']]);
        $this->assertSame('pageTitle==Home;browserCode==FF;deviceType==desktop', $first['segment']);
    }

    /**
     * The flat read asks the report once per row with a next level (Matomo's flattener): a wide exploration on a large
     * website would make thousands of such calls and run out of memory, so it is refused before the flat read
     */
    public function testATwoLevelExplorationOverTheBoundIsRefusedBeforeItsFlatRead(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();
        $calls = $this->countReportCalls();
        // five page titles, each with a next level
        ArchivedResult::$maxNestedReads = 4;
        try {
            $this->archived($id);
            $this->fail('expected the refusal of a too wide exploration');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorArchivedResultTooWide', $e->getTranslationKey());
            $this->assertSame(400, $e->getCode());
            $this->assertSame(['idSaved'], $e->getParams());
        }
        $this->assertSame(0, $calls->count, 'no flat read started');

        ArchivedResult::$maxNestedReads = 5;
        $this->assertNotEmpty($this->archived($id)['rows']);
        // the flat read itself and per row with a next level its sub table; some Matomo versions' flattener also asks
        // the first level again for each of them
        $this->assertGreaterThanOrEqual(1 + 5, $calls->count);
        $this->assertLessThanOrEqual(1 + 2 * 5, $calls->count);
    }

    /** three levels: the second level's rows are unknown before the flat read, so its worst case counts */
    public function testAThreeLevelExplorationCountsItsWorstCase(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle,browser,deviceType', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '100']);
        $this->archiveMarch();
        $calls = $this->countReportCalls();
        // 5 rows x (100 rows per sub table + 2) = 510 possible reads, over the default bound of 100
        try {
            $this->archived($id);
            $this->fail('expected the refusal of a too wide exploration');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorArchivedResultTooWide', $e->getTranslationKey());
        }
        $this->assertSame(0, $calls->count, 'no flat read started');
    }

    public function testAnUnknownExplorationIsNotFound(): void
    {
        $this->expectExceptionCode(404);
        $this->archived(999);
    }

    /** a KPI card, a funnel, a pivot and an exploration Matomo does not archive have no archived result */
    public function testOnlyArchivedTablesWithoutAPivotHaveOne(): void
    {
        $table = ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc', 'fwdeLimit' => '100'];
        $cases = [
            'kpi card' => $this->save($table + ['fwdeKind' => 'kpi', 'fwdeKpiMetric' => 'nb_visits']),
            'pivot' => $this->save($table + ['fwdePivot' => 'deviceType']),
        ];
        foreach ($cases as $case => $id) {
            $this->assertRefused($id, $case);
        }
        Config::getInstance()->FeinwerkDataExploration = ['archive_reports' => 0];
        Cache::getTransientCache()->flushAll();
        $this->assertRefused($this->save($table), 'archiving off');
    }

    /** the report's own refusals reach the page unchanged (it shows the refusal of its own run then) */
    public function testTheReportsRefusalPassesThrough(): void
    {
        // Matomo's archives exist, the exploration is saved after them: its records are not there yet
        $this->archiveMarch(false);
        $id = $this->save(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits']);
        Config::getInstance()->FeinwerkDataExploration = ['archive_history_months' => 1200];
        // the live run's cost check refuses the period
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(maxVisits: 5, archiveVisits: 100);
        });
        try {
            $this->archived($id);
            $this->fail('expected the not archived yet message');
        } catch (SavedReportUnavailable $e) {
            $this->assertSame('FeinwerkDataExploration_ArchiveNotReady', $e->getTranslationKey());
            $this->assertSame(503, $e->getCode(), 'an API client gets the report\'s own HTTP code');
        }
    }

    public function testThePagesSortAndRowLimitReplaceTheSavedOnes(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits',
            'fwdeOrder' => 'desc', 'fwdeLimit' => '10']);
        $this->archiveMarch();
        $this->assertCount(10, $this->archived($id)['rows'], 'the saved row limit');

        // the exploration page sorts and cuts the archived result as its table does: only how the archive is shown
        $rows = API::getInstance()->getArchivedExploration(1, 'month', '2026-03-15', $id, 'label', 'asc', 3)['rows'];
        $this->assertCount(3, $rows);
        $labels = array_column($rows, 'label');
        $sorted = $labels;
        sort($sorted, SORT_STRING);
        $this->assertSame($sorted, $labels);
        $this->assertSame('Home', $rows[0]['label']);
        // more rows than saved: all 13 combinations
        $this->assertCount(13, API::getInstance()->getArchivedExploration(1, 'month', '2026-03-15', $id, '', '', 25)['rows']);

        foreach ([['nb_actions', '', 0, 'FeinwerkDataExploration_ErrorSort'], ['', 'up', 0, 'FeinwerkDataExploration_ErrorSort'],
            ['', '', 100000, 'FeinwerkDataExploration_ErrorLimit'], ['', '', -1, 'FeinwerkDataExploration_ErrorLimit']] as [$sort, $order, $limit, $key]) {
            try {
                API::getInstance()->getArchivedExploration(1, 'month', '2026-03-15', $id, $sort, $order, $limit);
                $this->fail('expected ' . $key);
            } catch (ExplorationException $e) {
                $this->assertSame($key, $e->getTranslationKey());
                $this->assertSame(400, $e->getCode());
            }
        }
    }

    private function assertRefused(int $id, string $case): void
    {
        try {
            $this->archived($id);
            $this->fail('expected a refusal: ' . $case);
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorNoArchivedResult', $e->getTranslationKey(), $case);
            $this->assertSame(400, $e->getCode(), $case);
            $this->assertSame(['idSaved'], $e->getParams(), $case);
        }
    }

    /** counts the report's API calls (the flat read and each of its nested ones; the first level is a plain call) */
    private function countReportCalls(): \stdClass
    {
        $calls = new \stdClass();
        $calls->count = 0;
        Piwik::addAction('API.FeinwerkDataExploration.getSavedReport.end', static function () use ($calls) {
            $calls->count++;
        });
        return $calls;
    }

    private function visit(int $day, string $visitor, string $agent, string $title): void
    {
        $t = Fixture::getTracker(1, sprintf('2026-03-%02d 10:00:00', $day), true, true);
        $t->setVisitorId(substr(md5($visitor), 0, 16));
        $t->setUserAgent($agent);
        $t->setIp('198.51.100.' . (crc32($visitor) % 250 + 1));
        $t->setUrl('https://example.com/' . rawurlencode(strtolower($title)));
        Fixture::checkResponse($t->doTrackPageView($title));
    }

    private function save(array $state, string $segment = ''): int
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Archived', $state, $segment, true);
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        return $id;
    }

    /** Matomo's archives of March's days and the month, as core:archive leaves them; browser archiving off afterwards */
    private function archiveMarch(bool $overTheThreshold = true): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => '2026-03-01,2026-03-31']);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15']);
        Rules::setBrowserTriggerArchiving(false);
        Cache::getTransientCache()->flushAll();
        if (!$overTheThreshold) {
            return;
        }
        // over the archive threshold: saved reports of the month read the archive
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(archiveVisits: 5);
        });
    }

    private function archived(int $id): array
    {
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getArchivedExploration(1, 'month', '2026-03-15', $id);
    }

    /** @return list<array> the rows sorted by their labels, so equal values in another order compare equal */
    private function byLabel(array $rows): array
    {
        usort($rows, static fn (array $a, array $b): int => [$a['label'], $a['secondary_label']] <=> [$b['label'], $b['secondary_label']]);
        return $rows;
    }
}
