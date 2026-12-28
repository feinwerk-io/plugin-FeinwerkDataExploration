<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;

/**
 * A fast copy of one website's raw data for one period, with Matomo's table and column names. log_action has one column
 * more there (FastQueryBuilder::SPELLING).
 */
interface FastData
{
    /**
     * @param string $sql one SELECT with ? for every value
     * @param array $bind numbers as int or float, texts as string
     * @param int $seconds the time limit
     * @param string $place names the place on the page that asks; its question that still runs is stopped first
     * @return list<array<string, mixed>>
     * @throws NotFast when the copy cannot answer this question
     * @throws ExplorationException when it is too slow or busy: asking Matomo's tables instead would not help
     */
    public function rows(string $sql, array $bind, int $seconds, string $place): array;

    /** Everything Matomo had recorded at this time is in the answers. */
    public function asOf(): \DateTimeImmutable;

    /** Page views, events and other actions of the period. */
    public function hits(): int;

    /** Visits of the period. */
    public function visits(): int;
}
