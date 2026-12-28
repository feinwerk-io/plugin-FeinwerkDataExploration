<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Cache;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\Plugin\Manager;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveRun;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredMetrics;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\Comparison;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Fast\NotFast;
use Piwik\Plugins\FeinwerkDataExploration\Query\ExplorationQueryBuilder;
use Piwik\Plugins\FeinwerkDataExploration\Query\FastQueryBuilder;
use Piwik\Plugins\FeinwerkDataExploration\Query\GroupingQuirk;
use Piwik\Plugins\FeinwerkDataExploration\Query\NumberQueryBuilder;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryContext;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;
use Piwik\Segment;

/**
 * Runs one exploration for one site and period and returns it as a flat DataTable: one label column per dimension
 * (ExplorationDefinition::LABEL_COLUMNS) and the requested metrics in the requested order.
 */
final class Explorer
{
    /** a table that took longer: its total, a question of the same size, is calculated on request only */
    public const SLOW_SECONDS = 10.0;

    public function __construct(
        private readonly DimensionCatalog $dimensions,
        private readonly MetricCatalog $metrics,
        private readonly Limits $limits,
        private readonly float $slowSeconds = self::SLOW_SECONDS
    ) {
    }

    /**
     * @param bool $readableColumns name the columns by the translated dimension and metric names (exports)
     */
    public function explore(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, bool $readableColumns = false, array $comparisons = []): DataTable
    {
        $window = ExplorationWindow::for($idSite, $period, $date, $this->limits);
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        $slot = new LazySlot($this->limits);
        try {
            $rows = $this->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot);
            if ($comparisons !== []) {
                return $this->compare($idSite, $period, $date, $definition, $dimensions, $segment, $window, $rows, $comparisons, $readableColumns, $slot);
            }
        } finally {
            $slot->release();
        }

