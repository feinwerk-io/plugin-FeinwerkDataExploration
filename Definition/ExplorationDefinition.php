<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Definition;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\CodedDomain;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Query\FilterClauses;

/**
 * What to explore: 1 to 3 dimensions, 1 to 10 metrics, an optional pivot dimension, an optional goal, sorting and a row limit. Only built through
 * fromJson(), which validates everything against the positive lists. On a Matomo with a fast copy of the raw data also more
 * dimensions, metrics and conditions, and conditions on dimensions that are not shown (needsFastData()).
 */
final class ExplorationDefinition
{
    /** row dimensions, and how many of them Matomo's tables answer */
    public const MAX_DIMENSIONS = 5;
    public const LIVE_DIMENSIONS = 3;
    /** the label column of each row dimension, in order */
    public const LABEL_COLUMNS = ['label', 'secondary_label', 'tertiary_label', 'quaternary_label', 'quinary_label'];
    /** how many pivot values become columns (default 5) */
    public const PIVOT_LIMITS = [3, 5, 10];
    public const PIVOT_DEFAULT_LIMIT = 5;
    /** pivot values times metrics at most */
    public const MAX_PIVOT_CELLS = 60;
    /** time dimensions with too many values for columns; Weekday may be the pivot (all seven days) */
    public const NO_PIVOT = ['date', 'hour'];

    /** dimensions that are a time axis themselves; their stored values are in order, whatever their labels read */
    public const TIME_DIMENSIONS = ['date', 'hour', 'weekday'];
    public const PIVOT_WEEKDAY = 'weekday';
    public const MAX_METRICS = 20;
    public const LIVE_METRICS = 10;
    /** conditions in all groups together (filter groups) */
    public const MAX_FILTERS = 20;
    public const LIVE_FILTERS = 10;
    public const MAX_GROUPS = 5;
    public const MATCH_ALL = 'all';
    public const MATCH_ANY = 'any';
    // long enough for a stored URL ("filter to this value" in the row menu)
    public const MAX_FILTER_TEXT = 1000;
    /** the longest regular expression of the "matches" operator */
    public const MAX_PATTERN = 200;
    public const TEXT_OPERATORS = [
        'contains', 'equals', 'notContains', 'notEquals', 'startsWith', 'endsWith', 'notStartsWith', 'notEndsWith', 'matches',
        'empty', 'notEmpty',
    ];
    /**
     * Conditions without a value: empty is what the table shows as "... not defined" or "Unknown",
     * a missing or empty value and, for a coded dimension, a code with the same label.
     */
    public const VALUELESS_OPERATORS = ['empty', 'notEmpty'];
    public const NUMBER_OPERATORS = ['gt', 'gte', 'lt', 'lte'];
    /**
     * Conditions stored as codes, on dimensions whose labels are translated and whose codes are all known
     * (Catalog\CodedDomain): "is one of" and "is none of" these codes (joined by ","), the same in every language.
     */
    public const CODE_OPERATORS = ['in', 'notIn'];

    /**
     * @param string[] $dimensionIds
     * @param string[] $metricIds
     * @param list<array{target: string, operator: string, value: string|float, group: int}> $filters the conditions of
     *        every group in order, each with the index of its group
     * @param list<string> $groupMatches "all" or "any" for each group: how its conditions combine
     */
    private function __construct(
        public readonly array $dimensionIds,
        public readonly array $metricIds,
        public readonly ?int $idGoal,
        public readonly string $sortColumn,
        public readonly string $sortOrder,
        public readonly int $limit,
        public readonly array $filters = [],
        /** how the groups combine: "all" with AND, "any" with OR (filter groups) */
        public readonly string $match = self::MATCH_ALL,
        public readonly array $groupMatches = [],
        /** @var array{dimension: string, limit: int}|null the pivot dimension and how many of its values become columns */
        public readonly ?array $pivot = null
    ) {
    }

