<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration\Archive;

use Piwik\API\Request;
use Piwik\Archive;
use Piwik\Archive\ArchiveInvalidator;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\DataTable\DataTableInterface;
use Piwik\DataTable\Manager;
use Piwik\Db;
use Piwik\Period\Day;
use Piwik\Piwik;
use Piwik\Date;
use Piwik\Plugins\CoreAdminHome\API as CoreAdminHomeApi;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\DayTree;
use Piwik\Plugins\FeinwerkDataExploration\Archive\PhpMemory;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredMetrics;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Segment;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A week, month or year that Matomo builds for all plugins adds up the exploration's record one stored table at a time,
 * as Matomo's own aggregation does: holding every sub-period's whole record at once needed gigabytes for a wide
 * exploration on a large website (a three-level exploration on page URLs, one month: about 2 GB), more than archiving
 * usually may use, and an out-of-memory error ends the period's archive for every plugin.
 *
 * @group FeinwerkDataExploration
 */
class NewestSubperiodMemoryTest extends IntegrationTestCase
{
    private const MONDAY = '2026-03-02';
    private const URLS = 8;
    private const BIG_DAY = '2026-03-04';
    private const USER_AGENTS = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    ];

    private ?Manager $manager = null;

    /** @var list<ArchivedExploration> */
    private array $also = [];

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
        if ($this->manager !== null) {
            self::setManager($this->manager);
            $this->manager = null;
        }
        unset($_GET['idSite'], $_GET['trigger'], $_GET['pluginOnly']);
        Rules::setBrowserTriggerArchiving(true);
        Config::getInstance()->FeinwerkDataExploration = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testTheWeekNeverHoldsEveryDaysRecordAtOnce(): void
    {
        $exploration = $this->week();
        $dayTables = self::countTables($this->stored('day', self::MONDAY, $exploration->recordName()));
        $this->assertGreaterThanOrEqual(1 + self::URLS + self::URLS * 3, $dayTables, 'a page, a browser and a pivot level');

        $counter = new LiveTableCounter();
        $this->manager = Manager::getInstance();
        $this->manager->deleteAll();
        self::setManager($counter);
        try {
            $this->archive('week', self::MONDAY);
        } finally {
            // every table made meanwhile goes with the counter: a table destroyed later by its id would hit the original
            Cache::getTransientCache()->flushAll();
            $counter->deleteAll();
            self::setManager($this->manager);
            $this->manager = null;
        }

        // the sum of the week (its pages and browsers are the same every day) plus the table being added; before, all
        // seven days at once: seven times a day's tables
        $this->assertLessThan(3 * $dayTables, $counter->peak, "peak of live tables, a day's record has $dayTables");
        $this->assertSame(7 * self::URLS * 3, (int) array_sum($this->stored('week', self::MONDAY, $exploration->recordName())->getColumn('nb_visits')));
    }

    /** the stored week equals the sum of the days as Matomo adds them up, with "Others" rows, a pivot and the marker */
    public function testTheWeekIsTheSumOfItsDays(): void
    {
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows' => 5, 'archive_max_rows_subtable' => 2];
        $exploration = $this->week();
        $settings = ArchiveSettings::fromConfig();
        $ops = StoredMetrics::aggregationOps($exploration->definition->metricIds) + [DayTree::LEVEL => 'max'];
        $sortBy = array_keys(array_filter($ops, static fn (string $op): bool => $op === 'sum'))[0];
        $expected = [];
        foreach ([[$exploration->recordName(), $settings->maxRows], [$exploration->pivotTotalsName(), $settings->maxRowsSubtable]] as [$name, $maxRows]) {
            $expected[$name] = self::tree(self::oldSum($name, $ops, $maxRows, $settings->maxRowsSubtable, $sortBy));
        }

        $this->archive('week', self::MONDAY);

        foreach ($expected as $name => $tree) {
            $this->assertEquals($tree, self::tree($this->stored('week', self::MONDAY, $name)), $name);
        }
        $record = $this->stored('week', self::MONDAY, $exploration->recordName());
        $this->assertSame(5, $record->getRowsCount(), 'four pages and "Others"');
        $this->assertSame(7 * self::URLS * 3, (int) array_sum($record->getColumn('nb_visits')));
        Rules::setBrowserTriggerArchiving(false);
        $marker = Archive::build(1, 'week', self::MONDAY)->getNumeric($exploration->markerName());
        // one name still comes back as an array by name
        $this->assertEquals(7, is_array($marker) ? ($marker[$exploration->markerName()] ?? 0) : $marker, 'days in the marker');
    }

    /**
     * Days that differ (other pages, other counts per page and browser), one of them with more stored tables than one
     * chunk holds: every sub table must reach the row of its own day and page.
     */
    public function testUnequalDaysOverSeveralChunksAddUpAsBefore(): void
    {
        [$exploration, $visits] = $this->unequalWeek();
        $this->assertGreaterThan(100, self::countTables($this->stored('day', self::BIG_DAY, $exploration->recordName())), 'two chunks');
        $expected = $this->expectedWeek($exploration);

        $this->archive('week', self::MONDAY);

        $this->assertWeekIs($expected, $exploration, $visits);
    }

    /**
     * A day with two archives that both hold the record: the older full archive in two chunks, a newer and smaller
     * archive of this plugin (built with lower caps) in one. The newer one counts; the older one's second chunk names
     * sub tables the newer one does not have.
     */
    public function testANewerSmallerPluginArchiveOfADayWinsOverItsFullArchive(): void
    {
        [$exploration, $visits] = $this->unequalWeek();
        Config::getInstance()->FeinwerkDataExploration = ['archive_max_rows' => 5, 'archive_max_rows_subtable' => 2];
        $this->archive('day', self::BIG_DAY, '');
        $this->assertLessThan(100, self::countTables($this->stored('day', self::BIG_DAY, $exploration->recordName())), 'the newer archive is read');
        $expected = $this->expectedWeek($exploration);

        $this->archive('week', self::MONDAY);

        // both archives were there while the week was built: the full one's second chunk, the plugin's one done
        $this->assertSame(1, self::bigDayRows("name = ?", [$exploration->recordName() . '_chunk_100_199']), 'second chunk');
        $this->assertSame(1, self::bigDayRows("name = 'done.FeinwerkDataExploration' AND value = 1", [], 'numeric'), 'plugin archive');
        $this->assertWeekIs($expected, $exploration, $visits);
    }

    /** rows of Wednesday's archives in the blob (or numeric) table matching a condition */
    /**
     * A week too large to add up within PHP's memory_limit: the exploration stores only that it was refused (no table,
     * no marker, so nothing reads as complete and empty), and the week's other records, another exploration's and
     * Matomo's own, are still written: PHP running out of memory would have ended the week's archive for every plugin.
     */
    public function testAWeekTooLargeForPhpsMemoryIsRefusedForOneExplorationAlone(): void
    {
        $explorations = [$this->week(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits']), ...$this->also];
        $php = new RefusingPhpMemory(1);
        StaticContainer::getContainer()->set(PhpMemory::class, $php);

        $this->archive('week', self::MONDAY);

        $this->assertSame(0, $php->refusals, 'one budget refused');
        Rules::setBrowserTriggerArchiving(false);
        $refused = [];
        foreach ($explorations as $exploration) {
            $flag = (int) self::numericOf(1, 'week', self::MONDAY, $exploration->memoryRefusedName());
            $marker = (int) self::numericOf(1, 'week', self::MONDAY, $exploration->markerName());
            $rows = $this->stored('week', self::MONDAY, $exploration->recordName())->getRowsCount();
            if ($flag > 0) {
                $refused[] = $exploration->idSaved;
                $this->assertSame([1, 0, 0], [$flag, $marker, $rows], 'refused: the flag alone');
            } else {
                $this->assertSame(7, $marker, 'the other exploration keeps its week');
                $this->assertGreaterThan(0, $rows);
            }
        }
        $this->assertCount(1, $refused);
        $this->assertSame(7 * self::URLS * 3, (int) self::numericOf(1, 'week', self::MONDAY, 'nb_visits'), "Matomo's own record");
    }

    /**
     * The report of a refused period says why (besides the coverage note "0 of 7 days"); a month around it answers
     * from its own archive and names the refused part, without building a range of its days in the request (the range
     * would add up the same refused week).
     */
    public function testTheReportOfARefusedPeriodSaysWhy(): void
    {
        Fixture::loadAllTranslations();
        $exploration = $this->week();
        StaticContainer::getContainer()->set(PhpMemory::class, new RefusingPhpMemory(1));
        $this->archive('week', self::MONDAY);
        StaticContainer::getContainer()->set(PhpMemory::class, new RefusingPhpMemory(0));
        $this->archive('month', self::MONDAY);
        // periods over five days with more visits than longer periods allow answer from the archive
        Piwik::addAction('FeinwerkDataExploration.getLimits', static function (Limits &$limits): void {
            $limits = new Limits(maxDays: 5, longPeriodVisits: 1);
        });
        Rules::setBrowserTriggerArchiving(false);

        foreach (['week', 'month'] as $period) {
            $report = self::processed($exploration->idSaved, $period, self::MONDAY);
            $this->assertSame('archive', $report['metadata']['fwdeSource'], $period);
            $notes = array_column($report['metadata']['fwdeNotes'], 'text', 'type');
            $this->assertArrayHasKey('archive_memory', $notes, $period);
            $this->assertStringContainsString('memory_limit', $notes['archive_memory']);
        }
        $ranges = (int) Db::fetchOne('SELECT COUNT(*) FROM ' . Common::prefixTable('archive_numeric_2026_03') . ' WHERE period = 5');
        $this->assertSame(0, $ranges, 'no range built for the month');
    }

    /**
     * Days not archived yet (browser archiving, a report's history) are built before this plugin adds up the week:
     * Matomo's own visit totals read them first. The memory they took is in the start, not counted against the sum.
     */
    public function testDaysBuiltWhileTheWeekReadsThemDoNotCountAgainstItsSum(): void
    {
        $exploration = $this->unarchivedWeek();
        $name = $exploration->recordName();
        $table = Common::prefixTable('archive_blob_2026_03');
        $seen = [];
        StaticContainer::getContainer()->set(PhpMemory::class, new ScriptedPhpMemory(static function () use ($name, $table, &$seen): int {
            // each day archived so far holds 100 MB
            $days = (int) Db::fetchOne("SELECT COUNT(*) FROM $table WHERE idsite = 1 AND period = 1 AND name = ?", [$name]);
            $seen[] = $days;
            return (100 + 100 * $days) * 1048576;
        }));
        $this->archive('week', self::MONDAY);

        $this->assertSame(7, (int) Db::fetchOne('SELECT COUNT(*) FROM ' . $table . ' WHERE idsite = 1 AND period = 1 AND name = ?', [$name]), 'the days were built');
        $this->assertNotSame([], $seen, 'the week was added up within the budget');
        $this->assertSame([7], array_values(array_unique($seen)), 'every day was built before the budget started');
        $this->assertSame(0, (int) self::numericOf(1, 'week', self::MONDAY, $exploration->memoryRefusedName()));
        $this->assertSame(7, (int) self::numericOf(1, 'week', self::MONDAY, $exploration->markerName()));
    }

    /**
     * A refusal while adding up the last record (here the pivot totals, after the exploration's table) stores none of
     * them: a table without its marker would show full figures under "0 of 7 days".
     */
    public function testARefusalOnTheLastRecordStoresNoneOfTheRecords(): void
    {
        $exploration = $this->week();
        $calls = 0;
        StaticContainer::getContainer()->set(PhpMemory::class, new ScriptedPhpMemory(static function () use (&$calls): int {
            $calls++;
            return 100 * 1048576;
        }));
        $this->archive('week', self::MONDAY);
        $this->assertGreaterThan(0, $this->stored('week', self::MONDAY, $exploration->pivotTotalsName())->getRowsCount());
        $last = $calls;

        StaticContainer::get(ArchiveInvalidator::class)->markArchivesAsInvalidated([1], [Date::factory(self::MONDAY)], 'week');
        $calls = 0;
        StaticContainer::getContainer()->set(PhpMemory::class, new ScriptedPhpMemory(static function () use (&$calls, $last): int {
            return ++$calls === $last ? 990 * 1048576 : 100 * 1048576;
        }));
        $this->archive('week', self::MONDAY);

        $this->assertSame($last, $calls, 'the refusal came at the last check');
        $this->assertSame(1, (int) self::numericOf(1, 'week', self::MONDAY, $exploration->memoryRefusedName()));
        $this->assertSame(0, (int) self::numericOf(1, 'week', self::MONDAY, $exploration->markerName()));
        foreach ([$exploration->recordName(), $exploration->pivotTotalsName()] as $name) {
            $this->assertSame(0, $this->stored('week', self::MONDAY, $name)->getRowsCount(), $name);
        }
    }

    /**
     * The repair the README names: invalidating the refused period itself, which Matomo extends to the periods that
     * contain it. Invalidating only the month rebuilds it from the same refused week.
     */
    public function testInvalidatingTheRefusedWeekRebuildsItAndItsMonth(): void
    {
        $exploration = $this->week();
        StaticContainer::getContainer()->set(PhpMemory::class, new RefusingPhpMemory(1));
        $this->archive('week', self::MONDAY);
        $this->archive('month', self::MONDAY);
        $this->assertSame(1, (int) self::numericOf(1, 'month', self::MONDAY, $exploration->memoryRefusedName()));

        $invalidator = StaticContainer::get(ArchiveInvalidator::class);
        $invalidator->markArchivesAsInvalidated([1], [Date::factory(self::MONDAY)], 'month');
        $this->archive('month', self::MONDAY);
        $this->assertSame(1, (int) self::numericOf(1, 'month', self::MONDAY, $exploration->memoryRefusedName()),
            'the month alone is added up from the same refused week');

        $invalidator->markArchivesAsInvalidated([1], [Date::factory(self::MONDAY)], 'week');
        $this->archive('week', self::MONDAY);
        $this->archive('month', self::MONDAY);
        foreach (['week', 'month'] as $period) {
            $this->assertSame(0, (int) self::numericOf(1, $period, self::MONDAY, $exploration->memoryRefusedName()), $period);
            $this->assertSame(7, (int) self::numericOf(1, $period, self::MONDAY, $exploration->markerName()), $period);
        }
    }

    /**
     * A refused period whose live run is refused too keeps the live refusal ("choose a shorter period"): the archive
     * will not fill it later, so "not archived yet" would promise what never comes.
     */
    public function testALiveRefusalOfARefusedPeriodStays(): void
    {
        $exploration = $this->week();
        StaticContainer::getContainer()->set(PhpMemory::class, new RefusingPhpMemory(1));
        $this->archive('week', self::MONDAY);
        // the history reaches the week, whatever today is; the live run's cost check refuses it
        Config::getInstance()->FeinwerkDataExploration = ['archive_history_months' => 1200];
        Piwik::addAction('FeinwerkDataExploration.getLimits', static function (Limits &$limits): void {
            $limits = new Limits(maxVisits: 5);
        });
        Rules::setBrowserTriggerArchiving(false);

        try {
            self::processed($exploration->idSaved, 'week', self::MONDAY);
            $this->fail('expected a refusal');
        } catch (\Exception $e) {
            // Matomo's API passes on the message (the translation key, no translations loaded here)
            $this->assertStringContainsString('FeinwerkDataExploration_ErrorTooManyVisits', $e->getMessage());
        }
    }

    private static function processed(int $id, string $period, string $date): array
    {
        Cache::getTransientCache()->flushAll();
        return Request::processRequest('API.getProcessedReport', ['idSite' => 1, 'period' => $period, 'date' => $date,
            'apiModule' => 'FeinwerkDataExploration', 'apiAction' => 'getSavedReport', 'apiParameters' => ['idSaved' => $id],
            'format_metrics' => 0]);
    }

    private static function numericOf(int $idSite, string $period, string $date, string $name): float
    {
        Cache::getTransientCache()->flushAll();
        $value = Archive::build($idSite, $period, $date)->getNumeric($name);
        $value = is_array($value) ? ($value[$name] ?? 0) : $value;
        return is_numeric($value) ? (float) $value : 0.0;
    }

    private static function bigDayRows(string $where, array $bind, string $type = 'blob'): int
    {
        return (int) Db::fetchOne('SELECT COUNT(*) FROM ' . Common::prefixTable('archive_' . $type . '_2026_03')
            . " WHERE idsite = 1 AND date1 = '" . self::BIG_DAY . "' AND period = 1 AND $where", $bind);
    }

    /** @return array<string, array> the old way's week of the record and of its pivot totals */
    private function expectedWeek(ArchivedExploration $exploration): array
    {
        $settings = ArchiveSettings::fromConfig();
        $ops = StoredMetrics::aggregationOps($exploration->definition->metricIds) + [DayTree::LEVEL => 'max'];
        $sortBy = array_keys(array_filter($ops, static fn (string $op): bool => $op === 'sum'))[0];
        $expected = [];
        foreach ([[$exploration->recordName(), $settings->maxRows], [$exploration->pivotTotalsName(), $settings->maxRowsSubtable]] as [$name, $maxRows]) {
            $expected[$name] = self::tree(self::oldSum($name, $ops, $maxRows, $settings->maxRowsSubtable, $sortBy));
        }
        return $expected;
    }

    private function assertWeekIs(array $expected, ArchivedExploration $exploration, int $visits): void
    {
        foreach ($expected as $name => $tree) {
            $this->assertEquals($tree, self::tree($this->stored('week', self::MONDAY, $name)), $name);
        }
        $record = $this->stored('week', self::MONDAY, $exploration->recordName());
        $this->assertSame($visits, (int) array_sum($record->getColumn('nb_visits')));
        // every sub table adds up to its row (each visit has one page, one browser and one device type)
        self::assertSubtablesAddUp($record);
    }

    private static function assertSubtablesAddUp(DataTable $table): void
    {
        foreach ($table->getRows() as $row) {
            $sub = $row->getSubtable();
            if ($sub instanceof DataTable) {
                self::assertSame((int) $row->getColumn('nb_visits'), (int) array_sum($sub->getColumn('nb_visits')), (string) $row->getColumn('label'));
                self::assertSubtablesAddUp($sub);
            }
        }
    }

    /**
     * Seven days with other pages each (day d: pages d+1 to d+6) and 1 to 3 visits per page and browser; on Wednesday
     * 36 pages, so its record has 1 + 36 + 108 stored tables, more than the 100 of one chunk.
     *
     * @return array{0: ArchivedExploration, 1: int} the exploration and the number of visits
     */
    private function unequalWeek(): array
    {
        $n = 0;
        for ($d = 0; $d < 7; $d++) {
            $day = Date::factory(self::MONDAY)->addDay($d)->toString();
            $pages = $day === self::BIG_DAY ? range(1, 36) : range($d + 1, $d + 6);
            foreach ($pages as $u) {
                foreach (self::USER_AGENTS as $a => $userAgent) {
                    $count = $day === self::BIG_DAY ? 1 : 1 + ($u + $a + $d) % 3;
                    for ($c = 0; $c < $count; $c++) {
                        $time = sprintf('%s %02d:%02d:%02d', $day, 8 + $a, $u, $c);
                        $t = Fixture::getTracker(1, $time, true, true);
                        $t->setNewVisitorId();
                        $t->setIp('198.51.100.' . (++$n % 250 + 1));
                        $t->setUserAgent($userAgent);
                        $t->setForceVisitDateTime($time);
                        $t->setUrl('https://example.com/page' . $u);
                        Fixture::checkResponse($t->doTrackPageView('Page ' . $u));
                    }
                }
            }
        }
        self::forgetTrackedDays();
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Pages', ['fwdeDims' => 'pageUrl,browser',
            'fwdeMetrics' => 'nb_visits,nb_actions,bounce_rate', 'fwdePivot' => 'deviceType', 'fwdePivotLimit' => '3'], '', true);
        $exploration = (new ArchivedExplorations(new ArchiveSettings()))->find(1, $id);
        $this->assertNotNull($exploration);
        for ($d = 0; $d < 7; $d++) {
            $this->archive('day', Date::factory(self::MONDAY)->addDay($d)->toString());
        }
        return [$exploration, $n];
    }

    /**
     * seven days of visits, the exploration saved (and the $also states, in $this->also), the days archived for all
     * plugins (their records in Matomo's full archives)
     */
    private function week(array ...$also): ArchivedExploration
    {
        $exploration = $this->unarchivedWeek(...$also);
        for ($d = 0; $d < 7; $d++) {
            $this->archive('day', Date::factory(self::MONDAY)->addDay($d)->toString());
        }
        return $exploration;
    }

    /** seven days of visits and the exploration saved (and the $also states, in $this->also), no day archived yet */
    private function unarchivedWeek(array ...$also): ArchivedExploration
    {
        $n = 0;
        for ($d = 0; $d < 7; $d++) {
            $day = Date::factory(self::MONDAY)->addDay($d)->toString();
            for ($u = 1; $u <= self::URLS; $u++) {
                foreach (self::USER_AGENTS as $a => $userAgent) {
                    $time = sprintf('%s %02d:%02d:00', $day, 8 + $a, $u);
                    $t = Fixture::getTracker(1, $time, true, true);
                    $t->setNewVisitorId();
                    $t->setIp('198.51.100.' . (++$n % 250 + 1));
                    $t->setUserAgent($userAgent);
                    $t->setForceVisitDateTime($time);
                    $t->setUrl('https://example.com/page' . $u);
                    Fixture::checkResponse($t->doTrackPageView('Page ' . $u));
                }
            }
        }
        self::forgetTrackedDays();
        $id = (new SavedExplorationStore())->add(1, 'superUserLogin', 'Pages', ['fwdeDims' => 'pageUrl,browser',
            'fwdeMetrics' => 'nb_visits,nb_actions,bounce_rate', 'fwdePivot' => 'deviceType', 'fwdePivotLimit' => '3'], '', true);
        $exploration = (new ArchivedExplorations(new ArchiveSettings()))->find(1, $id);
        $this->assertNotNull($exploration);
        $this->assertNotNull($exploration->definition->pivot);
        foreach ($also as $state) {
            $other = (new ArchivedExplorations(new ArchiveSettings()))->find(1, (new SavedExplorationStore())->add(1, 'superUserLogin', 'Other', $state, '', true));
            $this->assertNotNull($other);
            $this->also[] = $other;
        }
        return $exploration;
    }

    /** the old way: every day's whole record loaded at once, added up and stored as Matomo stores a record */
    private static function oldSum(string $name, array $ops, int $maxRows, int $maxRowsSubtable, string $sortBy): DataTable
    {
        Cache::getTransientCache()->flushAll();
        $days = [];
        for ($d = 0; $d < 7; $d++) {
            $days[] = new Day(Date::factory(self::MONDAY)->addDay($d));
        }
        $sum = new DataTable();
        $sum->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        self::addAll($sum, Archive::factory(new Segment('', [1]), $days, [1])->getDataTableExpanded($name, null, null, false), $ops);
        $sum->getSerialized($maxRows, $maxRowsSubtable, $sortBy);
        return $sum;
    }

    private static function addAll(DataTable $sum, DataTableInterface $tables, array $ops): void
    {
        if ($tables instanceof DataTable\Map) {
            foreach ($tables->getDataTables() as $child) {
                self::addAll($sum, $child, $ops);
            }
            return;
        }
        self::opsEverywhere($tables, $ops);
        $sum->addDataTable($tables);
    }

    private static function opsEverywhere(DataTable $table, array $ops): void
    {
        $table->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        foreach ($table->getRows() as $row) {
            $sub = $row->getSubtable();
            if ($sub instanceof DataTable) {
                self::opsEverywhere($sub, $ops);
            }
        }
    }

    /** a record as stored: label => [columns, sub table], every level */
    private static function tree(DataTable $table): array
    {
        $tree = [];
        foreach ($table->getRows() as $row) {
            $columns = $row->getColumns();
            $label = (string) $columns['label'];
            unset($columns['label']);
            ksort($columns);
            $metadata = $row->getMetadata();
            ksort($metadata);
            $sub = $row->getSubtable();
            $tree[$label] = [$columns, $metadata, $sub instanceof DataTable ? self::tree($sub) : null];
        }
        ksort($tree);
        return $tree;
    }

    private static function countTables(DataTable $table): int
    {
        $n = 1;
        foreach ($table->getRows() as $row) {
            $sub = $row->getSubtable();
            if ($sub instanceof DataTable) {
                $n += self::countTables($sub);
            }
        }
        return $n;
    }

    /** a record as stored, every level, without archiving on read */
    private function stored(string $period, string $date, string $name): DataTable
    {
        Cache::getTransientCache()->flushAll();
        Rules::setBrowserTriggerArchiving(false);
        $table = Archive::build(1, $period, $date)->getDataTableExpanded($name, null, null, false);
        Rules::setBrowserTriggerArchiving(true);
        $this->assertInstanceOf(DataTable::class, $table);
        return $table;
    }

    /** an archive as core:archive asks for it: all plugins, or a whole archive of this plugin ($record '') */
    private function archive(string $period, string $date, ?string $record = null): void
    {
        Cache::getTransientCache()->flushAll();
        $_GET['trigger'] = 'archivephp';
        if ($record === null) {
            unset($_GET['pluginOnly']);
            CoreAdminHomeApi::getInstance()->archiveReports(1, $period, $date);
        } else {
            $_GET['pluginOnly'] = 1;
            CoreAdminHomeApi::getInstance()->archiveReports(1, $period, $date, false, 'FeinwerkDataExploration', $record === '' ? false : $record);
        }
        unset($_GET['trigger'], $_GET['pluginOnly']);
    }

    /**
     * Visits tracked for past days make Matomo remember to invalidate those days, which the next read that may archive
     * does, rebuilding every day. The days are archived right after tracking, so nothing is left to invalidate.
     */
    private static function forgetTrackedDays(): void
    {
        StaticContainer::get(ArchiveInvalidator::class)->forgetRememberedArchivedReportsToInvalidateForSite(1);
    }

    private static function setManager(Manager $manager): void
    {
        $property = new \ReflectionProperty(Manager::class, 'instance');
        $property->setAccessible(true);
        $property->setValue(null, $manager);
    }
}

