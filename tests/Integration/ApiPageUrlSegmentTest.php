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
use Piwik\DataTable;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\PrivacyManager\IPAnonymizer;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * A Page URL row counts the visits with a pageview or an event on the page. Matomo keeps an event's URL as its own
 * action, which the segment pageUrl does not match, so the row's segment (its "show visits") names both.
 *
 * @group FeinwerkDataExploration
 * @group Plugins
 */
class ApiPageUrlSegmentTest extends IntegrationTestCase
{
    private const DAY = '2026-03-27';

    private int $idSite;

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
        $this->idSite = (int) Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');

        // a pageview of the guide
        Fixture::checkResponse($this->visitor('10:00:00', '198.51.100.1')->doTrackPageView('Guide'));
        // only an event on the guide, as after a pause on an open page (Matomo starts a new visit)
        $t = $this->visitor('11:00:00', '198.51.100.2');
        Fixture::checkResponse($t->doTrackEvent('Video', 'play', 'Intro'));
        // another page
        $other = $this->visitor('12:00:00', '198.51.100.3');
        $other->setUrl('https://example.com/other');
        Fixture::checkResponse($other->doTrackPageView('Other'));
    }

    public function tearDown(): void
    {
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function testTheRowsSegmentSelectsTheVisitsTheRowCounts(): void
    {
        $row = $this->guideRow();

        $this->assertSame(2, (int) $row->getColumn('nb_visits'), 'visits with a pageview or an event on the page');
        $this->assertSame(1, (int) $row->getColumn('nb_uniq_pageviews'), 'only one visit viewed the page');
        $segment = (string) $row->getMetadata('segment');
        $this->assertSame(2, $this->matomoVisits($segment), $segment);
    }

    public function testTheRowsSegmentKeepsItsMeaningNextToAnotherCondition(): void
    {
        $segment = (string) $this->guideRow()->getMetadata('segment');

        // Matomo's OR binds closer than AND: (page or event on the guide) and the second visitor's address
        $this->assertSame(1, $this->matomoVisits($segment . ';visitIp==198.51.100.2'));
        $this->assertSame(0, $this->matomoVisits($segment . ';visitIp==198.51.100.3'));
    }

    private function guideRow(): DataTable\Row
    {
        Cache::getTransientCache()->flushAll();
        $table = API::getInstance()->getExploration(
            $this->idSite,
            'day',
            self::DAY,
            '{"dimensions": ["pageUrl"], "metrics": ["nb_visits", "nb_uniq_pageviews"]}'
        );
        foreach ($table->getRows() as $row) {
            if (str_ends_with((string) $row->getColumn('label'), '/guide')) {
                return $row;
            }
        }
        $this->fail('no row for the guide');
    }

    private function visitor(string $time, string $ip): \MatomoTracker
    {
        $t = Fixture::getTracker($this->idSite, self::DAY . ' ' . $time, true, true);
        $t->setNewVisitorId();
        $t->setIp($ip);
        $t->setUrl('https://example.com/guide');
        return $t;
    }

    private function matomoVisits(string $segment): int
    {
        $table = Request::processRequest('VisitsSummary.get', ['idSite' => $this->idSite, 'period' => 'day',
            'date' => self::DAY, 'segment' => $segment, 'format_metrics' => 0], []);
        return (int) $table->getFirstRow()->getColumn('nb_visits');
    }
}
