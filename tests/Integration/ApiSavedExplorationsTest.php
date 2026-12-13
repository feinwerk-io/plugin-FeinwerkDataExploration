<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\API\Request;
use Piwik\NoAccessException;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\SitesManager\API as SitesManagerApi;
use Piwik\Plugins\UsersManager\API as UsersManagerApi;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Saved explorations through the API: who sees, changes and deletes what.
 *
 * @group FeinwerkDataExploration
 */
class ApiSavedExplorationsTest extends IntegrationTestCase
{
    use FunnelsSwitch;

    private const STATE = '{"fwdeDims":"browser","fwdeMetrics":"nb_visits,bounce_rate"}';

    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        FakeAccess::$superUser = true;
        Fixture::createWebsite('2026-01-01 00:00:00');
        Fixture::createWebsite('2026-01-01 00:00:00');
    }

    public function tearDown(): void
    {
        self::funnels(false);
        parent::tearDown();
    }

    public function testOwnAndSharedAreListedWithTheirRights(): void
    {
        $this->as('anna', [1], [1]);
        $private = $this->api()->addSavedExploration(1, '  Mine  ', self::STATE)['id'];
        $this->api()->addSavedExploration(1, 'Team view', self::STATE, 'browserCode==FF', 1);
        $this->as('bert', [1], [1]);
        $this->api()->addSavedExploration(1, 'Bert alone', self::STATE);
        $bertShared = $this->api()->addSavedExploration(1, 'Bert for all', self::STATE, '', 1)['id'];

        $this->as('anna', [1]);
        $list = $this->api()->getSavedExplorations(1);

        $this->assertSame(['Bert for all', 'Mine', 'Team view'], array_column($list, 'name'));
        $byName = array_column($list, null, 'name');
        $this->assertSame($private, $byName['Mine']['id']);
        $this->assertFalse($byName['Mine']['shared']);
        $this->assertTrue($byName['Mine']['canEdit']);
        $this->assertSame(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits,bounce_rate'], $byName['Mine']['state']);
        $this->assertSame('browserCode==FF', $byName['Team view']['segment']);
        $this->assertSame($bertShared, $byName['Bert for all']['id']);
        $this->assertSame('bert', $byName['Bert for all']['owner']);
        $this->assertFalse($byName['Bert for all']['canEdit']);
    }

    /** archived saved explorations: whether a report covers any period */
    public function testArchivedField(): void
    {
        $this->as('anna', [1], [1]);
        $this->api()->addSavedExploration(1, 'Table', self::STATE);
        $this->api()->addSavedExploration(1, 'Card', json_encode(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits', 'fwdeKind' => 'kpi']));
        $byName = array_column($this->api()->getSavedExplorations(1), null, 'name');
        $this->assertTrue($byName['Table']['archived']);
        $this->assertFalse($byName['Card']['archived'], 'KPI cards stay live');

        \Piwik\Config::getInstance()->FeinwerkDataExploration = ['archive_reports' => 0];
        try {
            $this->assertFalse(array_column($this->api()->getSavedExplorations(1), null, 'name')['Table']['archived']);
        } finally {
            \Piwik\Config::getInstance()->FeinwerkDataExploration = [];
        }
    }

    /**
     * the history of each table for the manage list: archived (being prepared until the hourly run has queued and
     * Matomo has built it, from its first day once queued), not
     * archived over the limit per website, live only for what cannot be archived, or archiving off; none for KPI cards
     */
    public function testHistoryField(): void
    {
        $this->as('anna', [1], [1]);
        $this->api()->addSavedExploration(1, 'Table', self::STATE);
        $this->api()->addSavedExploration(1, 'Card', json_encode(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits', 'fwdeKind' => 'kpi']));
        $this->api()->addSavedExploration(1, 'Unique', json_encode(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_uniq_visitors']));
        $history = fn (): array => array_column(array_column($this->api()->getSavedExplorations(1), null, 'name'), 'history', 'name');

        $byName = $history();
        $this->assertSame(['state' => 'building', 'from' => null, 'limit' => null], $byName['Table'], 'the hourly run has not queued it yet');
        $this->assertNull($byName['Card']);
        $this->assertSame(['state' => 'live', 'from' => null, 'limit' => 31], $byName['Unique'], 'unique visitors alone are not archived');

        // the hourly run queues its history: being prepared, from the first day it queued
        FakeAccess::$superUser = true;
        (new \Piwik\Plugins\FeinwerkDataExploration\Tasks())->archiveHistory();
        $this->as('anna', [1], [1]);
        $table = $history()['Table'];
        $this->assertSame('building', $table['state']);
        $this->assertSame(1, preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $table['from']), 'a day: ' . $table['from']);

        \Piwik\Config::getInstance()->FeinwerkDataExploration = ['archive_max_explorations_per_site' => 1];
        try {
            $this->api()->addSavedExploration(1, 'Newer', self::STATE);
            $byName = $history();
            $this->assertSame(['state' => 'cap', 'from' => null, 'limit' => 1], $byName['Table'], 'the newest one is archived');
            $this->assertSame('building', $byName['Newer']['state'], 'archived, its history to come');
            \Piwik\Config::getInstance()->FeinwerkDataExploration = ['archive_reports' => 0];
            $this->assertSame(['state' => 'off', 'from' => null, 'limit' => 31], $history()['Table']);
        } finally {
            \Piwik\Config::getInstance()->FeinwerkDataExploration = [];
        }
    }

    public function testOthersCannotChangeOrDeleteButSuperUsersCan(): void
    {
        $this->as('bert', [1], [1]);
        $id = $this->api()->addSavedExploration(1, 'Bert for all', self::STATE, '', 1)['id'];

        $this->as('anna', [1]);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotYours', fn () => $this->api()->updateSavedExploration(1, $id, 'Taken', self::STATE), 403);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotYours', fn () => $this->api()->deleteSavedExploration(1, $id), 403);

        FakeAccess::$superUser = true;
        FakeAccess::$identity = 'admin';
        $this->api()->updateSavedExploration(1, $id, 'Renamed by admin', self::STATE, '', 1);
        $this->assertSame('Renamed by admin', (new SavedExplorationStore())->get($id)['name']);
        $this->api()->deleteSavedExploration(1, $id);
        $this->assertNull((new SavedExplorationStore())->get($id));
    }

    /**
     * Site admins clean up the website's shared explorations: they may delete them, never change
     * them, and never reach a private one or one of another website.
     */
    public function testSiteAdminsDeleteSharedExplorationsOnly(): void
    {
        $this->as('bert', [1], [1]);
        $shared = $this->api()->addSavedExploration(1, 'Bert for all', self::STATE, '', 1)['id'];
        $private = $this->api()->addSavedExploration(1, 'Bert alone', self::STATE)['id'];
        $other = $this->api()->addSavedExploration(1, 'Bert again', self::STATE, '', 1)['id'];

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $listed = array_column($this->api()->getSavedExplorations(1), null, 'name');
        $this->assertSame(['Bert again', 'Bert for all'], array_keys($listed));
        $this->assertTrue($listed['Bert for all']['canDelete']);
        $this->assertFalse($listed['Bert for all']['canEdit']);
        $this->assertSame('table', $listed['Bert for all']['kind']);
        // PHPUnit 8.5 (Matomo 5 runner) lacks assertMatchesRegularExpression
        $this->assertSame(1, preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $listed['Bert for all']['updated']));

        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotYours', fn () => $this->api()->updateSavedExploration(1, $shared, 'Taken', self::STATE, '', 1), 403);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotFound', fn () => $this->api()->deleteSavedExploration(1, $private), 404);
        $this->api()->deleteSavedExploration(1, $shared);
        $this->assertNull((new SavedExplorationStore())->get($shared));
        $this->assertNotNull((new SavedExplorationStore())->get($private));

        // an admin of website 2 only: neither through website 2 nor through website 1
        FakeAccess::clearAccess(false, [2], [1, 2], 'dora');
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotFound', fn () => $this->api()->deleteSavedExploration(2, $other), 404);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotYours', fn () => $this->api()->deleteSavedExploration(1, $other), 403);
        $this->assertFalse(array_column($this->api()->getSavedExplorations(1), null, 'name')['Bert again']['canDelete']);
        $this->assertNotNull((new SavedExplorationStore())->get($other));
    }

    /** saved reports: the list carries the menu place and who may change it */
    public function testListCarriesMenuAndCanPlace(): void
    {
        $this->as('anna', [1], [1]);
        $this->api()->addSavedExploration(1, 'Placed', '{"fwdeDims":"browser","fwdeMetrics":"nb_visits","fwdeMenu":"Goals_Goals"}');
        $this->api()->addSavedExploration(1, 'Older', self::STATE);

        $listed = array_column($this->api()->getSavedExplorations(1), null, 'name');
        $this->assertSame('Goals_Goals', $listed['Placed']['menu']);
        $this->assertNull($listed['Older']['menu']);
        $this->assertTrue($listed['Placed']['canPlace']);
    }

    /** a description per saved exploration: listed on its own for API clients, kept when an admin moves it */
    public function testDescriptionIsListedAndKeptWhenTheMenuPlaceChanges(): void
    {
        $this->as('bert', [1], [1]);
        $state = json_encode(['fwdeDims' => 'browser', 'fwdeMetrics' => 'nb_visits', 'fwdeDescription' => "Spring campaign\n<b>pages</b>"]);
        $shared = $this->api()->addSavedExploration(1, 'Described', $state, '', 1)['id'];
        $this->api()->addSavedExploration(1, 'Plain', self::STATE);

        $listed = array_column($this->api()->getSavedExplorations(1), null, 'name');
        $this->assertSame("Spring campaign\n<b>pages</b>", $listed['Described']['description']);
        $this->assertSame('', $listed['Plain']['description']);

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->api()->setSavedExplorationMenu(1, $shared, 'General_Visitors');
        $this->assertSame("Spring campaign\n<b>pages</b>", (new SavedExplorationStore())->get($shared)['state']['fwdeDescription']);
    }

    /** site admins may change a shared exploration's place, never its content */
    /** archiving for every pre-processed segment multiplies the work of each run: an admin's choice */
    public function testOnlyAdminsChooseTheSegments(): void
    {
        $chosen = '{"fwdeDims":"browser","fwdeMetrics":"nb_visits","fwdeArchiveSegments":"1"}';
        $plain = '{"fwdeDims":"browser","fwdeMetrics":"nb_visits"}';
        $this->as('anna', [1], [1]);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedArchiveSegments', fn () => $this->api()->addSavedExploration(1, 'Mine', $chosen), 403);
        $own = $this->api()->addSavedExploration(1, 'Mine', $plain)['id'];
        // a change keeps what is stored, also when the page still knows an older choice
        $this->api()->updateSavedExploration(1, $own, 'Mine', $chosen);
        $this->assertArrayNotHasKey('fwdeArchiveSegments', (new SavedExplorationStore())->get($own)['state']);

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $id = $this->api()->addSavedExploration(1, 'Carla', $chosen)['id'];
        $byName = array_column($this->api()->getSavedExplorations(1), null, 'name');
        $this->assertTrue($byName['Carla']['archiveSegments']);

        // no admin any more: the choice stays as it was, whatever the state says about it
        $this->as('carla', [1], [1]);
        $this->api()->updateSavedExploration(1, $id, 'Renamed', $plain);
        $this->assertSame('1', (new SavedExplorationStore())->get($id)['state']['fwdeArchiveSegments'] ?? null);
        $this->api()->updateSavedExploration(1, $id, 'Renamed', $chosen);

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->api()->updateSavedExploration(1, $id, 'Renamed', $plain);
        $this->assertFalse($this->api()->getSavedExplorations(1)[0]['archiveSegments']);
    }

    public function testTheSegmentChoiceHasOneValue(): void
    {
        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->assertRefused('FeinwerkDataExploration_ErrorKpiSetting',
            fn () => $this->api()->addSavedExploration(1, 'X', '{"fwdeDims":"browser","fwdeMetrics":"nb_visits","fwdeArchiveSegments":"yes"}'));
    }

    public function testAdminPlacesASharedExploration(): void
    {
        $this->as('bert', [1], [1]);
        $shared = $this->api()->addSavedExploration(1, 'Bert for all', self::STATE, '', 1)['id'];

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->assertTrue(array_column($this->api()->getSavedExplorations(1), null, 'name')['Bert for all']['canPlace']);
        $this->api()->setSavedExplorationMenu(1, $shared, 'General_Visitors');
        $stored = (new SavedExplorationStore())->get($shared);
        $this->assertSame('General_Visitors', $stored['state']['fwdeMenu']);
        $this->assertSame(['Bert for all', 'bert', true], [$stored['name'], $stored['login'], (bool) $stored['shared']]);

        $this->api()->setSavedExplorationMenu(1, $shared, '');
        $this->assertArrayNotHasKey('fwdeMenu', (new SavedExplorationStore())->get($shared)['state']);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedMenu', fn () => $this->api()->setSavedExplorationMenu(1, $shared, 'Nowhere'));
    }

    /** a KPI card never has a menu entry, so nobody may place it */
    public function testCardsHaveNoMenuPlace(): void
    {
        $this->as('bert', [1], [1]);
        $card = $this->api()->addSavedExploration(1, 'Bert card', '{"fwdeKind":"kpi","fwdeDims":"browser","fwdeMetrics":"nb_visits"}', '', 1)['id'];

        $this->assertFalse(array_column($this->api()->getSavedExplorations(1), null, 'name')['Bert card']['canPlace']);
        $this->assertRefused('FeinwerkDataExploration_ErrorNotPlaceable', fn () => $this->api()->setSavedExplorationMenu(1, $card, 'Goals_Goals'));
        $this->assertArrayNotHasKey('fwdeMenu', (new SavedExplorationStore())->get($card)['state']);
    }

    /** a card stored with a menu key still lists no menu place */
    public function testACardListsNoMenuPlace(): void
    {
        $this->as('bert', [1], [1]);
        $this->api()->addSavedExploration(1, 'Bert card', '{"fwdeKind":"kpi","fwdeDims":"browser","fwdeMetrics":"nb_visits","fwdeMenu":"Goals_Goals"}', '', 1);
        $this->assertNull(array_column($this->api()->getSavedExplorations(1), null, 'name')['Bert card']['menu']);
    }

    public function testAdminCannotPlaceAPrivateOne(): void
    {
        $this->as('bert', [1], [1]);
        $private = $this->api()->addSavedExploration(1, 'Bert alone', self::STATE)['id'];

        FakeAccess::clearAccess(false, [1], [1], 'carla');
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotFound', fn () => $this->api()->setSavedExplorationMenu(1, $private, 'Goals_Goals'), 404);
    }

    public function testViewUserCannotPlaceAnothersExploration(): void
    {
        $this->as('bert', [1], [1]);
        $shared = $this->api()->addSavedExploration(1, 'Bert for all', self::STATE, '', 1)['id'];

        $this->as('anna', [1]);
        $this->assertFalse(array_column($this->api()->getSavedExplorations(1), null, 'name')['Bert for all']['canPlace']);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotYours', fn () => $this->api()->setSavedExplorationMenu(1, $shared, 'Goals_Goals'), 403);
    }

    public function testAnotherSitesExplorationIsNotFound(): void
    {
        $this->as('anna', [1, 2], [2]);
        $id = $this->api()->addSavedExploration(2, 'Site two', self::STATE, '', 1)['id'];

        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotFound', fn () => $this->api()->updateSavedExploration(1, $id, 'X', self::STATE), 404);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedNotFound', fn () => $this->api()->deleteSavedExploration(1, $id), 404);
        $this->assertSame([], $this->api()->getSavedExplorations(1));
    }

    /** Sharing needs at least write access to the website; view users save privately. */
    public function testOnlyUsersWithWriteAccessCanShare(): void
    {
        $this->as('viewer', [1]);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedShareNeedsWrite', fn () => $this->api()->addSavedExploration(1, 'Shared', self::STATE, '', 1), 403);
        $id = $this->api()->addSavedExploration(1, 'Private', self::STATE)['id'];
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedShareNeedsWrite', fn () => $this->api()->updateSavedExploration(1, $id, 'Private', self::STATE, '', 1), 403);
        $this->api()->updateSavedExploration(1, $id, 'Still private', self::STATE);

        $this->as('writer', [1], [1]);
        $shared = $this->api()->addSavedExploration(1, 'Shared by a writer', self::STATE, '', 1)['id'];
        $this->assertTrue((new SavedExplorationStore())->get($shared)['shared']);
    }

    public function testAnonymousAndUsersWithoutAccessAreRefused(): void
    {
        $this->as('anonymous', [1]);
        $this->expectException(NoAccessException::class);
        $this->api()->getSavedExplorations(1);
    }

    public function testNameStateSegmentAndLimitAreChecked(): void
    {
        $this->as('anna', [1]);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedName', fn () => $this->api()->addSavedExploration(1, '   ', self::STATE));
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedName', fn () => $this->api()->addSavedExploration(1, str_repeat('n', 101), self::STATE));
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedState', fn () => $this->api()->addSavedExploration(1, 'Bad', '{"fwdeDims":["browser"]}'));
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedState', fn () => $this->api()->addSavedExploration(1, 'Bad', '{"other":"x"}'));
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedState', fn () => $this->api()->addSavedExploration(1, 'Bad', 'not json'));

        try {
            $this->api()->addSavedExploration(1, 'Bad segment', self::STATE, 'nosuchsegment==1');
            $this->fail('an invalid segment was saved');
        } catch (\Exception $e) {
            $this->assertStringNotContainsString('FeinwerkDataExploration_ErrorSaved', $e->getMessage());
        }

        $store = new SavedExplorationStore();
        for ($i = 0; $i < 100; $i++) {
            $store->add(1, 'anna', 'N' . $i, [], '', false);
        }
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedLimit', fn () => $this->api()->addSavedExploration(1, 'One too many', self::STATE));
    }

    /** Matomo escapes HTML in every request parameter; the saved name, state and segment are kept as typed. */
    public function testSavingThroughAnApiRequestKeepsQuotesAndMarkup(): void
    {
        $this->as('anna', [1]);
        $name = 'A <b>"quoted"</b> & \'name\'';
        $result = Request::processRequest('FeinwerkDataExploration.addSavedExploration', [
            'idSite' => 1,
            'name' => $name,
            'state' => '{"fwdeDims":"browser","fwdeFilters":"label~contains~a%26b"}',
            'segmentDefinition' => 'browserCode==FF;pageUrl=@a%26b',
        ]);

        $saved = (new SavedExplorationStore())->get((int) $result['id']);
        $this->assertSame($name, $saved['name']);
        $this->assertSame(['fwdeDims' => 'browser', 'fwdeFilters' => 'label~contains~a%26b'], $saved['state']);
        $this->assertSame('browserCode==FF;pageUrl=@a%26b', $saved['segment']);

        Request::processRequest('FeinwerkDataExploration.updateSavedExploration', [
            'idSite' => 1,
            'idSaved' => $result['id'],
            'name' => '<i>Renamed</i>',
            'state' => '{"fwdeDims":"country"}',
        ]);
        $saved = (new SavedExplorationStore())->get((int) $result['id']);
        $this->assertSame('<i>Renamed</i>', $saved['name']);
        $this->assertSame(['fwdeDims' => 'country'], $saved['state']);
    }

    /** Matomo 6 no longer trims request parameters: the saved segment is stored without surrounding spaces. */
    public function testTheSavedSegmentIsTrimmed(): void
    {
        $this->as('anna', [1]);
        $result = Request::processRequest('FeinwerkDataExploration.addSavedExploration', [
            'idSite' => 1, 'name' => 'Firefox', 'state' => self::STATE, 'segmentDefinition' => ' browserCode==FF ',
        ]);
        $this->assertSame('browserCode==FF', (new SavedExplorationStore())->get((int) $result['id'])['segment']);

        Request::processRequest('FeinwerkDataExploration.updateSavedExploration', [
            'idSite' => 1, 'idSaved' => $result['id'], 'name' => 'Chrome', 'state' => self::STATE,
            'segmentDefinition' => "browserCode==CH\n",
        ]);
        $this->assertSame('browserCode==CH', (new SavedExplorationStore())->get((int) $result['id'])['segment']);
    }

    public function testDeletingAUserOrASiteRemovesTheirExplorations(): void
    {
        $store = new SavedExplorationStore();
        $store->add(1, 'carla', 'Of a deleted user', [], '', true);
        $store->add(2, 'dora', 'Of a deleted site', [], '', true);
        // Matomo deletes a user only while a super user is left
        Fixture::createSuperUser(false);
        UsersManagerApi::getInstance()->addUser('carla', 'secret-password-1', 'carla@example.org');

        UsersManagerApi::getInstance()->deleteUser('carla');
        SitesManagerApi::getInstance()->deleteSite(2);

        $this->assertSame([], $store->listVisible(1, 'admin'));
        $this->assertSame([], $store->listVisible(2, 'dora'));
    }

    /** Matomo hands the deleted login over as the caller spelled it: the user's explorations go anyway. */
    public function testDeletingAUserSpelledDifferentlyRemovesTheirExplorations(): void
    {
        $store = new SavedExplorationStore();
        $store->add(1, 'Carla', 'Of a deleted user', [], '', true);
        Fixture::createSuperUser(false);
        UsersManagerApi::getInstance()->addUser('Carla', 'secret-password-1', 'carla@example.org');

        try {
            UsersManagerApi::getInstance()->deleteUser('carla');
        } catch (\Exception $e) {
            $this->markTestSkipped('this database compares logins exactly, so "carla" is not "Carla": ' . $e->getMessage());
        }

        $this->assertSame([], $store->listVisible(1, 'admin'));
    }

    public function testFunnelIsSavedAndListedWithItsKind(): void
    {
        self::funnels(true);
        $this->as('anna', [1]);
        $state = '{"fwdeKind":"funnel","fwdeSteps":"pageUrl~contains~%2Fshop;anyGoal~~"}';
        $id = $this->api()->addSavedExploration(1, 'Shop funnel', $state, 'browserCode==FF')['id'];

        $listed = array_column($this->api()->getSavedExplorations(1), null, 'id')[$id];

        $this->assertSame(['fwdeKind' => 'funnel', 'fwdeSteps' => 'pageUrl~contains~%2Fshop;anyGoal~~'], $listed['state']);
        $this->assertSame('browserCode==FF', $listed['segment']);
        $this->assertRefused('FeinwerkDataExploration_ErrorSavedState', fn () => $this->api()->addSavedExploration(1, 'Odd', '{"fwdeKind":"chart"}'));
    }

    /** While funnels are off (the default) saved funnels stay stored but out of sight, and none is saved */
    public function testSavedFunnelsAreHiddenAndKeptWhileFunnelsAreOff(): void
    {
        $this->as('anna', [1]);
        $funnel = '{"fwdeKind":"funnel","fwdeSteps":"pageUrl~contains~%2Fshop;anyGoal~~"}';
        self::funnels(true);
        $idFunnel = $this->api()->addSavedExploration(1, 'Shop funnel', $funnel)['id'];
        self::funnels(false);
        $idTable = $this->api()->addSavedExploration(1, 'Browsers', self::STATE)['id'];

        $this->assertSame([$idTable], array_column($this->api()->getSavedExplorations(1), 'id'));
        $this->assertRefused('FeinwerkDataExploration_ErrorFunnelOff', fn () => $this->api()->addSavedExploration(1, 'Other funnel', $funnel));
        $this->assertRefused('FeinwerkDataExploration_ErrorFunnelOff', fn () => $this->api()->updateSavedExploration(1, $idTable, 'Browsers', $funnel));
        $this->assertRefused('FeinwerkDataExploration_ErrorFunnelOff', fn () => $this->api()->copySavedExploration(1, $idFunnel, [2]));

        self::funnels(true);
        $this->assertEqualsCanonicalizing([$idFunnel, $idTable], array_column($this->api()->getSavedExplorations(1), 'id'));
    }

    private function as(string $login, array $viewSites, array $writeSites = []): void
    {
        FakeAccess::clearAccess(false, [], $viewSites, $login, $writeSites);
    }

    private function api(): API
    {
        return API::getInstance();
    }

    /** @param int $httpCode the status Matomo answers with (the exception is an HttpCodeException) */
    private function assertRefused(string $key, callable $call, int $httpCode = 400): void
    {
        try {
            $call();
            $this->fail('expected ' . $key);
        } catch (ExplorationException $e) {
            $this->assertSame($key, $e->getTranslationKey());
            $this->assertSame($httpCode, $e->getCode(), $key);
        }
    }
}
