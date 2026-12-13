<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\API\Request;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Config;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * getArchivedTrend: the first rows of a saved exploration's archived result over time, each point from the archive of
 * its day, week or month.
 *
 * @group FeinwerkDataExploration
 */
class ApiArchivedTrendTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0';
    private const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

    /** Thursday to Wednesday, 119 days: weeks, the first and last one cut */
    private const LONG = '2026-01-01,2026-04-29';

    private int $visits = 0;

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
        Fixture::createWebsite('2025-06-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        // Home: the cut first week, two days of the week of 12 January (one spelled in lower case), and the last day
        foreach (['2026-01-02', '2026-01-03', '2026-01-13', '2026-01-13', '2026-04-29'] as $day) {
            $this->visit($day, self::FIREFOX, 'Home');
        }
        $this->visit('2026-01-15', self::CHROME, 'home');
        // Basket: one week of February only
        $this->visit('2026-02-10', self::FIREFOX, 'Basket');
        $this->visit('2026-02-11', self::CHROME, 'Basket');
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(longPeriodVisits: 1, archiveVisits: 1);
        });
    }

    public function tearDown(): void
    {
        unset($_GET['idSite']);
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testEachWeekOfTheFirstRowsWithTheCutWeeksFromTheirDays(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits,bounce_rate,nb_uniq_visitors']);
        $this->archive();

        $trend = $this->trend($id);
        $this->assertSame('week', $trend['unit']);
        $this->assertSame(0, $trend['missing']);
        $this->assertSame(18, $trend['points']);
        $this->assertCount(2 * 18, $trend['rows']);
        $this->assertSame(['label' => 'Home', 'time' => '2026-01-01', 'until' => '2026-01-04', 'nb_visits' => 2, 'bounce_rate' => 1.0, 'fwde_line' => 0], $trend['rows'][0],
            'the first week from its days in the period, without the metric the archive leaves out');
        $home = $this->line($trend, 0, 'nb_visits');
        $this->assertSame(3, $home['2026-01-12'], 'two spellings of one title are one line, as in the table');
        $this->assertSame(0, $home['2026-01-05'], 'a week without it counts 0');
        $this->assertSame(1, $home['2026-04-27'], 'the last week up to the last day');
        $this->assertSame(6, array_sum($home), 'the points add up to the row');
        $this->assertNull($this->line($trend, 0, 'bounce_rate')['2026-01-05'], 'no rate without visits');
        $this->assertSame(['2026-02-09' => 2], array_filter($this->line($trend, 1, 'nb_visits')));
        // a whole week is the weekly report's number
        $week = API::getInstance()->getSavedReport(1, 'week', '2026-01-12', $id);
        $this->assertSame(3, $week->getRowFromLabel('Home')->getColumn('nb_visits'));
    }

    public function testTheLinesFollowThePagesSortAndEveryDimension(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();

        $trend = API::getInstance()->getArchivedTrend(1, 'range', self::LONG, $id, 'nb_visits', 'asc');
        $lines = [];
        foreach ($trend['rows'] as $row) {
            $lines[$row['fwde_line']] = $row['label'] . '/' . $row['secondary_label'];
        }
        sort($lines);
        $this->assertSame(['Chrome/Basket', 'Chrome/Home', 'Firefox/Basket', 'Firefox/Home'], array_map('ucwords', str_replace('/home', '/Home', $lines)));
        $this->assertSame('Firefox/Home', $this->labelOf($trend, 3), 'the most visits last');
        $this->assertSame(5, array_sum($this->line($trend, 3, 'nb_visits')));
    }

    public function testAMonthHasItsDays(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();

        $trend = API::getInstance()->getArchivedTrend(1, 'month', '2026-01-10', $id);
        $this->assertSame('day', $trend['unit']);
        $this->assertSame(31, $trend['points']);
        $this->assertSame(['2026-01-02' => 1, '2026-01-03' => 1, '2026-01-13' => 2, '2026-01-15' => 1], array_filter($this->line($trend, 0, 'nb_visits')));
    }

    /** weeks whose days the exploration's archive lacks are gaps, not 0 */
    public function testAWeekTheArchiveLacksIsAGap(): void
    {
        $this->archiveDays('2026-01-01', '2026-01-18');
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();

        $trend = $this->trend($id);
        $this->assertSame(2, $trend['missing'], 'the weeks of 1 and 12 January had visits');
        $basket = $this->line($trend, 0, 'nb_visits');
        $this->assertNull($basket['2026-01-01']);
        $this->assertNull($basket['2026-01-12']);
        $this->assertSame(0, $basket['2026-01-05'], 'a week without visits lacks nothing');
        $this->assertSame(2, $basket['2026-02-09']);
    }

    /** a week Matomo has not built yet, or built before its last days were archived, is added up from its days */
    public function testAWeekWithoutItsOwnArchiveComesFromItsDays(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits,bounce_rate']);
        $this->archive();
        $this->assertGreaterThan(0, $this->dropWeeks(), 'the weeks were archived');

        $trend = $this->trend($id);
        $this->assertSame(0, $trend['missing']);
        $this->assertSame(3, $this->line($trend, 0, 'nb_visits')['2026-01-12']);
        $this->assertSame(1.0, $this->line($trend, 0, 'bounce_rate')['2026-01-12']);
        $this->assertSame(2, $this->line($trend, 1, 'nb_visits')['2026-02-09']);
    }

    /** a row the archive put into "Others" for some weeks: its visits there are unknown, not 0 */
    public function testARowTheArchiveCutIsAGap(): void
    {
        // few rows per day: on 3 March two other pages have more visits, Home is in "Others"
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows' => 2];
        foreach ([self::FIREFOX, self::CHROME] as $agent) {
            $this->visit('2026-03-03', $agent, 'Basket');
            $this->visit('2026-03-03', $agent, 'Garden');
        }
        $this->visit('2026-03-03', self::FIREFOX, 'Home');
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();

        $trend = $this->trend($id);
        $this->assertSame('Home', $trend['rows'][0]['label']);
        $home = $this->line($trend, 0, 'nb_visits');
        $this->assertNull($home['2026-03-02']);
        $this->assertSame(3, $home['2026-01-12']);
        $this->assertSame(0, $home['2026-01-05'], 'a week without visits');
        $this->assertSame(1, $trend['cut']);
        $this->assertSame(0, $trend['missing']);
        // the same from the days
        $this->dropWeeks();
        $this->assertNull($this->line($this->trend($id), 0, 'nb_visits')['2026-03-02']);
    }

    /** a week with Home on one day and in "Others" on another has the visits the table counts too, from either archive */
    public function testAWeekWithOneCutDayIsTheSameFromItsDays(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows' => 2];
        foreach ([self::FIREFOX, self::CHROME] as $agent) {
            $this->visit('2026-03-03', $agent, 'Basket');
            $this->visit('2026-03-03', $agent, 'Garden');
            $this->visit('2026-03-04', $agent, 'Home');
        }
        // the most visits of the week, so its own archive keeps the page
        $this->visit('2026-03-04', self::CHROME, 'Home');
        $this->visit('2026-03-03', self::FIREFOX, 'Home');
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        $own = $this->trend($id);
        $this->assertSame(3, $this->line($own, 0, 'nb_visits')['2026-03-02']);
        $this->assertGreaterThan(0, $this->dropWeeks());
        $days = $this->trend($id);
        $this->assertSame($this->line($own, 0, 'nb_visits'), $this->line($days, 0, 'nb_visits'));
        $this->assertSame($own['cut'], $days['cut']);
    }

    /** today's visits are not archived before Matomo's next run: the current week shows its days so far */
    public function testTheCurrentWeekDoesNotWaitForToday(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        $today = '2026-01-15';
        foreach (\Piwik\DataAccess\ArchiveTableCreator::getTablesArchivesInstalled() as $table) {
            \Piwik\Db::query('DELETE FROM `' . $table . '` WHERE (period = 1 AND date1 = ?) OR period = 2', [$today]);
        }
        Cache::getTransientCache()->flushAll();
        $archived = \Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations::cachedFind(1, $id, \Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings::fromConfig());
        $trend = (new \Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedTrend(new \Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog()))
            ->read($archived, 'range', '2026-01-01,2026-04-29', ['range', self::LONG, ''], $archived->definition, ['nb_visits'], 1, $today);
        $home = $this->line($trend, 0, 'nb_visits');
        $this->assertSame(2, $home['2026-01-12'], 'Monday to Wednesday');
        $this->assertSame(0, $trend['missing']);
        $this->assertNull($home['2026-01-19'], 'still to come');

        // a trend by days: today itself has no value yet, and is no gap of the archive
        $days = (new \Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedTrend(new \Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog()))
            ->read($archived, 'range', '2026-01-10,2026-01-31', ['range', self::LONG, ''], $archived->definition, ['nb_visits'], 1, $today);
        $this->assertSame(2, $this->line($days, 0, 'nb_visits')['2026-01-13']);
        $this->assertNull($this->line($days, 0, 'nb_visits')[$today]);
        $this->assertSame(0, $days['missing']);
    }

    /** the trend has the exploration's own segment: one of the request is ignored, also where no archive exists */
    public function testASegmentOfTheRequestIsIgnored(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        $expected = $this->trend($id);
        $_GET['segment'] = 'deviceType==tablet';
        $_SERVER['QUERY_STRING'] = 'segment=deviceType%3D%3Dtablet';
        try {
            $this->assertSame($expected, $this->trend($id));
        } finally {
            unset($_GET['segment'], $_SERVER['QUERY_STRING']);
        }
    }

    /** a period the report calculates from the raw data has no archived trend (the page has its live one) */
    public function testAPeriodTheReportCalculatesLiveIsRefused(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits,nb_uniq_visitors']);
        // nothing archived, and the website is small enough for the raw data
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits();
        });
        try {
            API::getInstance()->getArchivedTrend(1, 'month', '2026-01-10', $id);
            $this->fail('expected a refusal');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorArchivedResultLive', $e->getTranslationKey());
            $this->assertSame(['period'], $e->getParams());
        }
    }

    /** nothing is archived while the page waits */
    public function testItStartsNoArchiving(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        Rules::setBrowserTriggerArchiving(true);
        // the report itself first: what Matomo archives for it is not the trend's; then weeks it could build
        API::getInstance()->getArchivedExploration(1, 'range', self::LONG, $id);
        $this->assertGreaterThan(0, $this->dropWeeks());
        $before = \Piwik\Db::fetchOne('SELECT MAX(value) FROM ' . \Piwik\Common::prefixTable('sequence'));
        $this->trend($id);
        $this->assertSame($before, \Piwik\Db::fetchOne('SELECT MAX(value) FROM ' . \Piwik\Common::prefixTable('sequence')));
    }

    public function testSeveralPeriodsHaveNone(): void
    {
        $id = $this->save(['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        try {
            API::getInstance()->getArchivedTrend(1, 'day', '2026-02-10,2026-02-11', $id);
            $this->fail('expected a refusal');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorPeriodNotSupported', $e->getTranslationKey());
            $this->assertSame(400, $e->getCode());
        }
    }

    public function testAnExplorationWithATimeDimensionHasNone(): void
    {
        $id = $this->save(['fwdeDims' => 'date', 'fwdeMetrics' => 'nb_visits']);
        $this->archive();
        try {
            $this->trend($id);
            $this->fail('expected a refusal');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorNoArchivedTrend', $e->getTranslationKey());
            $this->assertSame(['idSaved'], $e->getParams());
        }
    }

    private function trend(int $id): array
    {
        return API::getInstance()->getArchivedTrend(1, 'range', self::LONG, $id);
    }

    /** @return array<string, int|float|null> a line's values by time */
    private function line(array $trend, int $line, string $metric): array
    {
        return array_column(array_filter($trend['rows'], static fn (array $row): bool => $row['fwde_line'] === $line), $metric, 'time');
    }

    private function labelOf(array $trend, int $line): string
    {
        foreach ($trend['rows'] as $row) {
            if ($row['fwde_line'] === $line) {
                return $row['label'] . '/' . ($row['secondary_label'] ?? '');
            }
        }
        return '';
    }

    private function visit(string $day, string $agent, string $title): void
    {
        $t = Fixture::getTracker(1, $day . ' 1' . ($this->visits % 10) . ':00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.' . (++$this->visits));
        $t->setUserAgent($agent);
        $t->setUrl('https://example.com/' . strtolower($title));
        Fixture::checkResponse($t->doTrackPageView($title));
    }

    private function save(array $state): int
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Trend', $state + ['fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc', 'fwdeLimit' => '100'], '', true);
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        return $id;
    }

    /** @return int how many rows of week archives there were */
    private function dropWeeks(): int
    {
        $rows = 0;
        foreach (\Piwik\DataAccess\ArchiveTableCreator::getTablesArchivesInstalled() as $table) {
            $rows += (int) \Piwik\Db::query('DELETE FROM `' . $table . '` WHERE period = 2')->rowCount();
        }
        Cache::getTransientCache()->flushAll();
        return $rows;
    }

    private function archiveDays(string $first, string $last): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => $first . ',' . $last]);
        Rules::setBrowserTriggerArchiving(false);
        Cache::getTransientCache()->flushAll();
    }

    /** Matomo's archives as core:archive leaves them: days, weeks, months and the range */
    private function archive(): void
    {
        $this->archiveDays('2026-01-01', '2026-04-30');
        Rules::setBrowserTriggerArchiving(true);
        foreach (['week', 'month'] as $period) {
            Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => $period, 'date' => '2026-01-01,2026-04-30']);
        }
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'range', 'date' => self::LONG]);
        API::getInstance()->getSavedReport(1, 'range', self::LONG, (new SavedExplorationStore())->listAll(1)[0]['idsaved'] ?? 1);
        Rules::setBrowserTriggerArchiving(false);
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
    }
}
