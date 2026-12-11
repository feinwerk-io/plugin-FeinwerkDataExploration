<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\Cache;
use Piwik\Config;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A saved report shown as bars or a donut sets only properties its view declares (Matomo 5.14.3 showed
 * "Creation of dynamic property Piwik\ViewDataTable\Config::$disable_row_evolution is deprecated" for another
 * plugin's saved report; Matomo declares that property for its HTML table only, and PHP 8.2 reports every other).
 *
 * @group FeinwerkDataExploration
 */
class SavedReportChartViewTest extends IntegrationTestCase
{
    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        Fixture::createSuperUser(false);
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
    }

    public function tearDown(): void
    {
        unset($_GET['idSite'], $_GET['period'], $_GET['date'], $_GET['idSaved']);
        parent::tearDown();
    }

    /** @dataProvider views */
    public function testOnlyDeclaredViewProperties(string $viewDataTable): void
    {
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Chart', ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits'], '', true);
        $_GET = array_merge($_GET, ['period' => 'day', 'date' => '2026-03-27', 'idSaved' => $id]);
        Cache::getTransientCache()->flushAll();
        // only what this plugin's own files raise: Matomo 6.0.0 itself raises PHP 8.5's "Using null as an array offset"
        // while it sorts reports (Category::hasSubcategory, also for its own reports, without any exploration)
        $root = (string) realpath(dirname(__DIR__, 2));
        $deprecations = [];
        set_error_handler(static function (int $level, string $message, string $file = '', int $line = 0) use (&$deprecations, $root): bool {
            $path = (string) (realpath($file) ?: $file);
            if (str_starts_with($path, $root . '/') && !str_starts_with($path, $root . '/vendor/')) {
                $deprecations[] = $message . ' @ ' . substr($path, strlen($root) + 1) . ':' . $line;
            }
            return true;
        }, E_DEPRECATED | E_USER_DEPRECATED);
        try {
            $view = \Piwik\ViewDataTable\Factory::build($viewDataTable, 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true);
        } finally {
            restore_error_handler();
        }
        $this->assertSame([], $deprecations);
        $declared = array_map(static fn (\ReflectionProperty $p): string => $p->getName(), (new \ReflectionClass($view->config))->getProperties());
        $this->assertSame([], array_values(array_diff(array_keys(get_object_vars($view->config)), $declared)), 'dynamic properties');
    }

    /** bars and the donut show the metric chosen for the chart on the page (fwdeChart), as the page's chart does */
    public function testTheChartShowsTheSavedChartMetric(): void
    {
        $chosen = $this->save(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,nb_actions', 'fwdeView' => 'chart', 'fwdeChart' => 'nb_actions']);
        foreach (['graphVerticalBar', 'graphPie'] as $type) {
            $this->assertSame(['nb_actions'], $this->displayed($type, $chosen), $type);
        }
        // a chart metric the exploration no longer has is ignored, as on the page
        $gone = $this->save(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,nb_actions', 'fwdeView' => 'chart', 'fwdeChart' => 'bounce_rate']);
        $this->assertNotContains('bounce_rate', $this->displayed('graphVerticalBar', $gone));
    }

    private function save(array $state): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', 'Chart', $state, '', true);
    }

    /** @return list<string> the metrics the view shows once rendered */
    private function displayed(string $type, int $id): array
    {
        $_GET = array_merge($_GET, ['period' => 'day', 'date' => '2026-03-27', 'idSaved' => $id]);
        Cache::getTransientCache()->flushAll();
        $view = \Piwik\ViewDataTable\Factory::build($type, 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true);
        $view->render();
        return array_values(array_diff((array) $view->config->columns_to_display, ['label']));
    }

    /** @return array<string, array{string}> */
    public function views(): array
    {
        return ['table' => ['table'], 'bars' => ['graphVerticalBar'], 'donut' => ['graphPie'], 'evolution' => ['graphEvolution']];
    }
}
