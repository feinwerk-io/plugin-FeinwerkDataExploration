<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\CodedDomain;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Definition\NeedsFastData;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;

/**
 * A saved state (the page's link parameters) as the definition the page would send for it (saved reports):
 * the server's twin of vue/src/state.ts (parseState, withGoalMetrics, toDefinition) and vue/src/filterGroups.ts
 * (parseFilterParam, filterGroupsDefinition), so a report shows the table its page shows. Unlike the page, which falls
 * back to defaults, a dimension the website no longer offers or no metric left refuses the report: it never shows a
 * different table under the saved name. For the same reason an exploration only a fast copy of the raw data answers is
 * refused where there is none, never cut to what Matomo's tables answer.
 */
final class SavedStateDefinition
{
    /** vue/src/state.ts LIMIT_OPTIONS */
    private const LIMIT_OPTIONS = [10, 25, 50, 100, 250, 500, 1000];
    /** vue/src/state.ts ALL_GOALS_METRICS: what an older link narrowed with fwdeGoal */
    private const ALL_GOALS_METRICS = ['nb_conversions', 'conversion_rate', 'revenue'];
    /** vue/src/filterGroups.ts */
    private const MAX_GROUPS = 5;
    private const MAX_FILTER_TEXT = 1000;
    private const MAX_PATTERN = 200;
    private const TEXT_OPERATORS = ['contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'notStartsWith', 'endsWith',
        'notEndsWith', 'matches'];
    private const NUMBER_OPERATORS = ['gt', 'gte', 'lt', 'lte'];

    /**
     * @param array<string, string> $state a saved exploration's state
     * @return array{dimensions: string[], metrics: string[], sort: string, sortOrder: string, limit?: int, filterGroups?: array}
     * @throws SavedReportUnavailable when a dimension is gone, no metric is left or a fast copy is needed
     */
    public static function toDefinition(array $state, int $idSite, DimensionCatalog $dimensions, MetricCatalog $metrics, Limits $limits): array
    {
        $state = self::withGoalMetrics($state, $idSite, $metrics);

        $dimensionIds = self::ids($state['fwdeDims'] ?? '');
        if ($dimensionIds === []) {
            throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorSavedDimensionGone', ['']);
        }
        foreach ($dimensionIds as $id) {
            if ($dimensions->get($idSite, $id) === null) {
                throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorSavedDimensionGone', [$id]);
            }
        }

        $metricIds = [];
        foreach (self::ids($state['fwdeMetrics'] ?? '') as $id) {
            if ($metrics->get($id, $idSite) !== null) {
                $metricIds[] = $id;
            }
        }
        if ($metricIds === []) {
            throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorSavedNoMetric');
        }

        $labels = ExplorationDefinition::labelColumns(count($dimensionIds));
        $sort = (string) ($state['fwdeSort'] ?? '');
        $isChosen = in_array($sort, array_merge($metricIds, $labels), true);
        // a table by date or hour alone that nobody sorted begins with the oldest (vue/src/state.ts usualOrder)
        $inTimeOrder = !$isChosen && in_array($dimensionIds, [['date'], ['hour']], true);
        $limit = (int) ($state['fwdeLimit'] ?? 0);
        $definition = [
            'dimensions' => $dimensionIds,
            'metrics' => $metricIds,
            'sort' => $isChosen ? $sort : ($inTimeOrder ? $labels[0] : $metricIds[0]),
            'sortOrder' => $inTimeOrder || ($state['fwdeOrder'] ?? '') === 'asc' ? 'asc' : 'desc',
        ];
        if (!ExplorationDefinition::listsEveryDay($dimensionIds)) {
            $definition['limit'] = in_array($limit, self::LIMIT_OPTIONS, true) && $limit <= $limits->maxRows ? $limit : $limits->defaultRows;
        }
        if (count($dimensionIds) > ExplorationDefinition::MAX_DIMENSIONS) {
            throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorDimensionCount', [$limits->fastData ? ExplorationDefinition::MAX_DIMENSIONS : ExplorationDefinition::LIVE_DIMENSIONS]);
        }
        $targets = ExplorationDefinition::conditionTargets($dimensionIds, $idSite, $dimensions, true);
        $coded = ExplorationDefinition::codedTargets($dimensionIds, $idSite, $dimensions, true);
        $groups = self::filterGroups((string) ($state['fwdeFilters'] ?? ''), (string) ($state['fwdeMatch'] ?? ''), $targets, $metricIds, $coded);
        if ($groups !== null) {
            $definition['filterGroups'] = $groups;
        }
        $conditions = array_merge(...array_column($groups['groups'] ?? [], 'filters'));
        $hidden = array_diff(array_column($conditions, 'target'), $labels, $metricIds);
        if (!$limits->fastData && ($hidden !== [] || ExplorationDefinition::isBeyondLive(count($dimensionIds), count($metricIds), count($conditions)))) {
            throw SavedReportUnavailable::of(NeedsFastData::refusal([
                'dimensions' => count($dimensionIds), 'metrics' => count($metricIds), 'conditions' => count($conditions), 'hidden' => $hidden !== [],
            ]));
        }
        $pivot = self::pivot($state, $dimensionIds, count($metricIds), $idSite, $dimensions);
        if ($pivot !== null) {
            $definition['pivot'] = $pivot;
        }
        return $definition;
    }

