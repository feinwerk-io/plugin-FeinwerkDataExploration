<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\API\Request;
use Piwik\Cache;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;
use Piwik\Translation\Translator;

/**
 * Numbers in a saved report are formatted once (Peter, 2026-11-30: "14,46" visits instead of 14.459, "2,1" conversions
 * instead of 2.097). Matomo's table formats every cell with its number filter, which reads an already formatted German
 * "1.234" as 1.234; so counts and plain numbers stay raw numbers in the API, as in Matomo's own reports, and only money,
 * rates and durations are formatted by their metric (their text is no plain number).
 *
 * @group FeinwerkDataExploration
 */
class SavedReportNumbersTest extends IntegrationTestCase
{
    private const DAY = '2026-03-27';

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
        Fixture::createWebsite('2026-01-01 00:00:00', 1, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        $t = Fixture::getTracker(1, self::DAY . ' 10:00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.1');
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
        $t->setForceVisitDateTime(self::DAY . ' 10:01:00');
        Fixture::checkResponse($t->doTrackEvent('Shop', 'Order', 'Big', 5000));
        StaticContainer::get(Translator::class)->setCurrentLanguage('de');
    }

    public function tearDown(): void
    {
        StaticContainer::get(Translator::class)->setCurrentLanguage('en');
        unset($_GET['idSite'], $_GET['period'], $_GET['date'], $_GET['idSaved']);
        parent::tearDown();
    }

    public function testTableCellsAreFormattedOnce(): void
    {
        $id = $this->save('nb_visits,sum_event_value');
        $_GET = array_merge($_GET, ['period' => 'day', 'date' => self::DAY, 'idSaved' => $id]);
        Cache::getTransientCache()->flushAll();
        $html = \Piwik\ViewDataTable\Factory::build('table', 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true)->render();
        preg_match_all('/<td[^>]*class="[^"]*column[^"]*"[^>]*>(.*?)<\/td>/s', $html, $m);
        $cells = array_map(static fn (string $cell): string => trim(preg_replace('/\s+/', ' ', strip_tags($cell))), $m[1]);
        $this->assertContains('5.000', array_map(static fn (string $c): string => (string) preg_replace('/^.*\s/', '', $c), $cells), json_encode($cells));
    }

    public function testApiKeepsCountsRaw(): void
    {
        $id = $this->save('nb_visits,sum_event_value,bounce_rate,revenue');
        $_GET['idSaved'] = $id;
        $row = Request::processRequest('FeinwerkDataExploration.getSavedReport', ['idSite' => 1, 'period' => 'day',
            'date' => self::DAY, 'idSaved' => $id, 'format_metrics' => 1], [])->getFirstRow();
        $this->assertSame(1, $row->getColumn('nb_visits'));
        $this->assertEquals(5000, $row->getColumn('sum_event_value'));
        $this->assertIsNotNumeric($row->getColumn('bounce_rate'));
        $this->assertStringContainsString('%', (string) $row->getColumn('bounce_rate'));
        $this->assertIsNotNumeric($row->getColumn('revenue'));
    }

    private function save(string $metrics): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', 'Events', ['fwdeDims' => 'browser', 'fwdeMetrics' => $metrics], '', true);
    }
}
