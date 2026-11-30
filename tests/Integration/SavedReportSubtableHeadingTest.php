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
 * An expanded row of a saved report names its own dimension (Peter, 2026-11-30: "die Überschrift der zweiten Dimension
 * im gespeicherten Bericht [ist] die gleiche wie für die erste Dimension"). Matomo loads a row's sub table as a table of
 * its own inside the row, with its own header; the report asks the same API method for every level, so the header has
 * to follow the level of the table it shows: live (sub table ids from the label path) and archived (Matomo's ids).
 *
 * @group FeinwerkDataExploration
 */
class SavedReportSubtableHeadingTest extends IntegrationTestCase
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
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $_GET['idSite'] = 1;
        $t = Fixture::getTracker(1, self::DAY . ' 10:00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.1');
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
        StaticContainer::get(Translator::class)->setCurrentLanguage('de');
    }

    public function tearDown(): void
    {
        StaticContainer::get(Translator::class)->setCurrentLanguage('en');
        unset($_GET['idSite'], $_GET['period'], $_GET['date'], $_GET['idSaved'], $_GET['idSubtable']);
        parent::tearDown();
    }

    public function testFirstLevelNamesTheFirstDimension(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,deviceType']);
        $this->assertSame('Browser', $this->heading($id, 'day', self::DAY, 0));
    }

    public function testSubTableNamesTheSecondDimension(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,deviceType']);
        $this->assertSame('Gerätetyp', $this->heading($id, 'day', self::DAY, $this->subtable($id, 'day', self::DAY)));
    }

    public function testThirdLevelNamesTheThirdDimension(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,deviceType,operatingSystem']);
        $second = $this->subtable($id, 'day', self::DAY);
        $this->assertSame('Gerätetyp', $this->heading($id, 'day', self::DAY, $second));
        $this->assertSame('Betriebssystem-Familie', $this->heading($id, 'day', self::DAY, $this->subtable($id, 'day', self::DAY, $second)));
    }

    public function testPivotLevelNamesThePivot(): void
    {
        $id = $this->save(['fwdeDims' => 'browser', 'fwdePivot' => 'deviceType']);
        $this->assertSame('Gerätetyp', $this->heading($id, 'day', self::DAY, $this->subtable($id, 'day', self::DAY)));
    }

    public function testArchivedLevelsNameTheirDimension(): void
    {
        $id = $this->save(['fwdeDims' => 'browser,deviceType,operatingSystem']);
        $second = $this->subtable($id, 'month', '2026-03-15');
        $this->assertSame('Gerätetyp', $this->heading($id, 'month', '2026-03-15', $second));
        $this->assertSame('Betriebssystem-Familie', $this->heading($id, 'month', '2026-03-15', $this->subtable($id, 'month', '2026-03-15', $second)));
    }

    /** @param array<string, string> $state */
    private function save(array $state): int
    {
        return (new SavedExplorationStore())->add(1, 'superUserLogin', 'Levels', $state + ['fwdeMetrics' => 'nb_visits'], '', true);
    }

    /** the sub table id of the first row of the level (the first level when $idSubtable is 0) */
    private function subtable(int $id, string $period, string $date, int $idSubtable = 0): int
    {
        Cache::getTransientCache()->flushAll();
        $table = Request::processRequest('FeinwerkDataExploration.getSavedReport', ['idSite' => 1, 'period' => $period,
            'date' => $date, 'idSaved' => $id, 'idSubtable' => $idSubtable, 'format_metrics' => 0], []);
        if ($period === 'month') {
            $this->assertTrue((bool) $table->getMetadata('fwde_archived'), 'the month comes from the archive');
        }
        $sub = (int) $table->getFirstRow()->getIdSubDataTable();
        $this->assertGreaterThan(0, $sub);
        return $sub;
    }

    /** the label column's heading of the table Matomo renders for that level */
    private function heading(int $id, string $period, string $date, int $idSubtable): string
    {
        Cache::getTransientCache()->flushAll();
        $_GET = array_merge($_GET, ['period' => $period, 'date' => $date, 'idSaved' => $id]);
        unset($_GET['idSubtable']);
        if ($idSubtable > 0) {
            $_GET['idSubtable'] = $idSubtable;
        }
        $html = \Piwik\ViewDataTable\Factory::build('table', 'FeinwerkDataExploration.getSavedReport', 'FeinwerkDataExploration.getSavedReport', true)->render();
        $this->assertSame(1, preg_match('/<th[^>]*>(.*?)<\/th>/s', $html, $m), 'the table has a header');
        return trim((string) preg_replace('/\s+/', ' ', strip_tags($m[1])));
    }
}