    /**
     * The metric chosen for the chart, by the id the exploration's metrics have ('' without one).
     *
     * @param array<string, string> $state a saved exploration's state
     */
    public static function chartMetric(array $state, int $idSite, MetricCatalog $metrics): string
    {
        return (string) (self::withGoalMetrics($state, $idSite, $metrics)['fwdeChart'] ?? '');
    }

    /**
     * Whether only a fast copy of the raw data answers the saved exploration: Matomo then never archives it.
     *
     * @param array<string, string> $state a saved exploration's state
     */
    public static function needsFastData(array $state, int $idSite, DimensionCatalog $dimensions, MetricCatalog $metrics, Limits $limits): bool
    {
        try {
            self::toDefinition($state, $idSite, $dimensions, $metrics, $limits->withFastData(false));
            return false;
        } catch (SavedReportUnavailable $e) {
            return $e->getTranslationKey() === 'FeinwerkDataExploration_ErrorNeedsFastData';
        }
    }

    /**
     * The pivot (rows and pivot) as the page reads it from a link (vue/src/pivot.ts): dropped when its
     * dimension is gone, a row dimension, Date or Hour, or (Weekday) when its seven days pass the cell limit; a limit
     * other than 3, 5 or 10 is 5, then the largest that keeps the cells within the limit.
     *
     * @return array{dimension: string, limit: int}|null
     */
    private static function pivot(array $state, array $dimensionIds, int $metricCount, int $idSite, DimensionCatalog $dimensions): ?array
    {
        $id = (string) ($state['fwdePivot'] ?? '');
        if ($id === '' || in_array($id, $dimensionIds, true) || in_array($id, ExplorationDefinition::NO_PIVOT, true) || $dimensions->get($idSite, $id) === null) {
            return null;
        }
        if ($id === ExplorationDefinition::PIVOT_WEEKDAY) {
            return 7 * $metricCount <= ExplorationDefinition::MAX_PIVOT_CELLS ? ['dimension' => $id, 'limit' => ExplorationDefinition::PIVOT_DEFAULT_LIMIT] : null;
        }
        $limit = (int) ($state['fwdePivotLimit'] ?? 0);
        $limit = in_array($limit, ExplorationDefinition::PIVOT_LIMITS, true) ? $limit : ExplorationDefinition::PIVOT_DEFAULT_LIMIT;
        foreach (array_reverse(ExplorationDefinition::PIVOT_LIMITS) as $fitting) {
            if ($fitting <= $limit && $fitting * $metricCount <= ExplorationDefinition::MAX_PIVOT_CELLS) {
                return ['dimension' => $id, 'limit' => $fitting];
            }
        }
        return null;
    }

    /** Unique ids of a comma list. */
    private static function ids(string $value): array
    {
        $ids = [];
        foreach (explode(',', $value) as $id) {
            if ($id !== '' && !in_array($id, $ids, true)) {
                $ids[] = $id;
            }
        }
        return $ids;
    }

    /** A chosen goal of an older link: the all-goals metrics become that goal's own, wherever metrics are named. */
    private static function withGoalMetrics(array $state, int $idSite, MetricCatalog $metrics): array
    {
        $goal = $state['fwdeGoal'] ?? '';
        if (!ctype_digit($goal) || (int) $goal < 1 || $metrics->get('goal_' . (int) $goal . '_nb_conversions', $idSite) === null) {
            return $state;
        }
        $map = static fn (string $id): string => in_array($id, self::ALL_GOALS_METRICS, true) ? 'goal_' . (int) $goal . '_' . $id : $id;
        foreach (['fwdeMetrics', 'fwdeSort', 'fwdeChart'] as $key) {
            if (($state[$key] ?? '') !== '') {
                $state[$key] = implode(',', array_map($map, explode(',', $state[$key])));
            }
        }
        if (($state['fwdeFilters'] ?? '') !== '') {
            $groups = [];
            foreach (explode('|', $state['fwdeFilters']) as $group) {
                $prefix = preg_match('/^(all|any):/', $group, $m) === 1 ? $m[0] : '';
                $conditions = [];
                foreach (explode(';', substr($group, strlen($prefix))) as $condition) {
                    $cut = strpos($condition, '~');
                    $conditions[] = $cut === false ? $condition : $map(substr($condition, 0, $cut)) . substr($condition, $cut);
                }
                $groups[] = $prefix . implode(';', $conditions);
            }
            $state['fwdeFilters'] = implode('|', $groups);
        }
        return $state;
    }

