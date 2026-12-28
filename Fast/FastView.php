<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Engine\CostGuard;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;

/**
 * One view (a table with its comparisons, a trend, a card, a report) that is answered from the fast copy: where it
 * asks, for which place on the page, and the oldest state among its answers.
 */
final class FastView
{
    private ?int $asOf = null;
    private ?int $lastAsOf = null;
    private bool $waits = true;

    public function __construct(public readonly FastSources $sources, public readonly string $place = '')
    {
    }

    /**
     * The copy of a website and period (UTC), when one question may read it.
     *
     * @throws NotFast
     */
    public function data(int $idSite, string $startUtc, string $endUtc, int $maxHits): FastData
    {
        $data = $this->sources->for($idSite, $startUtc, $endUtc);
        if ($data->hits() > $maxHits) {
            throw new NotFast(NotFast::TOO_MANY_HITS, Piwik::translate('FeinwerkDataExploration_ErrorTooManyHits', CostGuard::formatNumber($maxHits)));
        }
        if ($data->asOf()->getTimestamp() < (int) strtotime($startUtc . ' UTC')) {
            // just after midnight: the copy has nothing of this day yet
            throw new NotFast(NotFast::REFUSED);
        }
        return $data;
    }

    /**
     * Asks the copy, again while every place for questions is taken and the view may wait (reports and widgets).
     *
     * @param array{sql: string, bind: array} $query
     */
    public function rows(FastData $data, array $query, Limits $limits): array
    {
        return $this->sources->patiently(
            fn (): array => $data->rows($query['sql'], $query['bind'], QueryRunner::statementSeconds($limits, microtime(true)), $this->place),
            $this->waits ? $limits->waitSeconds(microtime(true)) : 0
        );
    }

    /** Asks once from now on, also where the view may wait: the same question found every place taken just before. */
    public function withoutWaiting(): void
    {
        $this->waits = false;
    }

    /** @param int $time Unix time up to which an answer has everything */
    public function answeredAsOf(int $time): void
    {
        $this->lastAsOf = $time;
        $this->asOf = $this->asOf === null ? $time : min($this->asOf, $time);
    }

    /** Unix time up to which every answer of the view has everything, null before the first one. */
    public function asOf(): ?int
    {
        return $this->asOf;
    }

    /** Unix time up to which the last answer has everything. */
    public function lastAsOf(): ?int
    {
        return $this->lastAsOf;
    }
}
