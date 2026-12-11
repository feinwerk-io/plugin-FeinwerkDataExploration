<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Config;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The coverage of a saved report checks the raw data for the days its archive counts no visits on.
 * Those days are the website's days (patch 6.3.1 / 5.7.1): 6.3.0 / 5.7.0 turned them into UTC the wrong way,
 * so on websites east and west of UTC an empty day next to a busy one counted as missing ("175 of 176 days"), and a day
 * Matomo had not archived yet, with visits only near local midnight, counted as complete with nothing (an empty report).
 *
 * @group FeinwerkDataExploration
 */
class CoverageTimezoneTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0';

    private int $idSite = 0;

    private int $visitors = 0;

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
    }

    public function tearDown(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        unset($_GET['idSite']);
        parent::tearDown();
    }

    /** east and west of UTC (New York on summer time from 8 March 2026), a manual offset, and UTC itself */
    public function timezones(): array
    {
        return [['UTC'], ['Europe/Berlin'], ['America/New_York'], ['UTC+5.5']];
    }

    /**
     * An archived day without visits next to a busy one needs nothing; the visit sits right after the busy day's local
     * midnight and right before the next local midnight.
     *
     * @dataProvider timezones
     */
    public function testEmptyDayNextToBusyOnes(string $timezone): void
    {
        $e = $this->site($timezone);
        $this->visitAt($timezone, '2026-03-12 00:30:00');
        $this->visitAt($timezone, '2026-03-12 23:30:00');
        $reader = $this->reader();
        $this->assertSame([1, 1, 0], $reader->coverage($e, 'day', '2026-03-12', ''));
        $this->assertSame([0, 0, 0], $this->reader()->coverage($e, 'day', '2026-03-11', ''), 'the day before');
        $this->assertSame([0, 0, 0], $this->reader()->coverage($e, 'day', '2026-03-13', ''), 'the day after');
        $this->assertSame([1, 1, 0], $this->reader()->coverage($e, 'range', '2026-03-11,2026-03-13', ''));
    }

    /**
     * A day Matomo has not archived yet needs the record when it has visits, also one right after or right before local
     * midnight, so a short period stays live; a day without visits needs nothing.
     *
     * @dataProvider timezones
     */
    public function testDayNotArchivedYet(string $timezone): void
    {
        $e = $this->site($timezone);
        $this->visitAt($timezone, '2026-03-20 00:30:00');
        $this->visitAt($timezone, '2026-03-22 23:30:00');
        Rules::setBrowserTriggerArchiving(false);
        $this->assertSame([0, 1, 0], $this->reader()->coverage($e, 'day', '2026-03-20', ''), 'right after local midnight');
        $this->assertSame([0, 0, 0], $this->reader()->coverage($e, 'day', '2026-03-21', ''), 'no visits');
        $this->assertSame([0, 1, 0], $this->reader()->coverage($e, 'day', '2026-03-22', ''), 'right before local midnight');
        $this->assertSame([0, 2, 0], $this->reader()->coverage($e, 'range', '2026-03-19,2026-03-23', ''));
    }

    /**
     * Berlin's day of 23 hours (summer time from 29 March 2026) ends at 22:00 UTC: a visit at 00:30 local time on the
     * next day is that day's, not the short day's
     */
    public function testShortDayOfTheTimeChange(): void
    {
        $e = $this->site('Europe/Berlin');
        $this->visitAt('Europe/Berlin', '2026-03-30 00:30:00');
        Rules::setBrowserTriggerArchiving(false);
        $this->assertSame([0, 0, 0], $this->reader()->coverage($e, 'day', '2026-03-29', ''));
        $this->assertSame([0, 1, 0], $this->reader()->coverage($e, 'day', '2026-03-30', ''));
    }

    private function site(string $timezone): ArchivedExploration
    {
        $idSite = Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, $timezone);
        $_GET['idSite'] = $idSite;
        $this->idSite = $idSite;
        $id = (new SavedExplorationStore())->add($idSite, 'superUserLogin', 'Browsers', ['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits'], '', true);
        Cache::getTransientCache()->flushAll();
        $exploration = (new ArchivedExplorations(new ArchiveSettings()))->find($idSite, $id);
        $this->assertNotNull($exploration);
        return $exploration;
    }

    /** one visit at a local time of the website */
    private function visitAt(string $timezone, string $local): void
    {
        $utc = gmdate('Y-m-d H:i:s', strtotime($local . ' UTC') - $this->offsetSeconds($timezone, $local));
        $t = Fixture::getTracker($this->idSite, $utc, true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.' . (++$this->visitors));
        $t->setUserAgent(self::FIREFOX);
        $t->setForceVisitDateTime($utc);
        $t->setUrl('https://example.com/');
        Fixture::checkResponse($t->doTrackPageView('Home'));
    }

    private function offsetSeconds(string $timezone, string $local): int
    {
        if (preg_match('/^UTC([+-]\d+(?:\.\d+)?)$/', $timezone, $m) === 1) {
            return (int) round((float) $m[1] * 3600);
        }
        return (new \DateTime($local, new \DateTimeZone($timezone)))->getOffset();
    }

    private function reader(): ArchivedReportReader
    {
        Cache::getTransientCache()->flushAll();
        return new ArchivedReportReader();
    }
}
