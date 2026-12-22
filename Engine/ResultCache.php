<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Cache;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Query\FilterClauses;
use Piwik\Plugins\FeinwerkDataExploration\Definition\FunnelDefinition;

/**
 * Query results in Matomo's cache. Raw rows are cached, labels are formatted per request (language).
 */
final class ResultCache
{
    public function key(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode([$pluginVersion, $idSite, $startUtc, $endUtc, $segment, $definition->normalized()]));
    }

    /**
     * Every row of a definition whose table was not cut: the definition without sort, order and row limit (its
     * conditions on numbers stay, they decide which rows there are). Another sort or row limit is sorted and cut from it.
     */
    public function completeKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, string $pluginVersion): string
    {
        $normalized = $definition->normalized();
        unset($normalized['sort'], $normalized['sortOrder'], $normalized['limit']);
        return 'fwde_' . sha1(json_encode(['complete', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $normalized]));
    }

    /** Rows of a comparison column: the definition's rows restricted to the own view's keys. */
    public function restrictedKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, array $onlyKeys, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['restricted', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $definition->normalized(), $onlyKeys]));
    }

    /** The totals of a column. */
    public function totalsKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['totals', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, self::orderFree($definition)]));
    }

    /** Kept while a table's rows are when they took long (Explorer::SLOW_SECONDS), for its totals of whatever sort or limit. */
    public function slowKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['slow', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, self::orderFree($definition)]));
    }

    /**
     * The rest of a cut table ("Others"), keyed by the rows the table showed: a recomputed table that
     * moved a row across the cut never pairs with an older rest.
     *
     * @param list<array{0: ?string, 1: ?string}> $shownKeys
     */
    public function othersKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, array $shownKeys, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['others', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $definition->normalized(), sha1(json_encode($shownKeys))]));
    }

    /**
     * The first level of a two-dimension report (saved reports), keyed by the first values it was asked for.
     *
     * @param list<list<?string>> $firstKeys the raw keys of each asked row
     */
    public function firstLevelKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, array $firstKeys, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['first', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $definition->normalized(), sha1(json_encode($firstKeys))]));
    }

    /** The trend: the own rows by $onlyKeys, or the totals (null), per day or hour. */
    public function trendKey(int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, ?array $onlyKeys, string $unit, string $pluginVersion): string
    {
        // the totals per day (no keys) neither sort nor cut; the shown rows' lines follow the rows' definition
        $shape = $onlyKeys === null ? self::orderFree($definition) : $definition->normalized();
        return 'fwde_' . sha1(json_encode(['trend', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $shape, $onlyKeys, $unit]));
    }

    /**
     * A pivot query (rows and pivot): its kind, the definition with its pivot and what restricts it (shown
     * rows, pivot values, limit).
     */
    public function pivotKey(string $kind, int $idSite, string $startUtc, string $endUtc, string $segment, ExplorationDefinition $definition, array $restriction, string $pluginVersion): string
    {
        // the pivot's values (cut by the pivot's own limit, in the restriction) and its Others total neither sort nor cut
        $shape = in_array($kind, ['values', 'othersTotal'], true) ? self::orderFree($definition) : $definition->normalized();
        return 'fwde_' . sha1(json_encode(['pivot', $kind, $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $shape, sha1(json_encode($restriction))]));
    }

    /**
     * What the queries that neither sort nor cut read (totals, the pivot's values and Others total, the trend's totals):
     * the definition without sort, order and row limit, and without the conditions on numbers, which only the grouped
     * rows are tested on (ExplorationQueryBuilder::stageA skips them). A new sort or row limit finds these results.
     */
    private static function orderFree(ExplorationDefinition $definition): array
    {
        $clauses = [];
        foreach (FilterClauses::of($definition) as $clause) {
            if ($clause['number']) {
                continue;
            }
            $clauses[] = array_map(static fn (array $group): array => [$group['join'], array_map(
                static fn (int $i): array => [$definition->filters[$i]['target'], $definition->filters[$i]['operator'], $definition->filters[$i]['value']],
                $group['indexes']
            )], $clause['groups']);
        }
        $normalized = $definition->normalized();
        unset($normalized['sort'], $normalized['sortOrder'], $normalized['limit'], $normalized['filterGroups']);
        return $normalized + ['clauses' => $clauses];
    }

    public function funnelKey(int $idSite, string $startUtc, string $endUtc, string $segment, FunnelDefinition $definition, string $pluginVersion): string
    {
        return 'fwde_' . sha1(json_encode(['funnel', $pluginVersion, $idSite, $startUtc, $endUtc, $segment, $definition->normalized()]));
    }

    /**
     * One hour for closed periods, five minutes while today's data still changes.
     */
    public function ttl(bool $includesToday): int
    {
        return $includesToday ? 300 : 3600;
    }

    public function fetch(string $key): ?array
    {
        $rows = Cache::getLazyCache()->fetch($key);
        return is_array($rows) ? $rows : null;
    }

    public function save(string $key, array $rows, int $ttl): void
    {
        Cache::getLazyCache()->save($key, $rows, $ttl);
    }
}
