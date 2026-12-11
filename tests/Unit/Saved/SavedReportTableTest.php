<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Saved;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * @group FeinwerkDataExploration
 */
class SavedReportTableTest extends TestCase
{
    /**
     * a widget waits about 20 seconds for a slot, whatever the time limit (proxies often give up after 60 seconds); a
     * scheduler run (Matomo's e-mails) as long as two statements at the time limit may hold the slots, at least 120
     */
    public function testSlotWait(): void
    {
        foreach ([30, 5, 300, 0] as $seconds) {
            $this->assertSame(20, SavedReportTable::slotWait(new Limits(timeoutSeconds: $seconds), false), (string) $seconds);
        }
        $this->assertSame(125, SavedReportTable::slotWait(new Limits(timeoutSeconds: 30), true));
        $this->assertSame(120, SavedReportTable::slotWait(new Limits(timeoutSeconds: 0), true));
    }

    public function testSegmentsJoinBothWays(): void
    {
        $this->assertSame('a==1,a==2;b==1', SavedReportTable::segment('a==1,a==2', 'b==1'));
        $this->assertSame('b==1', SavedReportTable::segment('', 'b==1'));
        $this->assertSame('a==1', SavedReportTable::segment('a==1', 'a==1'));
    }
}
