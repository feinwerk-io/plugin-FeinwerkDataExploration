<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Catalog;

use Matomo\Cache\Transient;
use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\ColumnProbe;

/**
 * A table's columns are read once per request, not once per catalog (release review 2026-11-30: with Matomo's AI Agents
 * column every catalog asks for log_visit's columns, while archiving once per saved exploration and day).
 *
 * @group FeinwerkDataExploration
 */
class ColumnProbeTest extends TestCase
{
    public function testColumnsAreReadOncePerRequestAndTable(): void
    {
        $reads = [];
        $cache = new Transient();
        $columnsOf = ColumnProbe::cached(static function (string $table) use (&$reads): array {
            $reads[] = $table;
            return $table === 'log_visit' ? ['idvisit', 'ai_agent_name'] : ['idlink_va'];
        }, $cache);

        $this->assertTrue((new ColumnProbe($columnsOf))->hasColumn('log_visit', 'ai_agent_name'));
        $this->assertFalse((new ColumnProbe($columnsOf))->hasColumn('log_visit', 'channel_grouping'));
        $this->assertTrue((new ColumnProbe($columnsOf))->hasColumn('log_link_visit_action', 'idlink_va'));
        $this->assertSame(['log_visit', 'log_link_visit_action'], $reads);

        // the next request (Matomo flushes its transient cache) reads them again
        $cache->flushAll();
        $this->assertTrue((new ColumnProbe($columnsOf))->hasColumn('log_visit', 'idvisit'));
        $this->assertSame(['log_visit', 'log_link_visit_action', 'log_visit'], $reads);
    }
}