/** counts the DataTables alive at once (Matomo registers every table in its Manager until it is destroyed) */
class LiveTableCounter extends Manager
{
    public int $live = 0;
    public int $peak = 0;

    public function addTable($table)
    {
        $id = parent::addTable($table);
        $this->live++;
        $this->peak = max($this->peak, $this->live);
        return $id;
    }

    public function setTableDeleted($id)
    {
        if (isset($this[$id])) {
            $this->live--;
        }
        parent::setTableDeleted($id);
    }

    public function deleteAll($deleteWhenIdTableGreaterThan = 0, $deleteUntil = null)
    {
        parent::deleteAll($deleteWhenIdTableGreaterThan, $deleteUntil);
        if ($deleteWhenIdTableGreaterThan == 0) {
            $this->live = 0;
        }
    }
}

/** PHP's memory with a limit of 1000 MB: the first $refusals budgets see it nearly full right after they start */
/** PHP's memory as a script reports it, under a memory_limit of 1000M */
class ScriptedPhpMemory extends PhpMemory
{
    public function __construct(private \Closure $usage)
    {
    }

    public function limit(): string
    {
        return '1000M';
    }

    public function usage(): int
    {
        return ($this->usage)();
    }

    public function freeCaches(): void
    {
    }
}

class RefusingPhpMemory extends PhpMemory
{
    private bool $refusing = false;

    private int $calls = 0;

    public function __construct(public int $refusals)
    {
    }

    public function limit(): string
    {
        return '1000M';
    }

    public function usage(): int
    {
        return $this->refusing && $this->calls++ > 0 ? 990 * 1048576 : 100 * 1048576;
    }

    public function freeCaches(): void
    {
        $this->calls = 0;
        $this->refusing = $this->refusals > 0;
        if ($this->refusing) {
            $this->refusals--;
        }
    }
}