    /**
     * The API's filterGroups of fwdeFilters and fwdeMatch, null without a valid condition: groups by "|", each
     * "[all:|any:]condition;condition"; a value with neither "|" nor a prefix is a link from before filter groups (one
     * group whose switch is fwdeMatch). Broken conditions, the groups they empty and groups beyond the limit are
     * dropped, but a broken one on a dimension the table does not show is refused; rates are entered in percent and sent as fractions.
     *
     * @param array<string, string> $targets what a text condition may name => its target
     * @param string[] $metricIds
     * @param array<string, list<string>> $coded target => every code of its dimension
     */
    private static function filterGroups(string $raw, string $match, array $targets, array $metricIds, array $coded): ?array
    {
        $parts = $raw === '' ? [] : explode('|', $raw);
        $legacy = count($parts) === 1 && preg_match('/^(all|any):/', $parts[0]) !== 1;
        $groups = [];
        foreach ($parts as $part) {
            if (count($groups) >= self::MAX_GROUPS) {
                break;
            }
            $prefixed = preg_match('/^(all|any):/', $part, $m) === 1;
            $switch = $legacy ? ($match === 'any' ? 'any' : 'all') : ($prefixed && $m[1] === 'any' ? 'any' : 'all');
            $filters = [];
            foreach (explode(';', $prefixed ? substr($part, strlen($m[0])) : $part) as $entry) {
                $condition = self::condition($entry, $targets, $metricIds, $coded);
                $name = explode('~', $entry, 2)[0];
                if ($condition !== null) {
                    $filters[] = $condition;
                } elseif (isset($targets[$name]) && !in_array($targets[$name], ExplorationDefinition::LABEL_COLUMNS, true)) {
                    // the table does not show this dimension, so nobody would see that the condition is missing
                    throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorSavedCondition', [$name]);
                }
            }
            if ($filters !== []) {
                $groups[] = ['match' => $switch, 'filters' => $filters];
            }
        }
        if ($groups === []) {
            return null;
        }
        return ['match' => !$legacy && count($groups) > 1 && $match === 'any' ? 'any' : 'all', 'groups' => $groups];
    }

    /**
     * One condition "target~operator~value" (value URI-encoded, only the first two "~" separate), null when invalid;
     * codes ("in", "notIn", joined by ",") only on a dimension with a full list of codes, unknown ones left out.
     *
     * @throws SavedReportUnavailable when it is about a dimension the website no longer has
     */
    private static function condition(string $entry, array $targets, array $metricIds, array $coded): ?array
    {
        $parts = explode('~', $entry, 3);
        if (count($parts) < 3 || !self::decodable($parts[2])) {
            return null;
        }
        [$target, $operator, $encoded] = $parts;
        $isText = isset($targets[$target]);
        if (!$isText && !in_array($target, $metricIds, true) && DimensionCatalog::isDimensionId($target)) {
            // without the condition the report would show other figures
            throw new SavedReportUnavailable('FeinwerkDataExploration_ErrorSavedDimensionGone', [$target]);
        }
        $target = $isText ? $targets[$target] : $target;
        if (in_array($operator, ExplorationDefinition::VALUELESS_OPERATORS, true)) {
            // "is empty" and "is not empty": no value, one given is ignored
            return $isText ? ['target' => $target, 'operator' => $operator, 'value' => ''] : null;
        }
        $value = trim(rawurldecode($encoded));
        if (in_array($operator, ExplorationDefinition::CODE_OPERATORS, true)) {
            $codes = isset($coded[$target]) ? CodedDomain::pick($value, $coded[$target]) : '';
            return $codes === '' ? null : ['target' => $target, 'operator' => $operator, 'value' => $codes];
        }
        if (in_array($operator, self::TEXT_OPERATORS, true)) {
            $max = $operator === 'matches' ? self::MAX_PATTERN : self::MAX_FILTER_TEXT;
            if (!$isText || $value === '' || mb_strlen($value) > $max) {
                return null;
            }
            // a pattern the server cannot compile is broken as well
            if ($operator === 'matches' && !ExplorationDefinition::isPattern($value)) {
                return null;
            }
            return ['target' => $target, 'operator' => $operator, 'value' => $value];
        }
        if (in_array($operator, self::NUMBER_OPERATORS, true) && in_array($target, $metricIds, true) && is_numeric($value)
            && is_finite((float) $value)) {
            $number = (float) $value;
            $rate = (MetricCatalog::meta($target)['unit'] ?? '') === 'rate';
            return ['target' => $target, 'operator' => $operator, 'value' => $rate ? $number / 100 : $number];
        }
        return null;
    }

    /** What decodeURIComponent accepts: every "%" starts a pair of hex digits, and the result is UTF-8. */
    private static function decodable(string $encoded): bool
    {
        return preg_match('/%(?![0-9A-Fa-f]{2})/', $encoded) !== 1 && mb_check_encoding(rawurldecode($encoded), 'UTF-8');
    }
}
