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
use Piwik\Db;
use Piwik\NoAccessException;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Site;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The API of the raw data check: one period, the result as plain values, the same access rules as an exploration.
 *
 * @group FeinwerkDataExploration
 */
class ApiRawDataCoverageTest extends IntegrationTestCase
{
    private int $idSite = 0;

    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        Fixture::createSuperUser(false);
        Fixture::loadAllTranslations();
        IPAnonymizer::deactivate();
        FakeAccess::$superUser = true;
        Cache::getLazyCache()->flushAll();
        Config::getInstance()->FeinwerkDataExploration = [];
        $this->idSite = (int) Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
    }

    public function tearDown(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Fixture::resetTranslations();
        parent::tearDown();
    }

    /** two days archived, the first one's raw data deleted afterwards */
    public function testAnswersTheResultShape(): void
    {
        foreach (['2026-03-02 10:00:00', '2026-03-03 10:00:00'] as $time) {
            $t = Fixture::getTracker($this->idSite, $time, true, true);
            $t->setNewVisitorId();
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
        Request::processRequest('VisitsSummary.get', ['idSite' => $this->idSite, 'period' => 'day', 'date' => '2026-03-01,2026-03-04']);
        Rules::setBrowserTriggerArchiving(false);
        Db::query('DELETE FROM ' . Common::prefixTable('log_visit') . ' WHERE idsite = ? AND visit_last_action_time < ?', [$this->idSite, '2026-03-03 00:00:00']);

        $result = Request::processRequest('FeinwerkDataExploration.getRawDataCoverage', [
            'idSite' => $this->idSite, 'period' => ' range ', 'date' => ' 2026-03-01,2026-03-04 ', 'format' => 'original',
        ]);

        $this->assertSame([
            'first' => '2026-03-01',
            'last' => '2026-03-04',
            'checkedDays' => 4,
            'complete' => false,
            'noRawData' => false,
            'missingDays' => 1,
            'missingRanges' => [['2026-03-02', '2026-03-02']],
            'incompleteDays' => [],
            'dataFrom' => '2026-03-02',
            'leadingGapDays' => 2,
        ], $result);
    }

    public function testRefusesMoreThan366Days(): void
    {
        try {
            API::getInstance()->getRawDataCoverage($this->idSite, 'range', '2025-01-01,2026-03-10');
            $this->fail('more than 366 days must be refused');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorCoverageTooLong', $e->getTranslationKey());
            $this->assertSame(400, $e->getCode());
            $this->assertStringContainsString('366', $e->getMessage());
            $this->assertStringContainsString('period', $e->getMessage());
            $this->assertStringContainsString('date', $e->getMessage());
        }
    }

    public function testAnonymousIsRefused(): void
    {
        FakeAccess::clearAccess(false, [], [$this->idSite], 'anonymous');

        $this->expectException(NoAccessException::class);
        API::getInstance()->getRawDataCoverage($this->idSite, 'day', '2026-03-02');
    }

    public function testWithoutViewAccessIsRefused(): void
    {
        FakeAccess::clearAccess(false, [], [], 'viewer');

        $this->expectException(NoAccessException::class);
        API::getInstance()->getRawDataCoverage($this->idSite, 'day', '2026-03-02');
    }

    public function testRollUpSiteIsRefused(): void
    {
        Db::query('UPDATE ' . Common::prefixTable('site') . " SET type = 'rollup' WHERE idsite = ?", [$this->idSite]);
        Site::clearCache();
        Cache::getTransientCache()->flushAll();

        try {
            API::getInstance()->getRawDataCoverage($this->idSite, 'day', '2026-03-02');
            $this->fail('a roll-up site must be refused');
        } catch (ExplorationException $e) {
            $this->assertSame('FeinwerkDataExploration_ErrorRollUp', $e->getTranslationKey());
        }
    }

    public function testViewAccessIsEnough(): void
    {
        FakeAccess::clearAccess(false, [], [$this->idSite], 'viewer');

        $result = API::getInstance()->getRawDataCoverage($this->idSite, 'day', '2026-03-02');

        $this->assertSame(1, $result['checkedDays']);
        $this->assertTrue($result['complete']);
    }
}
