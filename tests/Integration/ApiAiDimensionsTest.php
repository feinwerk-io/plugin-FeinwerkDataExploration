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
 * The AI dimensions (Peter, 2026-11-30: "die KI Dimensionen fehlen"): the AI assistant a visit came from (Matomo's
 * referrer channel "AI Assistant") and the AI agent that made the visit (Matomo's AIAgents plugin). Each row's segment
 * selects its visits in Matomo, and the assistant's rows match Matomo's own report.
 *
 * @group FeinwerkDataExploration
 */
class ApiAiDimensionsTest extends IntegrationTestCase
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
        Fixture::createWebsite('2026-01-01 00:00:00', 0, 'Shop', 'https://example.com', 1, null, null, 'UTC');
        $visits = [
            ['https://chatgpt.com/', false],
            ['https://chatgpt.com/c/123', false],
            ['https://claude.ai/', false],
            ['https://www.google.com/search?q=boots', false],
            ['', true],
        ];
        foreach ($visits as $i => [$referrer, $agent]) {
            $t = Fixture::getTracker(1, self::DAY . ' 1' . $i . ':00:00', true, true);
            $t->setNewVisitorId();
            $t->setIp('198.51.100.' . ($i + 1));
            $t->setUrl('https://example.com/');
            if ($referrer !== '') {
                $t->setUrlReferrer($referrer);
            }
            if ($agent) {
                // what the ChatGPT agent sends (its signature headers, here as Matomo's tracking parameters)
                $t->setCustomTrackingParameter('ai_s', 'sig1=:abc:');
                $t->setCustomTrackingParameter('ai_sa', '"https://chatgpt.com"');
                $t->setCustomTrackingParameter('ai_si', 'sig1=("@authority");created=1');
            }
            Fixture::checkResponse($t->doTrackPageView('Home'));
        }
    }

    public function testAiAssistantRowsMatchMatomosReport(): void
    {
        $table = $this->explore('aiAssistant', 'referrerType==ai');
        $this->assertSame(['ChatGPT' => 2, 'Claude' => 1], $this->visits($table));

        $report = Request::processRequest('Referrers.getAIAssistants', ['idSite' => 1, 'period' => 'day', 'date' => self::DAY,
            'format_metrics' => 0, 'filter_limit' => -1], []);
        $this->assertSame($this->visits($report), $this->visits($table));
    }

    public function testAiAssistantRowSelectsItsVisits(): void
    {
        $row = $this->explore('aiAssistant')->getRowFromLabel('ChatGPT');
        $this->assertSame('referrerType==ai;referrerName==ChatGPT', $row->getMetadata('segment'));
        $this->assertSame(2, $this->matomoVisits((string) $row->getMetadata('segment')));
    }

    public function testAiAgentRowSelectsItsVisits(): void
    {
        $table = $this->explore('aiAgent');
        $row = $table->getRowFromLabel('ChatGPT');
        $this->assertNotFalse($row, json_encode($table->getColumn('label')));
        $this->assertSame(1, (int) $row->getColumn('nb_visits'));
        $this->assertSame('aiAgentName==ChatGPT', $row->getMetadata('segment'));
        $this->assertSame(1, $this->matomoVisits('aiAgentName==ChatGPT'));
    }

    public function testBothAreListedWithTheirGroups(): void
    {
        $listed = [];
        foreach (API::getInstance()->getAvailableDimensions(1) as $dimension) {
            $listed[$dimension['id']] = [$dimension['group'], $dimension['name']];
        }
        $this->assertSame(['acquisition', 'AI assistant'], $listed['aiAssistant'] ?? null);
        $this->assertSame(['technology', 'AI agent'], $listed['aiAgent'] ?? null);
    }

    public function testAiAssistantSuggestsFromMatomosReport(): void
    {
        $this->assertSame(['ChatGPT'], API::getInstance()->getFilterSuggestions(1, 'day', self::DAY, 'aiAssistant', 'chat'));
    }

    private function explore(string $dimension, string $segment = ''): DataTable
    {
        Cache::getTransientCache()->flushAll();
        return API::getInstance()->getExploration(1, 'day', self::DAY, '{"dimensions": ["' . $dimension . '"], "metrics": ["nb_visits"]}', $segment);
    }

    /** @return array<string, int> label => visits, without the row of visits without a value */
    private function visits(DataTable $table): array
    {
        $visits = [];
        foreach ($table->getRows() as $row) {
            if ($row->getMetadata('fwde_no_value') || $row->getMetadata('fwde_total')) {
                continue;
            }
            $visits[(string) $row->getColumn('label')] = (int) $row->getColumn('nb_visits');
        }
        ksort($visits);
        return $visits;
    }

    private function matomoVisits(string $segment): int
    {
        $table = Request::processRequest('VisitsSummary.get', ['idSite' => 1, 'period' => 'day', 'date' => self::DAY,
            'segment' => $segment, 'format_metrics' => 0], []);
        return (int) $table->getFirstRow()->getColumn('nb_visits');
    }
}
