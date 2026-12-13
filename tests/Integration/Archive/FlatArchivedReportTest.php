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
use Piwik\DataTable;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * An archived saved report asked flat (Matomo's flat view and exports, scheduled e-mails): every level from one read of
 * the stored tables, with the rows the levels have when they are opened one by one.
 *
 * @group FeinwerkDataExploration
 */
class FlatArchivedReportTest extends IntegrationTestCase
{
    private const AGENTS = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
    ];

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
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows_subtable' => 4];
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        // page n has (12 - n) visits by three browsers over three days; only page 1 is also seen a lot by one browser
        $n = 0;
        for ($page = 1; $page <= 8; $page++) {
            for ($v = 0; $v < 12 - $page; $v++) {
                $t = Fixture::getTracker(1, sprintf('2026-03-%02d %02d:00:00', 10 + $v % 3, 8 + $v), true, true);
                $t->setNewVisitorId();
                $t->setIp('198.51.100.' . (++$n));
                $t->setUserAgent(self::AGENTS[$v % ($page === 1 ? 2 : 3)]);
                $t->setUrl('https://example.com/p' . $page);
                Fixture::checkResponse($t->doTrackPageView('Page ' . $page));
            }
        }
        // over the archive threshold: the month reads the archive
        Piwik::addAction('FeinwerkDataExploration.getLimits', function (Limits &$limits) {
            $limits = new Limits(archiveVisits: 5);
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

    /** @return array<string, array{0: array<string, string>}> */
    public static function reports(): array
    {
        $base = ['fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc', 'fwdeLimit' => '100'];
        return [
            'two levels' => [$base + ['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits,bounce_rate,nb_pageviews']],
            'three levels, a cut level with its Others' => [$base + ['fwdeDims' => 'deviceType,pageTitle,browser', 'fwdeMetrics' => 'nb_visits,nb_pageviews']],
            'the saved row limit on the first level' => [['fwdeLimit' => '3'] + $base + ['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits']],
            'sorted by the label' => [['fwdeSort' => 'label', 'fwdeOrder' => 'asc'] + $base + ['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits']],
            'sorted by a rate, ascending' => [['fwdeSort' => 'nb_actions_per_visit', 'fwdeOrder' => 'asc'] + $base + ['fwdeDims' => 'browser,pageTitle', 'fwdeMetrics' => 'nb_visits,nb_actions_per_visit']],
            'a number condition' => [$base + ['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeFilters' => 'nb_visits~gt~2']],
            'one dimension and a pivot' => [$base + ['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits', 'fwdePivot' => 'browser', 'fwdePivotLimit' => '3']],
            'two dimensions and a pivot' => [$base + ['fwdeDims' => 'pageTitle,deviceType', 'fwdeMetrics' => 'nb_visits', 'fwdePivot' => 'browser', 'fwdePivotLimit' => '3']],
        ];
    }

    /**
     * @dataProvider reports
     */
    public function testAFlatReportHasTheRowsOfItsLevels(array $state): void
    {
        $id = $this->archived($state);
        $expected = $this->opened($id, 0, []);
        $this->assertNotEmpty($expected);

        $calls = 0;
        Piwik::addAction('API.FeinwerkDataExploration.getSavedReport.end', static function () use (&$calls) {
            $calls++;
        });
        $flat = $this->report($id, ['flat' => 1]);
        $this->assertSame(1, $calls, 'the flattener asks for no level of its own');
        $rows = [];
        foreach ($flat->getRows() as $row) {
            $rows[] = $row->getColumn('label') . ' ' . json_encode(array_diff_key($row->getColumns(), ['label' => 0]));
        }
        // equal numbers may stand in another order
        sort($rows);
        sort($expected);
        $this->assertSame($expected, $rows);
    }

    /** @return array<string, array{0: array<string, string>}> */
    public static function pivots(): array
    {
        $base = ['fwdeDims' => 'pageTitle', 'fwdeMetrics' => 'nb_visits', 'fwdeLimit' => '100'];
        return [
            'weekdays from Monday to Sunday' => [$base + ['fwdePivot' => 'weekday', 'fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc']],
            'the values with the most visits, sorted by the page' => [$base + ['fwdePivot' => 'browser', 'fwdePivotLimit' => '3', 'fwdeSort' => 'label', 'fwdeOrder' => 'asc']],
        ];
    }

    /**
     * A pivot's values keep their order under every row, whatever the rows are sorted by.
     *
     * @dataProvider pivots
     */
    public function testAFlatReportKeepsThePivotsOrder(array $state): void
    {
        $id = $this->archived($state);
        $order = static function (array $labels): array {
            $values = [];
            foreach ($labels as $label) {
                [$row, $value] = explode(' - ', $label);
                $values[$row][] = $value;
            }
            ksort($values);
            return $values;
        };
        $opened = $order(array_map(static fn (string $row): string => (string) preg_replace('/ \{.*$/', '', $row), $this->opened($id, 0, [])));
        $this->assertGreaterThanOrEqual(3, count($opened['Page 1']));
        $this->assertSame($opened, $order($this->report($id, ['flat' => 1])->getColumn('label')));
    }

    /** a flat row's visits are those of its whole path */
    public function testAFlatRowsSegmentNamesEveryDimension(): void
    {
        $id = $this->archived(['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc', 'fwdeLimit' => '100'],
            'countryCode!=xy');
        $first = $this->report($id, ['flat' => 1])->getFirstRow();
        $this->assertSame('Page 1 - Firefox', $first->getColumn('label'));
        $this->assertSame('countryCode!=xy;pageTitle==Page%2B1;browserCode==FF', $first->getMetadata('segment'));
    }

    /**
     * The first level of a report with a number condition looks for a passing combination under each row: one stored table
     * at a time, never the whole record loaded (a wide one on a large website needs gigabytes).
     */
    public function testAConditionNeverLoadsTheWholeRecord(): void
    {
        $state = ['fwdeDims' => 'pageTitle,browser', 'fwdeMetrics' => 'nb_visits', 'fwdeSort' => 'nb_visits', 'fwdeOrder' => 'desc', 'fwdeLimit' => '100'];
        // both before Matomo archives the days
        $plain = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Plain', $state, '', true);
        $filtered = $this->archived($state + ['fwdeFilters' => 'nb_visits~gt~2']);
        // what is loaded once per process does not count
        $this->firstLevel($plain);
        [, $without] = $this->firstLevel($plain);
        [$labels, $with] = $this->firstLevel($filtered);
        // page n has (12 - n) visits by three browsers: more than two of one browser up to page 5
        $this->assertSame(['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5'], $labels);
        // every page has a table of its own, eight in all
        $this->assertLessThanOrEqual($without + 2, $with, "tables alive at once, $without in the report without a condition");
    }

    /** @return array{0: list<string>, 1: int} the first level's labels and the most tables alive at once while it was read */
    private function firstLevel(int $id): array
    {
        $manager = \Piwik\DataTable\Manager::getInstance();
        $counter = new class extends \Piwik\DataTable\Manager {
            public int $live = 0;
            public int $peak = 0;

            public function addTable($table)
            {
                $this->peak = max($this->peak, ++$this->live);
                return parent::addTable($table);
            }

            public function setTableDeleted($id)
            {
                if (isset($this[$id])) {
                    $this->live--;
                }
                parent::setTableDeleted($id);
            }
        };
        $instance = new \ReflectionProperty(\Piwik\DataTable\Manager::class, 'instance');
        $instance->setAccessible(true);
        $manager->deleteAll();
        $instance->setValue(null, $counter);
        try {
            $table = API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id);
            $this->assertTrue((bool) $table->getMetadata('fwde_archived'));
            $labels = $table->getColumn('label');
            unset($table);
        } finally {
            Cache::getTransientCache()->flushAll();
            $counter->deleteAll();
            $instance->setValue(null, $manager);
        }
        sort($labels);
        return [$labels, $counter->peak];
    }

    /** @return list<string> every path with its numbers, opening row by row as the report page does */
    private function opened(int $id, int $idSubtable, array $path): array
    {
        $rows = [];
        $table = API::getInstance()->getSavedReport(1, 'month', '2026-03-15', $id, '', $idSubtable);
        foreach ($table->getRows() as $row) {
            $labels = array_merge($path, [$row->getColumn('label')]);
            $next = (int) $row->getIdSubDataTable();
            if ($next !== 0) {
                array_push($rows, ...$this->opened($id, abs($next), $labels));
                continue;
            }
            $rows[] = implode(' - ', $labels) . ' ' . json_encode(array_diff_key($row->getColumns(), ['label' => 0]));
        }
        return $rows;
    }

    private function report(int $id, array $extra): DataTable
    {
        return Request::processRequest('FeinwerkDataExploration.getSavedReport', $extra + ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15',
            'idSaved' => $id, 'format' => 'original', 'format_metrics' => 0, 'filter_limit' => -1]);
    }

    private function archived(array $state, string $segment = ''): int
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Flat', $state, $segment, true);
        Cache::getTransientCache()->flushAll();
        Cache::getLazyCache()->flushAll();
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => '2026-03-01,2026-03-31']);
        Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'month', 'date' => '2026-03-15']);
        Rules::setBrowserTriggerArchiving(false);
        Cache::getTransientCache()->flushAll();
        return $id;
    }
}