    /**
     * @param string $json the definition as sent; HTML-escaped quotes (sanitized request parameters) are accepted
     * @throws ExplorationException
     */
    public static function fromJson(string $json, int $idSite, DimensionCatalog $dimensions, MetricCatalog $metrics, Limits $limits): self
    {
        $data = json_decode($json, true);
        if (!is_array($data)) {
            $data = json_decode(html_entity_decode($json, ENT_QUOTES), true);
        }
        if (!is_array($data)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorInvalidDefinition');
        }

        $maxDimensions = $limits->fastData ? self::MAX_DIMENSIONS : self::LIVE_DIMENSIONS;
        $maxMetrics = $limits->fastData ? self::MAX_METRICS : self::LIVE_METRICS;
        $maxFilters = $limits->fastData ? self::MAX_FILTERS : self::LIVE_FILTERS;

        // without fast data what goes beyond Matomo's tables, or a condition on another dimension of the website, comes
        // from a link made with it
        $isDimension = static fn (string $target): bool => $dimensions->get($idSite, $target) !== null;
        $needsFastData = $limits->fastData ? null : static fn (): ExplorationException => NeedsFastData::refusal(NeedsFastData::asked($data, $isDimension));

        $dimensionIds = self::stringList($data['dimensions'] ?? null);
        if ($dimensionIds === null || count($dimensionIds) < 1 || count($dimensionIds) > $maxDimensions) {
            throw self::beyond(count($dimensionIds ?? []), $maxDimensions, self::MAX_DIMENSIONS, $needsFastData, 'FeinwerkDataExploration_ErrorDimensionCount', [$maxDimensions]);
        }
        foreach ($dimensionIds as $i => $id) {
            if ($dimensions->get($idSite, $id) === null) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorUnknownDimension', [$id]);
            }
            if (array_search($id, $dimensionIds, true) !== $i) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorDuplicateDimension', [$id]);
            }
        }

        $metricIds = self::stringList($data['metrics'] ?? null);
        if ($metricIds === null || count($metricIds) < 1 || count($metricIds) > $maxMetrics) {
            throw self::beyond(count($metricIds ?? []), $maxMetrics, self::MAX_METRICS, $needsFastData, 'FeinwerkDataExploration_ErrorMetricCount', [$maxMetrics]);
        }
        foreach ($metricIds as $i => $id) {
            if ($metrics->get($id, $idSite) === null) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorUnknownMetric', [$id]);
            }
            if (array_search($id, $metricIds, true) !== $i) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorDuplicateMetric', [$id]);
            }
        }

        $idGoal = $data['idGoal'] ?? null;
        if ($idGoal !== null && (!is_int($idGoal) || $idGoal < 1)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorGoal');
        }

        $sortColumns = array_merge($metricIds, self::labelColumns(count($dimensionIds)));
        $sortColumn = $data['sort'] ?? $metricIds[0];
        $sortOrder = $data['sortOrder'] ?? 'desc';
        foreach (['sort' => [$sortColumn, $sortColumns], 'sortOrder' => [$sortOrder, ['asc', 'desc']]] as $field => [$value, $allowed]) {
            if (!in_array($value, $allowed, true)) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorKpiSetting', [$field, implode(', ', $allowed)]);
            }
        }

        $limit = $data['limit'] ?? null;
        if ($limit === null) {
            $limit = self::listsEveryDay($dimensionIds) ? Limits::FAST_DAYS : $limits->defaultRows;
        } elseif (!is_int($limit) || $limit < 1 || $limit > $limits->maxRows) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorLimit', [$limits->maxRows]);
        }

        $targets = self::conditionTargets($dimensionIds, $idSite, $dimensions, $limits->fastData);
        $coded = self::codedTargets($dimensionIds, $idSite, $dimensions, $limits->fastData);
        $needsHidden = $needsFastData === null ? null : static fn (string $target): ?ExplorationException => $isDimension($target) ? $needsFastData() : null;
        if (array_key_exists('filterGroups', $data)) {
            if (array_key_exists('filters', $data) || array_key_exists('match', $data)) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorFilterGroupsBoth');
            }
            [$filters, $match, $groupMatches] = self::filterGroups($data['filterGroups'], $targets, $metricIds, $coded, $maxFilters, $needsFastData, $needsHidden);
        } else {
            // the form before filter groups: one list and its "match", i.e. one group with that switch
            $legacy = $data['filters'] ?? [];
            $count = is_array($legacy) && array_is_list($legacy) ? count($legacy) : null;
            if ($count === null || $count > $maxFilters) {
                throw self::beyond($count ?? 0, $maxFilters, self::MAX_FILTERS, $needsFastData, 'FeinwerkDataExploration_ErrorFilterCount', [$maxFilters]);
            }
            $legacyMatch = self::match($data['match'] ?? self::MATCH_ALL, 'match');
            $filters = [];
            foreach ($legacy as $j => $filter) {
                $filters[] = self::condition($filter, 'filters[' . $j . ']', 0, $targets, $metricIds, $coded, $needsHidden);
            }
            $match = self::MATCH_ALL;
            $groupMatches = $filters === [] ? [] : [$legacyMatch];
        }

        $pivot = array_key_exists('pivot', $data) ? self::pivot($data['pivot'], $idSite, $dimensions, $dimensionIds, count($metricIds)) : null;

        $definition = new self($dimensionIds, $metricIds, $idGoal, $sortColumn, $sortOrder, $limit, $filters, $match, $groupMatches, $pivot);
        foreach (FilterClauses::of($definition) as $clause) {
            // the grouped rows, on which numbers are tested, know nothing of a dimension that is not shown
            foreach ($clause['number'] ? array_merge(...array_column($clause['groups'], 'indexes')) : [] as $i) {
                if ($definition->isHidden($filters[$i]['target'])) {
                    throw new ExplorationException('FeinwerkDataExploration_ErrorFilterHiddenWithNumber', [$filters[$i]['target']]);
                }
            }
        }
        return $definition;
    }

    /**
     * Whether only a fast copy of the raw data answers this: more dimensions, metrics or conditions than Matomo's tables
     * are asked, or a condition on a dimension that is not shown.
     */
    public function needsFastData(): bool
    {
        return self::isBeyondLive(count($this->dimensionIds), count($this->metricIds), count($this->filters)) || $this->hiddenDimensionIds() !== [];
    }

    /**
     * A table by date alone is a calendar with a row per day: without a limit of its own it has every day of the period
     * (vue/src/state.ts listsEveryDay). The usual limit would end a year in April.
     *
     * @param string[] $dimensionIds the row dimensions
     */
    public static function listsEveryDay(array $dimensionIds): bool
    {
        return $dimensionIds === ['date'];
    }

    /** The refusal where no fast copy answers it, with a sentence of its own after the reasons. */
    public function refusedWithoutFastData(string $more = ''): ExplorationException
    {
        return NeedsFastData::refusal([
            'dimensions' => count($this->dimensionIds), 'metrics' => count($this->metricIds), 'conditions' => count($this->filters),
            'hidden' => $this->hiddenDimensionIds() !== [],
        ], $more);
    }

    public static function isBeyondLive(int $dimensions, int $metrics, int $conditions): bool
    {
        return $dimensions > self::LIVE_DIMENSIONS || $metrics > self::LIVE_METRICS || $conditions > self::LIVE_FILTERS;
    }

    /** @return list<string> the dimensions with a condition that are no row dimension (the pivot's too), in the conditions' order */
    public function hiddenDimensionIds(): array
    {
        return array_values(array_unique(array_filter(array_column($this->filters, 'target'), $this->isHidden(...))));
    }

    private function isHidden(string $target): bool
    {
        return !in_array($target, self::LABEL_COLUMNS, true) && !in_array($target, $this->metricIds, true);
    }

    /**
     * What a text condition may name, and the target it then has: the label columns, and with $hidden each dimension by
     * its id (a row dimension's id means its label column).
     *
     * @param list<string> $dimensionIds the row dimensions
     * @return array<string, string>
     */
    public static function conditionTargets(array $dimensionIds, int $idSite, DimensionCatalog $dimensions, bool $hidden): array
    {
        $labels = self::labelColumns(count($dimensionIds));
        $targets = array_combine($labels, $labels) + array_combine($dimensionIds, $labels);
        foreach ($hidden ? array_keys($dimensions->availableFor($idSite)) : [] as $id) {
            $targets[$id] ??= $id;
        }
        return $targets;
    }

    /** The label columns of $count row dimensions: label, secondary_label, tertiary_label, quaternary_label, quinary_label. */
    public static function labelColumns(int $count): array
    {
        return array_slice(self::LABEL_COLUMNS, 0, max(1, min($count, self::MAX_DIMENSIONS)));
    }

    /**
     * The pivot (rows and pivot): {"dimension": id, "limit": 3|5|10}; another dimension than the rows, not
     * Date or Hour; values times metrics at most MAX_PIVOT_CELLS (Weekday: its seven days).
     *
     * @return array{dimension: string, limit: int}|null
     */
    private static function pivot($value, int $idSite, DimensionCatalog $dimensions, array $dimensionIds, int $metricCount): ?array
    {
        if ($value === null) {
            return null;
        }
        $id = is_array($value) && is_string($value['dimension'] ?? null) ? $value['dimension'] : '';
        if ($id === '' || in_array($id, $dimensionIds, true) || in_array($id, self::NO_PIVOT, true) || $dimensions->get($idSite, $id) === null) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPivotDimension', [$id]);
        }
        $limit = $value['limit'] ?? self::PIVOT_DEFAULT_LIMIT;
        if (!in_array($limit, self::PIVOT_LIMITS, true)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPivotLimit', [implode(', ', self::PIVOT_LIMITS)]);
        }
        $columns = $id === self::PIVOT_WEEKDAY ? 7 : $limit;
        if ($columns * $metricCount > self::MAX_PIVOT_CELLS) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPivotCells', [self::MAX_PIVOT_CELLS]);
        }
        return ['dimension' => $id, 'limit' => $limit];
    }

    /**
     * Row filters in groups: {"match": "all|any", "groups": [{"match": "all|any", "filters": [conditions]}]}.
     *
     * @return array{0: list<array{target: string, operator: string, value: string|float, group: int}>, 1: string, 2: list<string>}
     */
    private static function filterGroups($value, array $targets, array $metricIds, array $coded, int $maxFilters, ?\Closure $needsFastData, ?\Closure $needsHidden): array
    {
        $groups = is_array($value) ? ($value['groups'] ?? null) : null;
        if (!is_array($groups) || !array_is_list($groups) || count($groups) > self::MAX_GROUPS) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorFilterGroups', [self::MAX_GROUPS, $maxFilters]);
        }
        $match = self::match($value['match'] ?? self::MATCH_ALL, 'filterGroups.match');

        // all groups' conditions count, also of one after the group that passes the limit
        $total = array_sum(array_map(static fn ($group): int => is_array($group) && is_array($group['filters'] ?? null) ? count($group['filters']) : 0, $groups));
        $filters = [];
        $groupMatches = [];
        foreach ($groups as $i => $group) {
            $conditions = is_array($group) ? ($group['filters'] ?? null) : null;
            if (!is_array($conditions) || !array_is_list($conditions) || $conditions === []) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorFilterGroups', [self::MAX_GROUPS, $maxFilters]);
            }
            if ($total > $maxFilters) {
                throw self::beyond($total, $maxFilters, self::MAX_FILTERS, $needsFastData, 'FeinwerkDataExploration_ErrorFilterGroups', [self::MAX_GROUPS, $maxFilters]);
            }
            $groupMatches[] = self::match($group['match'] ?? self::MATCH_ALL, 'filterGroups.groups[' . $i . '].match');
            foreach ($conditions as $j => $filter) {
                $filters[] = self::condition($filter, 'filterGroups.groups[' . $i . '].filters[' . $j . ']', $i, $targets, $metricIds, $coded, $needsHidden);
            }
        }
        return [$filters, $match, $groupMatches];
    }

    /**
     * The refusal of a number that does not fit: what the fast copy would take needs fast data (a link made with it,
     * opened where there is none), anything else names the limit.
     *
     * @param (\Closure(): ExplorationException)|null $needsFastData null where the question goes to fast data
     */
    private static function beyond(int $count, int $limit, int $fastLimit, ?\Closure $needsFastData, string $key, array $params): ExplorationException
    {
        return $needsFastData !== null && $count > $limit && $count <= $fastLimit ? $needsFastData() : new ExplorationException($key, $params);
    }

    private static function match($value, string $path): string
    {
        if (!in_array($value, [self::MATCH_ALL, self::MATCH_ANY], true)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorFilterMatchValue', [$path]);
        }
        return $value;
    }

    /**
     * The targets (conditionTargets()) of dimensions whose conditions can be codes, with every code of each
     * (Catalog\CodedDomain).
     *
     * @param list<string> $dimensionIds the row dimensions
     * @return array<string, list<string>> label column, or with $hidden the id of another dimension => codes
     */
    public static function codedTargets(array $dimensionIds, int $idSite, DimensionCatalog $dimensions, bool $hidden = false): array
    {
        $coded = [];
        $ids = array_combine(self::labelColumns(count($dimensionIds)), $dimensionIds);
        foreach ($hidden ? array_diff(array_keys($dimensions->availableFor($idSite)), $dimensionIds) : [] as $id) {
            $ids[$id] = $id;
        }
        foreach ($ids as $target => $id) {
            $dimension = $dimensions->get($idSite, $id);
            $domain = $dimension !== null ? CodedDomain::of($dimension) : null;
            if ($domain !== null) {
                $coded[$target] = $domain;
            }
        }
        return $coded;
    }

    /**
     * One condition: a text operator on a dimension, codes ("in", "notIn") on a dimension with a full list of codes, or
     * a number operator on a selected metric.
     *
     * @param string $path where the condition is in the definition, for the error message
     * @param array<string, string> $targets what a text condition may name => its target (conditionTargets())
     * @param array<string, list<string>> $coded target => every code of its dimension (codedTargets())
     * @param (\Closure(string): ?ExplorationException)|null $needsHidden the refusal of a target that is possible with fast data only
     * @return array{target: string, operator: string, value: string|float, group: int}
     */
    private static function condition($filter, string $path, int $group, array $targets, array $metricIds, array $coded, ?\Closure $needsHidden): array
    {
        $target = is_array($filter) ? ($filter['target'] ?? null) : null;
        $operator = is_array($filter) ? ($filter['operator'] ?? null) : null;
        $value = is_array($filter) ? ($filter['value'] ?? null) : null;
        $isText = is_string($target) && isset($targets[$target]);
        $target = $isText ? $targets[$target] : $target;

        if (in_array($operator, self::VALUELESS_OPERATORS, true) && $isText) {
            // a value sent with them is ignored
            return ['target' => $target, 'operator' => $operator, 'value' => '', 'group' => $group];
        }
        if (in_array($operator, self::TEXT_OPERATORS, true) && $isText && is_string($value)) {
            $value = trim($value);
            if ($operator === 'matches' && $value !== '' && (mb_strlen($value) > self::MAX_PATTERN || !self::isPattern($value))) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorFilterPattern', [$path]);
            }
            if ($value !== '' && mb_strlen($value) <= self::MAX_FILTER_TEXT) {
                return ['target' => $target, 'operator' => $operator, 'value' => $value, 'group' => $group];
            }
        } elseif (in_array($operator, self::NUMBER_OPERATORS, true) && in_array($target, $metricIds, true) && is_numeric($value)) {
            return ['target' => $target, 'operator' => $operator, 'value' => (float) $value, 'group' => $group];
        } elseif (in_array($operator, self::CODE_OPERATORS, true) && is_string($target) && isset($coded[$target])
            && (is_string($value) || (is_array($value) && array_is_list($value)))) {
            // codes the dimension does not have are left out; none left: no condition
            $codes = CodedDomain::pick($value, $coded[$target]);
            if ($codes !== '') {
                return ['target' => $target, 'operator' => $operator, 'value' => $codes, 'group' => $group];
            }
        }
        $refusal = !$isText && is_string($target) && $needsHidden !== null && in_array($operator, [...self::TEXT_OPERATORS, ...self::CODE_OPERATORS], true)
            ? $needsHidden($target) : null;
        if ($refusal !== null) {
            throw $refusal;
        }
        throw new ExplorationException('FeinwerkDataExploration_ErrorFilterCondition', [
            $path, implode(', ', array_merge(self::TEXT_OPERATORS, self::CODE_OPERATORS)), implode(', ', self::NUMBER_OPERATORS),
            implode(', ', array_unique($targets)),
        ]);
    }

    /**
     * The PCRE form of a "matches" value: case-insensitive, UTF-8, with a delimiter no pattern can contain (labels of
     * coded dimensions are matched with it in PHP, Engine\LabelFilterResolver).
     */
    public static function pcre(string $pattern): string
    {
        return "\x01" . $pattern . "\x01iu";
    }

    /** Whether the server can use a "matches" pattern (also for saved states, Saved/SavedStateDefinition). */
    public static function isPattern(string $pattern): bool
    {
        return strpos($pattern, "\x01") === false && @preg_match(self::pcre($pattern), '') !== false;
    }

    /**
     * "action" when any dimension (also one only a condition names) or metric is about actions (base table log_link_visit_action), else "visit".
     */
    public function scope(DimensionCatalog $dimensions, MetricCatalog $metrics, int $idSite): string
    {
        foreach ([...$this->dimensionIds, ...$this->hiddenDimensionIds()] as $id) {
            if ($dimensions->get($idSite, $id)->scope === DimensionCatalog::SCOPE_ACTION) {
                return DimensionCatalog::SCOPE_ACTION;
            }
        }
        foreach ($this->metricIds as $id) {
            if ($metrics->get($id)->scope === MetricCatalog::SCOPE_ACTION) {
                return DimensionCatalog::SCOPE_ACTION;
            }
        }
        return DimensionCatalog::SCOPE_VISIT;
    }

    /**
     * The same exploration without its pivot: its rows and their totals (rows and pivot), cached as the
     * plain exploration's.
     */
    public function withoutPivot(): self
    {
        return new self($this->dimensionIds, $this->metricIds, $this->idGoal, $this->sortColumn, $this->sortOrder, $this->limit,
            $this->filters, $this->match, $this->groupMatches);
    }

    /**
     * The same exploration as an archive's day query asks it (archived reports): every combination up to
     * $limit, largest $sortColumn first (a stored column of Archive/StoredMetrics.php); the saved sort and row limit are
     * applied when reading.
     */
    public function forArchive(int $limit, string $sortColumn): self
    {
        return new self($this->dimensionIds, $this->metricIds, $this->idGoal, $sortColumn, 'desc', $limit,
            $this->filters, $this->match, $this->groupMatches, $this->pivot);
    }

    /**
     * The same exploration with other conditions (archived reports: the archive applies only some of them).
     * The conditions keep their shape; their `group` indexes $groupMatches.
     *
     * @param list<array{target: string, operator: string, value: string|float, group: int}> $filters
     * @param list<string> $groupMatches
     */
    public function withFilters(array $filters, string $match, array $groupMatches): self
    {
        return new self($this->dimensionIds, $this->metricIds, $this->idGoal, $this->sortColumn, $this->sortOrder, $this->limit,
            $filters, $match, $groupMatches, $this->pivot);
    }

    /**
     * The definition with a fixed key order, e.g. for cache keys and URLs.
     */
    public function normalized(): array
    {
        return [
            'dimensions' => $this->dimensionIds,
            'metrics' => $this->metricIds,
            'idGoal' => $this->idGoal,
            'sort' => $this->sortColumn,
            'sortOrder' => $this->sortOrder,
            'limit' => $this->limit,
            'filterGroups' => $this->filterGroupsArray(),
        ] + ($this->pivot === null ? [] : ['pivot' => $this->pivot]);
    }

    /**
     * The filters in the API's shape (filterGroups), null without filters.
     */
    public function filterGroupsArray(): ?array
    {
        if ($this->filters === []) {
            return null;
        }
        $groups = [];
        foreach ($this->groupMatches as $i => $groupMatch) {
            $groups[$i] = ['match' => $groupMatch, 'filters' => []];
        }
        foreach ($this->filters as $filter) {
            $groups[$filter['group']]['filters'][] = [
                'target' => $filter['target'], 'operator' => $filter['operator'], 'value' => $filter['value'],
            ];
        }
        return ['match' => $this->match, 'groups' => array_values($groups)];
    }

    /**
     * @return string[]|null null when the value is not a list of strings
     */
    private static function stringList($value): ?array
    {
        if (!is_array($value) || !array_is_list($value)) {
            return null;
        }
        foreach ($value as $item) {
            if (!is_string($item)) {
                return null;
            }
        }
        return $value;
    }
}
