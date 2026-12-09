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
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Config;
use Piwik\Db;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Remember;
use Piwik\Plugins\FeinwerkDataExploration\SystemSettings;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Plugins\PrivacyManager\PrivacyManager;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The raw data check compares Matomo's day archives with the raw visits of each day: a day Matomo counted visits for
 * that has no raw visit left is missing, the first day with raw visits is incomplete when it has fewer than Matomo
 * counted, a day without visits is never flagged, and the days before the website's first data are reported apart.
 *
 * @group FeinwerkDataExploration
 */
class RawDataCoverageTest extends IntegrationTestCase
{
    private const FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0';

    /** the check's "today", so no case depends on the clock */
    private const TODAY = '2026-04-01';

    private int $visitors = 0;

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
    }

    public function tearDown(): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testCompleteRawDataIsComplete(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([
            'first' => '2026-03-01', 'last' => '2026-03-10', 'checkedDays' => 10, 'complete' => true, 'noRawData' => false,
            'missingDays' => 0, 'missingRanges' => [], 'incompleteDays' => [], 'dataFrom' => null, 'leadingGapDays' => 0,
        ], $r->toArray());
    }

    /** raw data deleted before noon of 4 March after Matomo archived it, as "Delete old raw data" or a manual delete does */
    public function testDeletedDaysAreMissingAndTheCutDayIncomplete(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBefore($idSite, '2026-03-04 12:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([['2026-03-01', '2026-03-03']], $r->missingRanges);
        $this->assertSame(3, $r->missingDays());
        $this->assertSame(['2026-03-04'], $r->incompleteDays);
        $this->assertSame(4, $r->leadingGapDays);
        $this->assertNull($r->dataFrom, 'Matomo has data from the period\'s first day on');
        $this->assertFalse($r->isComplete());
    }

    public function testAGapInTheMiddleHasNoLeadingCut(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBetween($idSite, '2026-03-05 00:00:00', '2026-03-07 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([['2026-03-05', '2026-03-06']], $r->missingRanges);
        $this->assertSame([], $r->incompleteDays, 'only the first day with raw visits can be incomplete');
        $this->assertNull($r->leadingGapDays);
    }

    public function testASingleMissingDayIsARangeOfOneDay(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBetween($idSite, '2026-03-08 00:00:00', '2026-03-09 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([['2026-03-08', '2026-03-08']], $r->missingRanges);
        $this->assertSame(1, $r->missingDays());
    }

    /** a day without visits has no archive and no raw data; the deletion setting must not turn it into a gap */
    public function testQuietDayIsNeverMissingEvenWithTheDeleteSetting(): void
    {
        $idSite = $this->site('UTC');
        foreach (['01', '02', '03', '04', '05', '06', '08', '09', '10'] as $day) {
            $this->visits($idSite, '2026-03-' . $day . ' 10:00:00', 2);
        }
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        PrivacyManager::savePurgeDataSettings(['delete_logs_enable' => 1, 'delete_logs_older_than' => 1]);

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([], $r->missingRanges);
        $this->assertTrue($r->isComplete());
        $this->assertSame(0, $r->leadingGapDays);
    }

    /** a quiet day inside deleted days neither ends the gap at the start nor splits the missing days */
    public function testAQuietDayInsideTheDeletedDaysKeepsTheCut(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDaysWithout($idSite, ['04']);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBefore($idSite, '2026-03-05 12:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([['2026-03-01', '2026-03-03']], $r->missingRanges, 'a run ends before a day that is not missing');
        $this->assertSame(3, $r->missingDays());
        $this->assertSame(['2026-03-05'], $r->incompleteDays);
        $this->assertSame(5, $r->leadingGapDays, 'the first complete day is 6 March');
        $this->assertFalse($r->noRawData);
    }

    /** deleted days with quiet days among and after them: no raw data at all, and no day left to cut to */
    public function testAPeriodWithoutRawDataSaysSoAlsoWithQuietDays(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDaysWithout($idSite, ['04', '09', '10']);
        $this->visits($idSite, '2026-03-20 10:00:00', 1);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBefore($idSite, '2026-03-11 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertTrue($r->noRawData);
        $this->assertSame([['2026-03-01', '2026-03-08']], $r->missingRanges);
        $this->assertSame(7, $r->missingDays());
        $this->assertSame(10, $r->leadingGapDays, 'no complete day: a cut would keep none');
    }

    /** today belongs to the period: its raw visits are raw data the table shows, so the period has raw data */
    public function testARawVisitTodayMeansThePeriodHasRawData(): void
    {
        $idSite = $this->site('UTC');
        for ($day = 25; $day <= 31; $day++) {
            $this->visits($idSite, '2026-03-' . $day . ' 10:00:00', 1);
        }
        $this->visits($idSite, self::TODAY . ' 08:00:00', 1);
        $this->archive($idSite, '2026-03-25', '2026-03-31');
        $this->deleteRawBefore($idSite, self::TODAY . ' 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-25,' . self::TODAY, self::TODAY);

        $this->assertSame(7, $r->missingDays());
        $this->assertFalse($r->noRawData, "today's visit is raw data of the period");
    }

    /** days Matomo has not archived yet may hold raw visits: they are no proof that raw data is gone */
    public function testDaysNotArchivedYetAreNoProofOfMissingRawData(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-05');
        $this->deleteRawBefore($idSite, '2026-03-06 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertSame([['2026-03-01', '2026-03-05']], $r->missingRanges);
        $this->assertFalse($r->noRawData, '6 to 10 March still have raw visits');
    }

    public function testDaysBeforeTheWebsitesFirstDataAreNotMissing(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');

        $r = $this->coverage()->check($idSite, 'range', '2026-02-15,2026-03-10', self::TODAY);

        $this->assertSame('2026-03-01', $r->dataFrom);
        $this->assertSame([], $r->missingRanges);
        $this->assertSame(14, $r->leadingGapDays, '15 to 28 February');
        $this->assertTrue($r->isComplete());
    }

    public function testFirstDataFromTheArchiveWhenRawDataIsGone(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBefore($idSite, '2026-03-06 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-02-20,2026-03-10', self::TODAY);

        $this->assertSame('2026-03-01', $r->dataFrom, 'Matomo\'s archive knows the visits the raw data lost');
        $this->assertSame([['2026-03-01', '2026-03-05']], $r->missingRanges);
        $this->assertSame(14, $r->leadingGapDays, '9 days before data, 5 missing');
    }

    public function testAWebsiteWithoutAnyDataIsComplete(): void
    {
        $idSite = $this->site('UTC');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $this->assertTrue($r->isComplete());
        $this->assertNull($r->dataFrom);
        $this->assertSame(0, $r->leadingGapDays);
    }

    public function testTodayAndFutureDaysAreNotChecked(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $this->deleteRawBefore($idSite, '2026-03-11 00:00:00');

        $r = $this->coverage()->check($idSite, 'range', '2026-03-08,2026-03-14', '2026-03-10');
        $this->assertSame(2, $r->checkedDays, '8 and 9 March');
        $this->assertSame([['2026-03-08', '2026-03-09']], $r->missingRanges, 'today, 10 March, is not checked');
        $this->assertSame('2026-03-08', $r->first);
        $this->assertSame('2026-03-14', $r->last);

        $today = $this->coverage()->check($idSite, 'day', '2026-03-10', '2026-03-10');
        $this->assertSame(0, $today->checkedDays);
        $this->assertTrue($today->isComplete());
    }

    /**
     * The days are the website's own: visits right after and right before local midnight belong to that local day, and
     * the quiet day after it is not missing.
     *
     * @dataProvider timezones
     */
    public function testDaysAreTheWebsitesOwn(string $timezone): void
    {
        $idSite = $this->site($timezone);
        $this->visitAt($idSite, $timezone, '2026-03-02 12:00:00');
        $this->visitAt($idSite, $timezone, '2026-03-03 00:30:00');
        $this->visitAt($idSite, $timezone, '2026-03-03 23:30:00');
        $this->visitAt($idSite, $timezone, '2026-03-05 12:00:00');
        $this->archive($idSite, '2026-03-02', '2026-03-05');
        $this->deleteRawBetween(
            $idSite,
            $this->utc($timezone, '2026-03-03 00:00:00'),
            $this->utc($timezone, '2026-03-04 00:00:00')
        );

        $r = $this->coverage()->check($idSite, 'range', '2026-03-02,2026-03-05', self::TODAY);

        $this->assertSame([['2026-03-03', '2026-03-03']], $r->missingRanges);
        $this->assertSame([], $r->incompleteDays);
    }

    /**
     * The first raw day in the website's time zone: the deletion cut a local day after its first visit, so that day is
     * incomplete, not the UTC day.
     *
     * @dataProvider timezones
     */
    public function testTheCutDayIsTheWebsitesDay(string $timezone): void
    {
        $idSite = $this->site($timezone);
        $this->visitAt($idSite, $timezone, '2026-03-02 12:00:00');
        $this->visitAt($idSite, $timezone, '2026-03-03 00:30:00');
        $this->visitAt($idSite, $timezone, '2026-03-03 23:30:00');
        $this->archive($idSite, '2026-03-02', '2026-03-04');
        $this->deleteRawBefore($idSite, $this->utc($timezone, '2026-03-03 12:00:00'));

        $r = $this->coverage()->check($idSite, 'range', '2026-03-02,2026-03-04', self::TODAY);

        $this->assertSame([['2026-03-02', '2026-03-02']], $r->missingRanges);
        $this->assertSame(['2026-03-03'], $r->incompleteDays);
        $this->assertSame(3, $r->leadingGapDays, '4 March has no visits: no complete day to cut to');
    }

    /** east and west of UTC */
    public function timezones(): array
    {
        return [['Pacific/Auckland'], ['America/New_York']];
    }

    public function testAPeriodOver366DaysIsRefused(): void
    {
        $idSite = $this->site('UTC');

        $this->expectException(ExplorationException::class);
        $this->expectExceptionMessage('366');
        $this->coverage()->check($idSite, 'range', '2025-01-01,2026-03-10', self::TODAY);
    }

    public function testAYearIsAllowed(): void
    {
        $idSite = $this->site('UTC');

        $this->assertSame(365, $this->coverage()->check($idSite, 'year', '2025-01-01', self::TODAY)->checkedDays);
    }

    public function testSeveralPeriodsAreRefused(): void
    {
        $idSite = $this->site('UTC');

        $this->expectException(ExplorationException::class);
        $this->coverage()->check($idSite, 'day', 'last7', self::TODAY);
    }

    /** one LIMIT 1 probe per day, every one on Matomo's index of a website's visits by time */
    public function testTheProbeIsOneIndexedStatement(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $days = [];
        for ($d = 0; $d < 60; $d++) {
            $days[] = date('Y-m-d', strtotime('2026-01-01 +' . $d . ' days UTC'));
        }

        [$sql, $bind] = RawDataCoverage::probeSql($idSite, $days, 'UTC');

        $this->assertSame(60, substr_count($sql, 'LIMIT 1'));
        $this->assertSame(60 * 2, count($bind), 'the start and end of each day; the website id is an integer in the SQL');
        $rows = Db::fetchAll('EXPLAIN ' . $sql, $bind);
        $visitRows = array_filter($rows, static fn (array $row): bool => str_ends_with((string) ($row['table'] ?? ''), 'log_visit'));
        $this->assertCount(60, $visitRows);
        foreach ($visitRows as $row) {
            $this->assertSame('index_idsite_datetime', $row['key']);
        }
    }

    /** with the setting "use the read replica" off the check stays on the main database, as explorations do */
    public function testTheReplicaSettingOffKeepsTheCheckOnTheMainDatabase(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $settings = new SystemSettings();
        $settings->useReader->setValue(false);
        $settings->save();
        // a replica that cannot be reached: any statement sent there fails
        Config::getInstance()->database_reader = [
            'host' => '127.0.0.1', 'port' => '1', 'username' => 'nobody', 'password' => '', 'dbname' => 'nothing',
        ];
        try {
            $r = $this->coverage()->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);
        } finally {
            Config::getInstance()->database_reader = [];
        }

        $this->assertTrue($r->isComplete());
        $this->assertSame(10, $r->checkedDays);
    }

    /**
     * The website's first archived day reads Matomo's archive index in date order and stops at the first day with
     * visits, instead of reading every archive row of the website (millions on a large instance).
     */
    public function testTheFirstArchivedDayReadsTheIndexInDateOrder(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $tables = ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE);
        $this->assertNotEmpty($tables);

        $sql = RawDataCoverage::firstArchivedDaySql($idSite, $tables);

        $this->assertSame(count($tables), substr_count($sql, 'ORDER BY date1 LIMIT 1'));
        $this->assertStringNotContainsString('((', $sql, 'no doubled parentheses (MySQL 5.7)');
        foreach (Db::fetchAll('EXPLAIN ' . $sql) as $row) {
            if (!str_contains((string) ($row['table'] ?? ''), 'archive_numeric')) {
                continue;
            }
            $this->assertSame('index_idsite_dates_period', $row['key'], json_encode($row));
            $this->assertNotSame('ALL', $row['type'], 'no scan of the whole table');
            $this->assertStringNotContainsString('filesort', (string) $row['Extra'], 'the index gives the order');
        }
        $this->assertSame('2026-03-01', RawDataCoverage::firstArchivedDayFrom((array) Db::fetchRow($sql)));
    }

    public function testTheResultIsCachedPerWebsiteAndPeriod(): void
    {
        $idSite = $this->site('UTC');
        $this->tenDays($idSite);
        $this->archive($idSite, '2026-03-01', '2026-03-10');
        $store = [];
        $remember = new Remember(
            static fn (string $key) => $store[$key] ?? false,
            static function (string $key, $value, int $ttl) use (&$store): void {
                $store[$key] = [$value, $ttl];
            }
        );

        (new RawDataCoverage($remember))->check($idSite, 'range', '2026-03-01,2026-03-10', self::TODAY);

        $key = 'fwde_rawcov_' . $idSite . '_2026-03-01_2026-03-10_' . self::TODAY;
        $this->assertArrayHasKey($key, $store);
        $this->assertSame(3600, $store[$key][1], 'a period that ended before yesterday');
    }

    private function coverage(): RawDataCoverage
    {
        Cache::getTransientCache()->flushAll();
        return new RawDataCoverage(new Remember(static fn () => false, static function (): void {
        }));
    }

    private function site(string $timezone): int
    {
        return (int) Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, $timezone);
    }

    /** three visits on each of 1 to 10 March 2026 (UTC), two of them before noon */
    private function tenDays(int $idSite): void
    {
        for ($d = 1; $d <= 10; $d++) {
            $day = sprintf('2026-03-%02d', $d);
            $this->visits($idSite, $day . ' 08:00:00', 1);
            $this->visits($idSite, $day . ' 10:00:00', 1);
            $this->visits($idSite, $day . ' 14:00:00', 1);
        }
    }

    /**
     * three visits on each of 1 to 10 March 2026 (UTC) but the given days (two digits)
     *
     * @param list<string> $quiet
     */
    private function tenDaysWithout(int $idSite, array $quiet): void
    {
        for ($d = 1; $d <= 10; $d++) {
            $day = sprintf('%02d', $d);
            if (!in_array($day, $quiet, true)) {
                $this->visits($idSite, '2026-03-' . $day . ' 08:00:00', 1);
                $this->visits($idSite, '2026-03-' . $day . ' 10:00:00', 1);
                $this->visits($idSite, '2026-03-' . $day . ' 14:00:00', 1);
            }
        }
    }

    private function visits(int $idSite, string $utcDateTime, int $count): void
    {
        for ($i = 0; $i < $count; $i++) {
            $t = Fixture::getTracker($idSite, $utcDateTime, true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.' . intdiv(++$this->visitors, 250) . '.' . ($this->visitors % 250 + 1));
            $t->setUserAgent(self::FIREFOX);
            $t->setForceVisitDateTime($utcDateTime);
            $t->setUrl('https://example.com/');
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    private function visitAt(int $idSite, string $timezone, string $local): void
    {
        $this->visits($idSite, $this->utc($timezone, $local), 1);
    }

    /** a local time of the website as UTC */
    private function utc(string $timezone, string $local): string
    {
        $offset = (new \DateTime($local, new \DateTimeZone($timezone)))->getOffset();
        return gmdate('Y-m-d H:i:s', strtotime($local . ' UTC') - $offset);
    }

    /** Matomo's day archives of the days, then no more archiving, as on a server that archives by cron */
    private function archive(int $idSite, string $first, string $last): void
    {
        Rules::setBrowserTriggerArchiving(true);
        Request::processRequest('VisitsSummary.get', ['idSite' => $idSite, 'period' => 'day', 'date' => $first . ',' . $last]);
        Rules::setBrowserTriggerArchiving(false);
    }

    private function deleteRawBefore(int $idSite, string $utc): void
    {
        $this->deleteRawBetween($idSite, '2000-01-01 00:00:00', $utc);
    }

    private function deleteRawBetween(int $idSite, string $fromUtc, string $toUtc): void
    {
        $visit = Common::prefixTable('log_visit');
        $ids = Db::fetchAll(
            'SELECT idvisit FROM ' . $visit . ' WHERE idsite = ? AND visit_last_action_time >= ? AND visit_last_action_time < ?',
            [$idSite, $fromUtc, $toUtc]
        );
        $this->assertNotEmpty($ids, 'the fixture has raw visits there');
        foreach ($ids as $row) {
            Db::query('DELETE FROM ' . Common::prefixTable('log_link_visit_action') . ' WHERE idvisit = ?', [$row['idvisit']]);
            Db::query('DELETE FROM ' . $visit . ' WHERE idvisit = ?', [$row['idvisit']]);
        }
    }
}
