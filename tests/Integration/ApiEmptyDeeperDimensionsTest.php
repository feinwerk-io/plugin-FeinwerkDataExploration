<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Integration;

use Piwik\Cache;
use Piwik\Plugins\CustomDimensions\API as CustomDimensionsApi;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A second or third dimension about actions may be empty (Peter, 2026-12-01: "Es werden keine Page urls dargestellt,
 * die keinen referrer haben", Page URL x an action custom dimension x Page title; also events without a name under
 * their event action): the action shows with "<Dimension> not defined" instead of dropping out. The first dimension
 * keeps only actions with a value of it, as a table of that dimension alone.
 *
 * @group FeinwerkDataExploration
 */
class ApiEmptyDeeperDimensionsTest extends IntegrationTestCase
{
    private const DAY = '2026-03-10';

    private int $referrer;
    private int $customerType;
    private int $ip = 0;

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
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $api = CustomDimensionsApi::getInstance();
        $this->referrer = (int) $api->configureNewCustomDimension(1, 'Referrer', 'action', true);
        $this->customerType = (int) $api->configureNewCustomDimension(1, 'Customer type', 'visit', true);

        // 404 pages, with and without the action dimension "Referrer"
        $this->visit('pro', [['https://example.com/missing', '404', 'google.com']]);
        $this->visit('pro', [['https://example.com/missing', '404', null]]);
        $this->visit('new', [['https://example.com/other', '404', null]]);
        $this->visit('new', [['https://example.com/', 'Home', 'x.example']]);
        // events: one with a name, one without, a visit without any event
        $this->visit('pro', [['https://example.com/', 'Home', null]], [['Video', 'Play', 'Intro'], ['Video', 'Pause', null]]);
    }

    public function testActionsWithoutTheSecondDimensionShowAsNotDefined(): void
    {
        $rows = $this->rows(['pageUrl', 'customDimension' . $this->referrer, 'pageTitle'], 'nb_pageviews', 'tertiary_label~equals~404');
        $this->assertSame([
            'example.com/missing | Referrer not defined | 404' => 1,
            'example.com/missing | google.com | 404' => 1,
            'example.com/other | Referrer not defined | 404' => 1,
        ], $rows);
    }

    public function testEventsWithoutANameShowUnderTheirAction(): void
    {
        $this->assertSame([
            'Pause | Event Name not defined' => 1,
            'Play | Intro' => 1,
        ], $this->rows(['eventAction', 'eventName'], 'nb_events'));
    }

    public function testPagesWithoutEventsShowUnderTheirUrl(): void
    {
        $this->assertSame([
            'example.com/ | Event Category not defined' => 0,
            'example.com/ | Video' => 2,
            'example.com/missing | Event Category not defined' => 0,
            'example.com/other | Event Category not defined' => 0,
        ], $this->rows(['pageUrl', 'eventCategory'], 'nb_events'));
    }

    public function testUnderAVisitDimensionOnlyActionsWithAValueOfAnActionDimensionCount(): void
    {
        // the pageviews are no "Event Category not defined" rows: no action dimension of them has a value
        $this->assertSame(['pro | Video' => 1], $this->rows(['customDimension' . $this->customerType, 'eventCategory'], 'nb_visits'));
        // actions with a value of either action dimension; the pageviews without a referrer stay out
        $this->assertSame([
            'new | Event Category not defined | x.example' => 1,
            'pro | Event Category not defined | google.com' => 1,
            'pro | Video | Referrer not defined' => 1,
        ], $this->rows(['customDimension' . $this->customerType, 'eventCategory', 'customDimension' . $this->referrer], 'nb_visits'));
    }

    public function testTheFirstDimensionStillListsOnlyItsOwnActions(): void
    {
        $this->assertSame(['Video' => 1], $this->rows(['eventCategory'], 'nb_visits'));
        $this->assertSame(['Pause' => 1, 'Play' => 1], $this->rows(['eventAction'], 'nb_events'));
    }

    public function testFilterToANotDefinedRowSelectsTheEmptyValues(): void
    {
        $rows = $this->rows(['pageUrl', 'customDimension' . $this->referrer], 'nb_pageviews', 'secondary_label~empty~');
        $this->assertSame([
            'example.com/ | Referrer not defined' => 1,
            'example.com/missing | Referrer not defined' => 1,
            'example.com/other | Referrer not defined' => 1,
        ], $rows);
    }

    /**
     * A pivot about actions under a first dimension of the visit (release review 2026-12-01): the pivot's values and
     * the total row count the same actions as the rows (here events only), so every column adds up from its rows.
     */
    public function testAnActionPivotCountsTheActionsOfTheRows(): void
    {
        Cache::getTransientCache()->flushAll();
        $definition = [
            'dimensions' => ['customDimension' . $this->customerType, 'eventCategory'], 'metrics' => ['nb_pageviews', 'nb_events'],
            'pivot' => ['dimension' => 'pageUrl', 'limit' => 3], 'limit' => 1000,
        ];
        $table = API::getInstance()->getExploration(1, 'day', self::DAY, (string) json_encode($definition));
        $total = null;
        $sums = [];
        foreach ($table->getRows() as $row) {
            if ($row->getMetadata('fwde_total')) {
                $total = $row;
                continue;
            }
            foreach ($row->getColumns() as $column => $value) {
                if (preg_match('/^nb_(pageviews|events)(__p\d+|__p_others)?$/', (string) $column)) {
                    $sums[$column] = ($sums[$column] ?? 0) + (int) $value;
                }
            }
        }
        $this->assertNotNull($total);
        foreach ($sums as $column => $sum) {
            $this->assertSame($sum, (int) $total->getColumn($column), $column);
        }
        $this->assertSame(0, (int) $total->getColumn('nb_pageviews'), 'the rows are events');
        $this->assertSame(2, (int) $total->getColumn('nb_events'));
    }

    /**
     * @param array<int, array{0: string, 1: string, 2: ?string}> $pages URL, title, value of "Referrer"
     * @param array<int, array{0: string, 1: string, 2: ?string}> $events category, action, name
     */
    private function visit(string $customerType, array $pages, array $events = []): void
    {
        $this->ip++;
        $t = Fixture::getTracker(1, self::DAY . ' 1' . $this->ip . ':00:00', true, true);
        $t->setNewVisitorId();
        $t->setIp('198.51.100.' . $this->ip);
        $minute = 0;
        foreach ($pages as [$url, $title, $referrer]) {
            $t->setForceVisitDateTime(self::DAY . ' 1' . $this->ip . ':0' . $minute++ . ':00');
            $t->setUrl($url);
            // a value never sent stays NULL in the log, as with a tracker that leaves the dimension out
            $t->clearCustomDimensions();
            $t->setCustomDimension($this->customerType, $customerType);
            if ($referrer !== null) {
                $t->setCustomDimension($this->referrer, $referrer);
            }
            Fixture::checkResponse($t->doTrackPageView($title));
        }
        foreach ($events as [$category, $action, $name]) {
            $t->setForceVisitDateTime(self::DAY . ' 1' . $this->ip . ':0' . $minute++ . ':00');
            $t->clearCustomDimensions();
            $t->setCustomDimension($this->customerType, $customerType);
            Fixture::checkResponse($t->doTrackEvent($category, $action, $name ?? false));
        }
    }

    /** @return array<string, int> "label | secondary | tertiary" => the metric, without the total row, sorted */
    private function rows(array $dimensions, string $metric, string $filter = ''): array
    {
        Cache::getTransientCache()->flushAll();
        $definition = ['dimensions' => $dimensions, 'metrics' => [$metric], 'limit' => 1000];
        if ($filter !== '') {
            [$target, $operator, $value] = explode('~', $filter);
            $definition['filters'] = [['target' => $target, 'operator' => $operator, 'value' => $value]];
        }
        $table = API::getInstance()->getExploration(1, 'day', self::DAY, (string) json_encode($definition));
        $rows = [];
        foreach ($table->getRows() as $row) {
            if ($row->getMetadata('fwde_total')) {
                continue;
            }
            $labels = array_filter([$row->getColumn('label'), $row->getColumn('secondary_label'), $row->getColumn('tertiary_label')], static fn ($l) => $l !== false && $l !== null);
            $rows[implode(' | ', $labels)] = (int) $row->getColumn($metric);
        }
        ksort($rows);
        return $rows;
    }
}