        $table = $this->toDataTable($rows, $definition, $dimensions, $idSite, !$readableColumns, $segment);
        if ($readableColumns) {
            $this->useReadableColumnNames($table, $definition, $dimensions, $definition->scope($this->dimensions, $this->metrics, $idSite), $idSite);
            return $table;
        }
        foreach ($table->getRows() as $index => $row) {
            $row->setMetadata(ExplorationQueryBuilder::VISITS, self::visitsOf($rows[$index]));
        }
        return $table;
    }

    /**
     * One site-local day of an exploration for the archive (archived reports): every combination of
     * the row dimensions (fwde_k1, fwde_k2, fwde_k3 raw keys) with the stored columns of each metric (rates and averages
     * as their pair, Archive/StoredMetrics.php), at most the run's maxCombinations, the first stored sum largest
     * first. Only the conditions the archive applies may be in $definition (Archive/FilterSplit.php). No result cache,
     * no 31-day check; the run decides the time limit, the slot and the cost guard. With $level (1 to the dimensions - 1)
     * one upper level: grouped by the first $level keys, every dimension's conditions still applied.
     *
     * @return list<array<string, mixed>>
     */
    public function archiveDay(int $idSite, string $day, ExplorationDefinition $definition, string $segment, ArchiveRun $run, int $level = 0, ?DimensionDefinition $pivot = null, bool $pivotTotals = false): array
    {
        $limits = $run->limits;
        $window = ExplorationWindow::for($idSite, 'day', $day, $limits);
        $rowDimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        // a pivot (rows and pivot, archived): one more key after the row dimensions, in the pivot's scope
        $dimensions = $pivot !== null ? array_merge($rowDimensions, [$pivot]) : $rowDimensions;
        $scope = $pivot !== null ? $this->pivotScope($definition, $pivot, $idSite) : $definition->scope($this->dimensions, $this->metrics, $idSite);
        $context = new QueryContext($scope, $window->timezone, $window->startUtc, $window->endUtc);
        $segmentObject = new Segment($segment, [$idSite], $window->start, $window->end);
        $slot = $run->usesSlot ? new LazySlot($limits) : null;
        try {
            $slot?->acquire();
            $runner = new QueryRunner($limits);
            // every level of every exploration archives the same day: its visits are counted once per request (Matomo's
            // transient cache; a day archived in a browser request does not change while the request lasts)
            $perRequest = new Remember(
                static fn (string $key) => Cache::getTransientCache()->contains($key) ? Cache::getTransientCache()->fetch($key) : false,
                static function (string $key, $value, int $ttl): void {
                    Cache::getTransientCache()->save($key, $value);
                }
            );
            if ($run->checksCost) {
                (new CostGuard($runner, $perRequest))->check($idSite, $context->windowStartUtc, $context->windowEndUtc, $limits, 1);
            }
            $serverVersion = $runner->serverVersion();
            $builder = $this->builder(
                static fn (string $select, array $from, string $where, array $bind, ?string $groupBy): array =>
                    $segmentObject->getSelectQuery($select, $from, $where, $bind, false, $groupBy ?? false),
                static fn (string $table): string => Common::prefixTable($table),
                $segmentObject,
                $serverVersion
            )->withArchiveColumns();
            if (WholeVisits::applies($segment, $idSite)) {
                $builder = $builder->withWholeVisits(self::visitsOfSegment($segmentObject));
            }
            $resolvedFilters = $this->resolveLabelFilters($definition, $dimensions, $idSite, $context, $builder, [$runner, 'fetchAll'], 1, $perRequest);
            $ops = StoredMetrics::aggregationOps($definition->metricIds);
            $sums = array_keys(array_filter($ops, static fn (string $op): bool => $op === 'sum'));
            $sortColumn = $sums[0] ?? (string) array_key_first($ops);
            $archiveDefinition = $definition->forArchive($run->maxCombinations, $sortColumn);
            $quirk = GroupingQuirk::applies($serverVersion);
            if ($pivot !== null && $pivotTotals) {
                // per pivot value over every row (a visit once per value), bounded like the other archive queries
                $query = $builder->buildPivotValues($archiveDefinition, $rowDimensions, $pivot, $idSite, $context, $resolvedFilters,
                    $run->maxCombinations, $quirk, $sortColumn);
            } else {
                $query = $level > 0 && $level < count($dimensions)
                    ? $builder->buildArchiveLevel($archiveDefinition, $dimensions, $idSite, $context, $resolvedFilters, $level, $quirk)
                    : $builder->build($archiveDefinition, $dimensions, $idSite, $context, $resolvedFilters, $quirk, null, $pivot !== null);
            }
            return $runner->fetchAll($query);
        } finally {
            $slot?->release();
        }
    }

    /**
     * The exact rest of a cut table ("Others", asked on demand): every metric of the definition
     * over everything the table covers but its shown rows; null when nothing was cut (all rows shown and no number
     * filter). Refused for a table whose rows overcount (Additivity): its rest would not be exact.
     *
     * @return array{others: array<string, int|float|null>, visits: int|null}|null by metric id, and the visits behind
     *         them; null with a dimension of actions, where a visit can stand in several of the hidden rows
     */
    public function others(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment): ?array
    {
        if (Additivity::overcountUnit($definition, $this->dimensions, $this->metrics, $idSite) !== null) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorOthersNotAddingUp');
        }
        $window = ExplorationWindow::for($idSite, $period, $date, $this->limits);
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        $slot = new LazySlot($this->limits);
        try {
            $rows = $this->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot);
            $numberFilter = array_filter($definition->filters, fn (array $filter) => in_array($filter['operator'], ExplorationDefinition::NUMBER_OPERATORS, true));
            if (count($rows) < $definition->limit && $numberFilter === []) {
                return null;
            }
            $count = count($dimensions);
            $shown = array_map(static fn (array $row): array => self::matchKeys($row, $count), $rows);
            $rest = $this->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, false, null, $shown)[0] ?? [];
        } finally {
            $slot->release();
        }
        $visits = self::visitsOf($rest);
        if ($visits === 0) {
            // the table held exactly as many rows as its limit: no rest
            return null;
        }

        $values = [];
        foreach ($definition->metricIds as $metricId) {
            $values[$metricId] = self::metricValue($metricId, $rest[$metricId] ?? null);
        }
        $ofActions = array_filter($dimensions, static fn (DimensionDefinition $dimension): bool => $dimension->scope === DimensionCatalog::SCOPE_ACTION);
        return ['others' => $values, 'visits' => $ofActions === [] ? $visits : null];
    }

    /**
     * The total of a table: every metric of the definition over everything its text conditions let through, whatever
     * rows it shows (number conditions, sorting and the row limit play no part). Rates and averages are those of all
     * these visits; a visit in several rows counts once. With $unlessSlow null after a table that took long, unless the
     * total is known already.
     *
     * @return array{totals: array<string, int|float|null>, visits: int}|null by metric id, and the visits behind them
     */
    public function totals(int $idSite, string $period, string $date, ExplorationDefinition $definition, string $segment, bool $unlessSlow = false): ?array
    {
        $window = ExplorationWindow::for($idSite, $period, $date, $this->limits);
        $dimensions = array_map(fn (string $id) => $this->dimensions->get($idSite, $id), $definition->dimensionIds);
        if ($unlessSlow) {
            $cache = new ResultCache();
            $view = [$idSite, $window->startUtc, $window->endUtc, $segment, $definition, self::pluginVersion()];
            $suffix = $this->keySuffix($definition, $dimensions, $idSite);
            if ($cache->fetch($cache->slowKey(...$view) . $suffix) !== null && $cache->fetch($cache->totalsKey(...$view) . $suffix) === null) {
                return null;
            }
        }
        $slot = new LazySlot($this->limits);
        try {
            $total = $this->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true)[0] ?? [];
        } finally {
            $slot->release();
        }

        $values = [];
        foreach ($definition->metricIds as $metricId) {
            $values[$metricId] = self::metricValue($metricId, $total[$metricId] ?? null);
        }
        return ['totals' => $values, 'visits' => self::visitsOf($total)];
    }

    /**
     * The raw rows of a definition in a window and segment, cached: the own rows, the rows of a comparison column
     * (restricted to $onlyKeys) or the totals (one row). With $time (the "Date" or "Hour" dimension) the same per time
     * unit (trend): $onlyKeys by fwde_row and fwde_t, or ($onlyKeys null) the totals by fwde_t. The slot is taken only
     * when a query has to run.
     *
     * With $exceptKeys the rest of the table without those rows ("Others", one row). With $levelKeys the totals of these
     * prefixes of the first k dimensions (an upper level of a report, ReportLevels), fwde_row the index into them.
     *
     * @param list<list<int|string|null>>|null $onlyKeys the rows as matchKeys() names them, as the other two
     * @param list<list<int|string|null>>|null $exceptKeys
     * @param list<list<int|string|null>>|null $levelKeys tuples of one length k, 1 to the dimensions - 1
     */
    public function fetchRows(int $idSite, ExplorationWindow $window, ExplorationDefinition $definition, array $dimensions, string $segment, LazySlot $slot, ?array $onlyKeys = null, bool $totals = false, ?DimensionDefinition $time = null, ?array $exceptKeys = null, ?array $levelKeys = null): array
    {
        $cacheKey = function (ResultCache $cache, QueryContext $context, string $version) use ($idSite, $segment, $definition, $onlyKeys, $totals, $time, $exceptKeys, $levelKeys): string {
            if ($levelKeys !== null) {
                return $cache->firstLevelKey($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $levelKeys, $version);
            }
            if ($exceptKeys !== null) {
                return $cache->othersKey($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $exceptKeys, $version);
            }
            if ($time !== null) {
                return $cache->trendKey($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $onlyKeys, $time->id, $version);
            }
            if ($totals) {
                return $cache->totalsKey($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $version);
            }
            return $onlyKeys !== null
                ? $cache->restrictedKey($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $onlyKeys, $version)
                : $cache->key($idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, $version);
        };
        $build = function (ExplorationQueryBuilder $builder, QueryContext $context, array $resolvedFilters, bool $sortOutside) use ($idSite, $definition, $dimensions, $onlyKeys, $totals, $time, $exceptKeys, $levelKeys): array {
            if ($levelKeys !== null) {
                return $builder->buildLevel($definition, $dimensions, $idSite, $context, $resolvedFilters, $levelKeys);
            }
            if ($exceptKeys !== null) {
                return $builder->buildOthers($definition, $dimensions, $idSite, $context, $resolvedFilters, $exceptKeys);
            }
            if ($time !== null) {
                return $builder->buildTrend($definition, $dimensions, $idSite, $context, $resolvedFilters, $time, $onlyKeys);
            }
            return $totals
                ? $builder->buildTotals($definition, $dimensions, $idSite, $context, $resolvedFilters)
                : $builder->build($definition, $dimensions, $idSite, $context, $resolvedFilters, $onlyKeys === null && $sortOutside, $onlyKeys);
        };
        // the table's own rows: when a table held every row, another sort or row limit is sorted and cut from them
        $plain = $onlyKeys === null && !$totals && $time === null && $exceptKeys === null && $levelKeys === null;
        if ($plain) {
            $cache = new ResultCache();
            $view = [$idSite, $window->startUtc, $window->endUtc, $segment, $definition, self::pluginVersion()];
            $suffix = $this->keySuffix($definition, $dimensions, $idSite);
            $completeKey = $cache->completeKey(...$view) . $suffix;
            $complete = $this->kept($cache, $completeKey);
            if ($complete !== null) {
                return self::sortedAndCut($complete, $definition, count($dimensions));
            }
        }
        $started = microtime(true) - $slot->waited();
        $rows = $this->run($idSite, $window, $definition, $dimensions, $segment, $slot, $definition->scope($this->dimensions, $this->metrics, $idSite), $cacheKey, $build);
        if ($plain && count($rows) < $definition->limit) {
            $this->keep($cache, $completeKey, $rows, $window->cacheTtl());
        }
        // rows from the cache take no time: the mark is that of the run that counted them, without its wait for a slot
        if ($plain && microtime(true) - $slot->waited() - $started >= $this->slowSeconds) {
            $cache->save($cache->slowKey(...$view) . $suffix, [], $window->cacheTtl());
        }
        return $rows;
    }

    /**
     * Rows sorted and cut as the database does it (build(): the sort column, then every key ascending; NULL is the
     * smallest value, numbers compare as numbers, text without case).
     *
     * @param list<array<string, mixed>> $rows every row of the definition
     * @return list<array<string, mixed>>
     */
    private static function sortedAndCut(array $rows, ExplorationDefinition $definition, int $dimensionCount): array
    {
        $label = array_search($definition->sortColumn, ExplorationDefinition::LABEL_COLUMNS, true);
        $first = $label === false ? $definition->sortColumn : 'fwde_k' . ((int) $label + 1);
        $then = [];
        for ($i = 1; $i <= $dimensionCount; $i++) {
            if ('fwde_k' . $i !== $first) {
                $then[] = 'fwde_k' . $i;
            }
        }
        $direction = strtolower($definition->sortOrder) === 'asc' ? 1 : -1;
        $compare = static function ($a, $b): int {
            if ($a === null || $b === null) {
                return ($a === null ? 0 : 1) - ($b === null ? 0 : 1);
            }
            return is_numeric($a) && is_numeric($b) ? ((float) $a <=> (float) $b) : strcasecmp((string) $a, (string) $b);
        };
        usort($rows, static function (array $a, array $b) use ($first, $then, $direction, $compare): int {
            $order = $direction * $compare($a[$first] ?? null, $b[$first] ?? null);
            foreach ($then as $column) {
                if ($order !== 0) {
                    break;
                }
                $order = $compare($a[$column] ?? null, $b[$column] ?? null);
            }
            return $order;
        });
        return array_slice($rows, 0, $definition->limit);
    }

    /**
     * A pivot query (rows and pivot), guarded and cached as fetchRows():
     * - "values": the pivot's values with every metric, the first metric's largest first, cut at $limit (null: every
     *   value in the key's order), key column fwde_k{n+1} for n row dimensions;
     * - "cells": the rows $rowKeys (fwde_row) by pivot value among $pivotKeys (fwde_p, the index in $pivotKeys);
     * - "others": the rows $rowKeys over every other pivot value (fwde_p NULL);
     * - "othersTotal": every other pivot value together (one row).
     * In action scope when the pivot is an action dimension, as an exploration with it as one more row dimension.
     *
     * @param DimensionDefinition[] $dimensions the row dimensions
     * @param list<list<int|string|null>> $rowKeys the shown rows as matchKeys() names them
     * @param list<int|string|null> $pivotKeys the pivot values shown as columns, as matchKey() names them
     */
    public function fetchPivot(string $kind, int $idSite, ExplorationWindow $window, ExplorationDefinition $definition, array $dimensions, DimensionDefinition $pivot, string $segment, LazySlot $slot, array $rowKeys = [], array $pivotKeys = [], ?int $limit = null): array
    {
        $cacheKey = static fn (ResultCache $cache, QueryContext $context, string $version): string => $cache->pivotKey(
            $kind, $idSite, $context->windowStartUtc, $context->windowEndUtc, $segment, $definition, [$rowKeys, $pivotKeys, $limit], $version
        );
        $build = static function (ExplorationQueryBuilder $builder, QueryContext $context, array $resolvedFilters, bool $sortOutside) use ($kind, $idSite, $definition, $dimensions, $pivot, $rowKeys, $pivotKeys, $limit): array {
            switch ($kind) {
                case 'values':
                    return $builder->buildPivotValues($definition, $dimensions, $pivot, $idSite, $context, $resolvedFilters, $limit, $sortOutside);
                case 'cells':
                case 'others':
                    return $builder->buildPivotCells($definition, $dimensions, $pivot, $idSite, $context, $resolvedFilters, $rowKeys, $pivotKeys, $kind === 'others');
                case 'othersTotal':
                    return $builder->buildPivotTotals($definition, $dimensions, $pivot, $idSite, $context, $resolvedFilters, $pivotKeys);
            }
            throw new \InvalidArgumentException('Unknown pivot query ' . $kind);
        };
        return $this->run($idSite, $window, $definition, $dimensions, $segment, $slot, $this->pivotScope($definition, $pivot, $idSite), $cacheKey, $build);
    }

    /** The scope of the pivot's queries: action when the table or the pivot dimension is one. */
    public function pivotScope(ExplorationDefinition $definition, DimensionDefinition $pivot, int $idSite): string
    {
        return $pivot->scope === DimensionCatalog::SCOPE_ACTION ? DimensionCatalog::SCOPE_ACTION : $definition->scope($this->dimensions, $this->metrics, $idSite);
    }

    /**
     * Runs one query of an exploration: from the cache, else in the slot, after the cost guard, with the text filters
     * on coded dimensions resolved. A view answered from the fast copy (Limits::$fast) takes its figures only from there:
     * no slot, no count of visits.
     *
     * @param callable(ResultCache, QueryContext, string): string $cacheKey
     * @param callable(ExplorationQueryBuilder, QueryContext, array, bool): array $build the query; the last parameter:
     *        sort in an outer query (GroupingQuirk)
     * @throws NotFast when the fast copy cannot answer
     */
    private function run(int $idSite, ExplorationWindow $window, ExplorationDefinition $definition, array $dimensions, string $segment, LazySlot $slot, string $scope, callable $cacheKey, callable $build): array
    {
        $context = new QueryContext($scope, $window->timezone, $window->startUtc, $window->endUtc);
        $segmentObject = new Segment($segment, [$idSite], $window->start, $window->end);
        if ($this->limits->fast === null && $definition->needsFastData()) {
            throw $definition->refusedWithoutFastData();
        }
        $hidden = [];
        foreach ($definition->hiddenDimensionIds() as $id) {
            $hidden[$id] = $this->dimensions->get($idSite, $id);
        }

        $cache = new ResultCache();
        $key = $cacheKey($cache, $context, self::pluginVersion());
        $key .= $this->keySuffix($definition, $dimensions, $idSite);
        $rows = $this->kept($cache, $key);
        if ($rows !== null) {
            return $rows;
        }

        $segmentedSelect = static fn (string $select, array $from, string $where, array $bind, ?string $groupBy): array =>
            $segmentObject->getSelectQuery($select, $from, $where, $bind, false, $groupBy ?? false);
        $prefixTable = static fn (string $table): string => Common::prefixTable($table);
        $view = $this->limits->fast;
        if ($view !== null) {
            $data = $view->data($idSite, $context->windowStartUtc, $context->windowEndUtc, $this->limits->maxHits);
            $view->answeredAsOf($data->asOf()->getTimestamp());
            $fetchAll = fn (array $query): array => $view->rows($data, $query, $this->limits);
            $builder = new FastQueryBuilder($segmentedSelect, $prefixTable, $this->metrics, !$segmentObject->isEmpty(), $hidden);
            $sortOutside = false;
        } else {
            $slot->acquire();
            $runner = new QueryRunner($this->limits);
            // the visit count of a window is reused while its results are (the user changes one thing at a time)
            (new CostGuard($runner))->check($idSite, $context->windowStartUtc, $context->windowEndUtc, $this->limits, $window->cacheTtl(), $window->long);
            $fetchAll = [$runner, 'fetchAll'];
            $serverVersion = $runner->serverVersion();
            $builder = $this->builder($segmentedSelect, $prefixTable, $segmentObject, $serverVersion);
            $sortOutside = GroupingQuirk::applies($serverVersion);
        }
        if (WholeVisits::applies($segment, $idSite)) {
            $builder = $builder->withWholeVisits(self::visitsOfSegment($segmentObject));
        }
        $resolvedFilters = FilterLanguage::translating(
            fn (): array => $this->resolveLabelFilters($definition, $dimensions, $idSite, $context, $builder, $fetchAll, $window->cacheTtl())
        );
        $rows = $fetchAll($build($builder, $context, $resolvedFilters, $sortOutside));
        $this->keep($cache, $key, $rows, $window->cacheTtl());
        return $rows;
    }

    /** The queries on Matomo's own tables: without a segment texts are grouped by their numbers where the database can. */
    private function builder(callable $segmentedSelect, callable $prefixTable, Segment $segment, string $serverVersion): ExplorationQueryBuilder
    {
        return $segment->isEmpty() && NumberQueryBuilder::runsOn($serverVersion) && NumberQueryBuilder::enabled()
            ? new NumberQueryBuilder($segmentedSelect, $prefixTable, $this->metrics)
            : new ExplorationQueryBuilder($segmentedSelect, $prefixTable, $this->metrics);
    }

    /**
     * What else a cache key names: the language of translated conditions, the fast copy (its rows have more keys), and
     * that a segment counts the matching actions alone.
     */
    private function keySuffix(ExplorationDefinition $definition, array $dimensions, int $idSite): string
    {
        return $this->languageSuffix($definition, $dimensions, $idSite) . ($this->limits->fast === null ? '' : '_fast')
            . (WholeVisits::enabled() ? '' : '_matching');
    }

    /**
     * The numbers of the visits a segment matches, each once, among a website's visits of a period: the list Matomo's
     * archiving starts from as well, read in one statement with the question.
     *
     * @return callable(array): array{sql: string, bind: array} for the period's start and end (UTC) and the website
     */
    private static function visitsOfSegment(Segment $segment): callable
    {
        return static fn (array $window): array => $segment->getSelectQuery(
            'log_visit.idvisit',
            'log_visit',
            'log_visit.visit_last_action_time >= ? AND log_visit.visit_last_action_time <= ? AND log_visit.idsite = ?',
            $window,
            false,
            'log_visit.idvisit',
            0,
            0,
            true
        );
    }

    /** Rows of an earlier question, null when there are none; those of the fast copy keep their state of the data. */
    private function kept(ResultCache $cache, string $key): ?array
    {
        $kept = $cache->fetch($key);
        if ($kept === null || $this->limits->fast === null) {
            return $kept;
        }
        $this->limits->fast->answeredAsOf($kept['asOf']);
        return $kept['rows'];
    }

    /** Keeps the rows of the view's last answer. */
    private function keep(ResultCache $cache, string $key, array $rows, int $ttl): void
    {
        $fast = $this->limits->fast;
        $cache->save($key, $fast === null ? $rows : ['asOf' => (int) $fast->lastAsOf(), 'rows' => $rows], $ttl);
    }

    /**
     * The own rows with comparison columns: a total row first, then the own rows with value
     * and share per metric and, per comparison n, the value ({m}__c{n}) and its share (segment columns) or the change
     * of the page's period against it (period columns). A column that cannot be computed refuses the whole request,
     * naming the column.
     *
     * @param list<Comparison> $comparisons
     */
    private function compare(int $idSite, string $period, string $date, ExplorationDefinition $definition, array $dimensions, string $segment, ExplorationWindow $window, array $rows, array $comparisons, bool $readableColumns, LazySlot $slot): DataTable
    {
        $count = count($dimensions);
        $labelColumns = ExplorationDefinition::labelColumns($count);
        $dateIndex = array_search('date', $definition->dimensionIds, true);
        $ownKeys = array_map(static fn (array $row): array => self::rowKeys($row, $count), $rows);
        $ownMatches = array_map(static fn (array $row): array => self::matchKeys($row, $count), $rows);
        $ownTotals = $this->fetchRows($idSite, $window, $definition, $dimensions, $segment, $slot, null, true)[0] ?? [];

        $columns = [];
        foreach ($comparisons as $comparison) {
            // the kind as far as the request says it, for the column's name when it cannot be computed
            $kind = ComparisonTable::kind($comparison, $segment, $period, $date);
            try {
                $columnWindow = ExplorationWindow::for($idSite, $comparison->period, $comparison->date, $this->limits);
                // the resolved periods decide: "last7" and its two dates are the same period
                $kind = ComparisonTable::kindOf($comparison, $segment, $columnWindow->startUtc === $window->startUtc && $columnWindow->endUtc === $window->endUtc);
                $outside = [];
                if ($kind === ComparisonTable::KIND_SEGMENT && $comparison->segment === trim($segment)) {
                    // the own view as a column (the page asks it first): its rows, no query
                    $values = $rows;
                    $totals = $ownTotals;
                } else {
                    $keys = $ownMatches;
                    if ($kind !== ComparisonTable::KIND_SEGMENT && $dateIndex !== false) {
                        // "Date" in a period comparison: day against day by position
                        $shift = ComparisonTable::daysBetween($window->firstDay, $columnWindow->firstDay);
                        foreach ($keys as $index => $rowKeys) {
                            $keys[$index] = self::shiftKeys($rowKeys, (int) $dateIndex, $shift);
                            $day = $keys[$index][(int) $dateIndex];
                            if ($day !== null && $day > $columnWindow->lastDay) {
                                // the compared period has no such day: empty, not 0
                                $outside[$index] = true;
                            }
                        }
                    }
                    $values = self::byRow($this->fetchRows($idSite, $columnWindow, $definition, $dimensions, $comparison->segment, $slot, $keys));
                    $totals = $this->fetchRows($idSite, $columnWindow, $definition, $dimensions, $comparison->segment, $slot, null, true)[0] ?? [];
                }
                // a column with another segment and period changes against that segment in the page's period
                $reference = $kind === ComparisonTable::KIND_BOTH
                    ? self::byRow($this->fetchRows($idSite, $window, $definition, $dimensions, $comparison->segment, $slot, $ownMatches))
                    : null;
                $referenceTotals = $kind === ComparisonTable::KIND_BOTH
                    ? ($this->fetchRows($idSite, $window, $definition, $dimensions, $comparison->segment, $slot, null, true)[0] ?? [])
                    : $ownTotals;
            } catch (NotFast $e) {
                throw $e;
            } catch (\Throwable $e) {
                $title = ComparisonTitles::column($idSite, $kind, $comparison->segment, $comparison->period, $comparison->date);
                $code = $e instanceof ExplorationException && $e->getCode() > 0 ? $e->getCode() : 400;
                throw new ExplorationException('FeinwerkDataExploration_ErrorComparisonColumn', [$title, $e->getMessage()], $code, '', $e);
            }
            $columns[] = [
                'kind' => $kind, 'values' => $values, 'totals' => $totals, 'reference' => $reference,
                'referenceTotals' => $referenceTotals, 'outside' => $outside, 'comparison' => $comparison,
            ];
        }

        $own = $this->toDataTable($rows, $definition, $dimensions, $idSite, !$readableColumns, $segment);
        $table = new DataTable();
        $total = ['label' => Piwik::translate('General_Total')];
        foreach (array_slice($labelColumns, 1) as $labelColumn) {
            $total[$labelColumn] = '';
        }
        // the total row has every column of the rows (exports take their column order from the first row)
        foreach ($definition->metricIds as $metricId) {
            $total[$metricId] = self::metricValue($metricId, $ownTotals[$metricId] ?? null);
            if (MetricCatalog::byId($metricId)->hasShare()) {
                $total[$metricId . '__share'] = null;
            }
        }
        foreach ($columns as $i => $column) {
            $suffix = '__c' . ($i + 1);
            foreach ($definition->metricIds as $metricId) {
                $value = self::metricValue($metricId, $column['totals'][$metricId] ?? null);
                $total[$metricId . $suffix] = $value;
                if ($column['kind'] === ComparisonTable::KIND_SEGMENT) {
                    if (MetricCatalog::byId($metricId)->hasShare()) {
                        $total[$metricId . $suffix . '__share'] = null;
                    }
                } else {
                    $current = self::metricValue($metricId, $column['referenceTotals'][$metricId] ?? null);
                    $total[$metricId . $suffix . '__change'] = ComparisonTable::change($current, $value);
                }
            }
        }
        // the page knows the total row by its marker; exports by its label (no metadata column there)
        $table->addRow(new DataTable\Row([
            DataTable\Row::COLUMNS => $total,
            DataTable\Row::METADATA => $readableColumns ? [] : ['fwde_total' => true] + self::comparedVisits($ownTotals, $columns, null),
        ]));

        foreach ($own->getRows() as $index => $row) {
            $values = $row->getColumns();
            $out = [];
            foreach ($labelColumns as $labelColumn) {
                $out[$labelColumn] = $values[$labelColumn];
            }
            foreach ($definition->metricIds as $metricId) {
                $out[$metricId] = $values[$metricId];
                if (MetricCatalog::byId($metricId)->hasShare()) {
                    $out[$metricId . '__share'] = ComparisonTable::share($values[$metricId], $total[$metricId] ?? null);
                }
            }
            foreach ($columns as $i => $column) {
                $suffix = '__c' . ($i + 1);
                $outside = isset($column['outside'][$index]);
                foreach ($definition->metricIds as $metricId) {
                    $value = $outside ? null : self::metricValue($metricId, $column['values'][$index][$metricId] ?? null);
                    $out[$metricId . $suffix] = $value;
                    if ($column['kind'] === ComparisonTable::KIND_SEGMENT) {
                        if (MetricCatalog::byId($metricId)->hasShare()) {
                            $out[$metricId . $suffix . '__share'] = ComparisonTable::share($value, $total[$metricId . $suffix]);
                        }
                    } else {
                        $current = $column['reference'] === null
                            ? $values[$metricId]
                            : self::metricValue($metricId, $column['reference'][$index][$metricId] ?? null);
                        $out[$metricId . $suffix . '__change'] = ComparisonTable::change($current, $value);
                    }
                }
            }
            $row->setColumns($out);
            if (!$readableColumns) {
                // the page merges its column requests by this key (labels are not unique)
                $row->setMetadata('fwde_key', json_encode($ownKeys[$index]));
                foreach (self::comparedVisits($rows[$index], $columns, $index) as $name => $visits) {
                    $row->setMetadata($name, $visits);
                }
            }
            $table->addRow($row);
        }
        $table->setMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME, ['Sort', 'Limit', 'Truncate']);

        if ($readableColumns) {
            $this->useReadableComparisonNames($table, $definition, $dimensions, $idSite, $segment, $period, $date, $columns);
        }
        return $table;
    }

    /** Column names in the user's language for exports: "Visits (All visits)", "Visits, share (Mobile)", … */
    private function useReadableComparisonNames(DataTable $table, ExplorationDefinition $definition, array $dimensions, int $idSite, string $segment, string $period, string $date, array $columns): void
    {
        $scope = $definition->scope($this->dimensions, $this->metrics, $idSite);
        $comparesPeriods = false;
        foreach ($columns as $column) {
            $comparesPeriods = $comparesPeriods || $column['kind'] !== ComparisonTable::KIND_SEGMENT;
        }
        $ownTitle = ComparisonTitles::segment($idSite, $segment)
            . ($comparesPeriods ? ', ' . ComparisonTitles::period($idSite, $period, $date) : '');

        $names = self::labelNames($dimensions);
        foreach ($definition->metricIds as $metricId) {
            $metric = $this->metricName($metricId, $scope, $idSite);
            $names[$metricId] = Piwik::translate('FeinwerkDataExploration_ColumnFor', [$metric, $ownTitle]);
            $names[$metricId . '__share'] = Piwik::translate('FeinwerkDataExploration_ColumnShare', [$metric, $ownTitle]);
            foreach ($columns as $i => $column) {
                $c = $column['comparison'];
                $title = ComparisonTitles::column($idSite, $column['kind'], $c->segment, $c->period, $c->date);
                $suffix = $metricId . '__c' . ($i + 1);
                $names[$suffix] = Piwik::translate('FeinwerkDataExploration_ColumnFor', [$metric, $title]);
                $names[$suffix . '__share'] = Piwik::translate('FeinwerkDataExploration_ColumnShare', [$metric, $title]);
                $names[$suffix . '__change'] = Piwik::translate('FeinwerkDataExploration_ColumnChange', [$metric, $title]);
            }
        }
        foreach ($table->getRows() as $row) {
            $renamed = [];
            foreach ($row->getColumns() as $column => $value) {
                $renamed[$names[$column] ?? $column] = $value;
            }
            $row->setColumns($renamed);
        }
    }

    /** The metric's name in the user's language; a goal's metric with the goal's name ("Newsletter: Conversions"). */
    public function metricName(string $metricId, string $scope, int $idSite): string
    {
        $metric = $this->metrics->get($metricId, $idSite) ?? $this->metrics->get($metricId);
        return $metric->label([Piwik::class, 'translate'], $scope === QueryContext::SCOPE_ACTION);
    }

    /**
     * The raw keys of a row as fetchRows() returns it: one per dimension, at least two (one dimension keeps a null
     * second key, so keys of one- and two-dimension tables stay what they were before the third dimension).
     *
     * @return list<?string>
     */
    public static function rowKeys(array $row, int $count): array
    {
        $keys = [];
        for ($i = 1; $i <= max(2, $count); $i++) {
            $keys[] = $i <= $count ? self::raw($row['fwde_k' . $i] ?? null) : null;
        }
        return $keys;
    }

    /**
     * The keys that name a row in another query of the same view, for its rows, its rest or its levels: as rowKeys(),
     * but a text of the fast copy is named by its number (fwde_n<n>) or key (fwde_h<n>, FastQueryBuilder).
     *
     * @return list<int|string|null>
     */
    public static function matchKeys(array $row, int $count): array
    {
        $keys = [];
        for ($i = 1; $i <= max(2, $count); $i++) {
            $keys[] = $i <= $count ? self::matchKey($row, $i) : null;
        }
        return $keys;
    }

    /** The key of the row's $number-th dimension (from 1) as matchKeys() has it. */
    public static function matchKey(array $row, int $number): int|string|null
    {
        if (isset($row['fwde_n' . $number])) {
            return (int) $row['fwde_n' . $number];
        }
        return self::raw($row['fwde_h' . $number] ?? $row['fwde_k' . $number] ?? null);
    }

    /**
     * The dimension names of the label columns (exports).
     *
     * @param DimensionDefinition[] $dimensions
     * @return array<string, string> label column => name
     */
    public static function labelNames(array $dimensions): array
    {
        $names = [];
        foreach (array_values($dimensions) as $i => $dimension) {
            $names[ExplorationDefinition::LABEL_COLUMNS[$i]] = $dimension->name;
        }
        return $names;
    }

    private static function shiftKeys(array $keys, int $index, int $days): array
    {
        if ($keys[$index] !== null) {
            $keys[$index] = ComparisonTable::shiftDate($keys[$index], $days);
        }
        return $keys;
    }

    /**
     * The rows of a restricted query by the own row they belong to (fwde_row).
     *
     * @return array<int, array>
     */
    private static function byRow(array $rows): array
    {
        $byRow = [];
        foreach ($rows as $row) {
            $byRow[(int) $row['fwde_row']] = $row;
        }
        return $byRow;
    }

    /** The visits behind a row as a query of fetchRows() or fetchPivot() returns it; 0 for a row it did not find. */
    public static function visitsOf(?array $row): int
    {
        return (int) ($row[ExplorationQueryBuilder::VISITS] ?? 0);
    }

    /**
     * The visits behind the values of a row while comparing, named as its columns: its own, those of each comparison
     * column n (…__c{n}) and, where the column shows a change, the fewer of the two sides (…__c{n}__change).
     *
     * @param list<array<string, mixed>> $columns the comparison columns of compare()
     * @param int|null $index the row's index, null for the total row
     * @return array<string, int>
     */
    private static function comparedVisits(array $own, array $columns, ?int $index): array
    {
        $visits = [ExplorationQueryBuilder::VISITS => self::visitsOf($own)];
        foreach ($columns as $i => $column) {
            $name = ExplorationQueryBuilder::VISITS . '__c' . ($i + 1);
            $visits[$name] = self::visitsOf($index === null ? $column['totals'] : $column['values'][$index] ?? null);
            if ($column['kind'] !== ComparisonTable::KIND_SEGMENT) {
                $current = $index === null ? $column['referenceTotals'] : ($column['reference'] === null ? $own : $column['reference'][$index] ?? null);
                $visits[$name . '__change'] = min($visits[$name], self::visitsOf($current));
            }
        }
        return $visits;
    }

    /** A metric as the table writes it; a row missing in a column counts 0 for counts and sums, nothing otherwise. */
    public static function metricValue(string $metricId, $value)
    {
        $metric = MetricCatalog::byId($metricId);
        $integer = $metric !== null && $metric->isInteger();
        if ($value === null) {
            return $metric !== null && $metric->zeroForMissing() ? ($integer ? 0 : 0.0) : null;
        }
        return $integer ? (int) $value : (float) $value;
    }

    /**
     * Renames the columns to what the user sees: dimension names and metric names (visit metrics next to an action
     * dimension by their "with this action" name).
     */
    private function useReadableColumnNames(DataTable $table, ExplorationDefinition $definition, array $dimensions, string $scope, int $idSite): void
    {
        $names = self::labelNames($dimensions);
        foreach ($definition->metricIds as $metricId) {
            $names[$metricId] = $this->metricName($metricId, $scope, $idSite);
        }

        foreach ($table->getRows() as $row) {
            $columns = [];
            foreach ($row->getColumns() as $column => $value) {
                $columns[$names[$column] ?? $column] = $value;
            }
            $row->setColumns($columns);
        }
    }

    /**
     * The cache key's language part: a text condition on translated values compares the labels of one language, so
     * another language's result is not this one's.
     */
    private function languageSuffix(ExplorationDefinition $definition, array $dimensions, int $idSite): string
    {
        return $this->readsTranslatedLabels($definition, $dimensions, $idSite) ? '_' . FilterLanguage::current() : '';
    }

    /** The dimension a text condition is about: one of the shown ones, or one that only the condition names. */
    private function conditionDimension(string $target, array $dimensions, int $idSite): ?DimensionDefinition
    {
        $at = array_search($target, ExplorationDefinition::LABEL_COLUMNS, true);
        return $at !== false ? ($dimensions[$at] ?? null) : $this->dimensions->get($idSite, $target);
    }

    /** Whether a text condition of the definition compares translated labels (resolveLabelFilters). */
    private function readsTranslatedLabels(ExplorationDefinition $definition, array $dimensions, int $idSite): bool
    {
        foreach ($definition->filters as $filter) {
            if (!in_array($filter['operator'], ExplorationDefinition::TEXT_OPERATORS, true)) {
                continue;
            }
            $dimension = $this->conditionDimension($filter['target'], $dimensions, $idSite);
            if ($dimension !== null && $dimension->filtersByLabel()) {
                return true;
            }
        }
        return false;
    }

    /**
     * Text filters on coded dimensions (browser, country, ...) match the label users see, so they are turned into the
     * stored values first. Coded dimensions are all visit dimensions; their values are read from log_visit.
     *
     * @param ExplorationQueryBuilder $builder the one of the question: it reads the stored values where the question reads its rows
     * @param callable(array{sql: string, bind: array}): array $fetchAll
     * @param Remember|null $remember where the stored values of a dimension in the window are kept (Matomo's cache by
     *        default; archiving keeps them for the request only)
     * @return array<int, array{values: list<string>, includeNull: bool}>
     */
    private function resolveLabelFilters(ExplorationDefinition $definition, array $dimensions, int $idSite, QueryContext $context, ExplorationQueryBuilder $builder, callable $fetchAll, int $ttl, ?Remember $remember = null): array
    {
        $visitContext = new QueryContext(QueryContext::SCOPE_VISIT, $context->timezone, $context->windowStartUtc, $context->windowEndUtc);
        $remember ??= new Remember();
        // of the fast copy as new as the answer they are for
        $source = $this->limits->fast === null ? '' : '_fast' . $this->limits->fast->lastAsOf();
        $resolver = new LabelFilterResolver(function ($dimension) use ($visitContext, $idSite, $builder, $fetchAll, $remember, $ttl, $source): array {
            // the stored values of a dimension in a window are reused, e.g. while the filter text is typed
            $key = 'fwde_values_' . sha1(json_encode([self::pluginVersion(), $idSite, $visitContext->windowStartUtc, $visitContext->windowEndUtc, $dimension->id])) . $source;
            return $remember->get($key, $ttl, function () use ($dimension, $visitContext, $idSite, $builder, $fetchAll): array {
                $rows = $fetchAll($builder->valuesOf($dimension, $idSite, $visitContext));
                return array_map(static fn (array $row) => $row['k'] === null ? null : (string) $row['k'], $rows);
            });
        });

        $resolved = [];
        foreach ($definition->filters as $i => $filter) {
            if (in_array($filter['operator'], ExplorationDefinition::CODE_OPERATORS, true)) {
                // stored as codes: the condition names the stored values itself, in every language
                $resolved[$i] = ['values' => explode(',', (string) $filter['value']), 'includeNull' => false];
                continue;
            }
            if (!in_array($filter['operator'], ExplorationDefinition::TEXT_OPERATORS, true)) {
                continue;
            }
            $dimension = $this->conditionDimension($filter['target'], $dimensions, $idSite);
            if ($dimension !== null && $dimension->filtersByLabel()) {
                $resolved[$i] = $resolver->resolve($dimension, $filter['operator'], (string) $filter['value'], $idSite);
            }
        }
        return $resolved;
    }

    /**
     * @param bool $withSegments add each row's Matomo segment as row metadata (not in exports; none with a condition on
     *                           a dimension that is not shown, whose visits the segment would not leave out)
     * @param string $tableSegment the segment the rows were calculated with: they say when a visits log needs theirs
     *                             beside it (VisitsLog::MARK)
     */
    public function toDataTable(array $rows, ExplorationDefinition $definition, array $dimensions, int $idSite, bool $withSegments, string $tableSegment = ''): DataTable
    {
        $isWhole = $definition->hiddenDimensionIds() === [];
        $needsBoth = $withSegments && $isWhole && VisitsLog::needsBoth($tableSegment, $idSite, $dimensions);
        $table = new DataTable();
        foreach ($rows as $row) {
            $columns = [];
            foreach ($dimensions as $i => $dimension) {
                $columns[ExplorationDefinition::LABEL_COLUMNS[$i]] = $dimension->formatLabel(self::raw($row['fwde_k' . ($i + 1)]), $idSite);
            }
            foreach ($definition->metricIds as $metricId) {
                $columns[$metricId] = MetricCatalog::byId($metricId)->isInteger() ? (int) $row[$metricId] : (float) $row[$metricId];
            }
            $tableRow = new DataTable\Row([DataTable\Row::COLUMNS => $columns]);
            if ($withSegments) {
                $segment = $isWhole ? self::rowSegment($row, $dimensions) : null;
                if ($segment !== null) {
                    $tableRow->setMetadata('segment', $segment);
                    if ($needsBoth) {
                        $tableRow->setMetadata(VisitsLog::MARK, true);
                    }
                }
                if (self::hasNoValue($row, count($dimensions))) {
                    // "… not defined": "filter to this value" selects it with "is empty" on the empty columns
                    // (fwde_empty_labels), "is" on the others
                    $tableRow->setMetadata('fwde_no_value', true);
                    $tableRow->setMetadata('fwde_empty_labels', self::emptyLabels($row, count($dimensions)));
                }
                // "filter to this value" matches the stored value; the label Matomo shows is URL- and HTML-decoded
                foreach ($dimensions as $i => $dimension) {
                    $raw = self::raw($row['fwde_k' . ($i + 1)]);
                    if ($raw !== null && !$dimension->filtersByLabel()) {
                        $tableRow->setMetadata($i === 0 ? 'fwde_value' : 'fwde_value' . ($i + 1), $raw);
                    }
                }
            }
            $table->addRow($tableRow);
        }

        // the exploration sorts and limits itself; Matomo's default filter_limit (100 over HTTP) must not cut it
        $table->setMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME, ['Sort', 'Limit', 'Truncate']);

        return $table;
    }

    /**
     * The label columns of a row whose dimension has no value.
     *
     * @return list<string>
     */
    private static function emptyLabels(array $row, int $dimensionCount): array
    {
        $labels = [];
        for ($i = 1; $i <= $dimensionCount; $i++) {
            $raw = self::raw($row['fwde_k' . $i]);
            if ($raw === null || $raw === '') {
                $labels[] = ExplorationDefinition::LABEL_COLUMNS[$i - 1];
            }
        }
        return $labels;
    }

    /** Whether one of the row's dimensions has no value ("... not defined"). */
    private static function hasNoValue(array $row, int $dimensionCount): bool
    {
        for ($i = 1; $i <= $dimensionCount; $i++) {
            $raw = self::raw($row['fwde_k' . $i]);
            if ($raw === null || $raw === '') {
                return true;
            }
        }
        return false;
    }

    /**
     * The visits behind a row: the segments of its dimensions joined by AND, or null when one of them has none.
     */
    private static function rowSegment(array $row, array $dimensions): ?string
    {
        $parts = [];
        foreach ($dimensions as $i => $dimension) {
            $segment = $dimension->segmentFor(self::raw($row['fwde_k' . ($i + 1)]));
            if ($segment === null) {
                return null;
            }
            $parts[] = $segment;
        }
        return implode(';', $parts);
    }

    /** The plugin's version: part of every cache key, so an update never serves results of the old code. */
    public static function pluginVersion(): string
    {
        $plugin = Manager::getInstance()->getLoadedPlugin('FeinwerkDataExploration');
        return $plugin === null ? '' : (string) $plugin->getVersion();
    }

    private static function raw($value): ?string
    {
        return $value === null ? null : (string) $value;
    }
}
