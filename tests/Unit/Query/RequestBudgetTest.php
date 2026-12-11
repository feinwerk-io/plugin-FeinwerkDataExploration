<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Query;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;

/**
 * One call's statements share a budget of twice the time limit, the wait for a slot included, so a web request ends
 * near the time limit's double (proxies often give up after 60 seconds); a scheduled e-mail waits outside it.
 *
 * @group FeinwerkDataExploration
 */
class RequestBudgetTest extends TestCase
{
    public function testTheBudgetIsTwiceTheTimeLimit(): void
    {
        $this->assertSame(60, (new Limits(timeoutSeconds: 30))->requestSeconds());
        $this->assertSame(60, (new Limits(timeoutSeconds: 30))->withSlotWait(20)->requestSeconds(), 'the wait is inside it');
        $this->assertSame(600, (new Limits(timeoutSeconds: 300))->requestSeconds());
        // no time limit: no budget either
        $this->assertSame(0, (new Limits(timeoutSeconds: 0))->withSlotWait(20)->requestSeconds());
    }

    public function testACallStartsItsBudget(): void
    {
        $this->assertSame(1060.0, (new Limits(timeoutSeconds: 30))->startingAt(1000.0)->deadline);
        // a scheduled e-mail: its long wait for a slot comes on top
        $this->assertSame(1185.0, (new Limits(timeoutSeconds: 30))->startingAt(1000.0, 125)->deadline);
        $this->assertSame(0.0, (new Limits(timeoutSeconds: 0))->startingAt(1000.0, 125)->deadline);
        $this->assertSame(0.0, (new Limits(timeoutSeconds: 30))->deadline, 'no budget unless a call starts one');
        // the other limits stay
        $this->assertSame([7, 20], [(new Limits(maxRows: 7))->withSlotWait(20)->startingAt(1.0)->maxRows,
            (new Limits())->withSlotWait(20)->startingAt(1.0)->slotWait]);
        // a later change of the wait keeps the started budget
        $this->assertSame(1060.0, (new Limits(timeoutSeconds: 30))->startingAt(1000.0)->withSlotWait(5)->deadline);
    }

    public function testWithoutABudgetAStatementGetsTheTimeLimit(): void
    {
        $this->assertSame(30, QueryRunner::statementSeconds(new Limits(timeoutSeconds: 30), 5000.0));
        $this->assertSame(0, QueryRunner::statementSeconds(new Limits(timeoutSeconds: 0), 5000.0));
    }

    public function testAStatementGetsWhatIsLeftOfTheBudget(): void
    {
        $limits = (new Limits(timeoutSeconds: 30))->startingAt(1000.0);
        $this->assertSame(30, QueryRunner::statementSeconds($limits, 1000.0));
        $this->assertSame(30, QueryRunner::statementSeconds($limits, 1025.0));
        $this->assertSame(14, QueryRunner::statementSeconds($limits, 1045.5));
        $this->assertSame(1, QueryRunner::statementSeconds($limits, 1058.2));
    }

    public function testNoStatementStartsOnceTheBudgetIsUsedUp(): void
    {
        $limits = (new Limits(timeoutSeconds: 30))->startingAt(1000.0);
        foreach ([1059.5, 1060.0, 1200.0] as $now) {
            try {
                QueryRunner::statementSeconds($limits, $now);
                $this->fail('a statement started at ' . $now);
            } catch (ExplorationException $e) {
                // the time limit's own message and status, so saved reports fall back to the archive as for a statement
                $this->assertStringStartsWith('FeinwerkDataExploration_ErrorTimeout', $e->getTranslationKey());
                $this->assertSame([30], $e->getParams());
                $this->assertSame(503, $e->getCode());
            }
        }
    }
}
