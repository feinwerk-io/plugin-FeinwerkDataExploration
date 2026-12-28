<?php
/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Definition;

use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;

/**
 * The refusal of an exploration that only a fast copy of the raw data answers. It begins with what is possible in Matomo's own
 * tables and what was asked, in one sentence for every number that goes beyond them. A number that the fast copy does not
 * take either is refused for itself, with the limit.
 */
final class NeedsFastData
{
    /**
     * @param array{dimensions?: int, metrics?: int, conditions?: int, hidden?: bool} $asked how much the exploration
     *        holds; hidden: it has a condition on a dimension that the table does not show
     * @param string $more a sentence after them, e.g. why the fast copy did not answer
     */
    public static function refusal(array $asked, string $more = ''): ExplorationException
    {
        $limits = [
            'dimensions' => ['FeinwerkDataExploration_NeedsFastDataDimensions', ExplorationDefinition::LIVE_DIMENSIONS, ExplorationDefinition::MAX_DIMENSIONS, 'FeinwerkDataExploration_ErrorDimensionCount'],
            'metrics' => ['FeinwerkDataExploration_NeedsFastDataMetrics', ExplorationDefinition::LIVE_METRICS, ExplorationDefinition::MAX_METRICS, 'FeinwerkDataExploration_ErrorMetricCount'],
            'conditions' => ['FeinwerkDataExploration_NeedsFastDataConditions', ExplorationDefinition::LIVE_FILTERS, ExplorationDefinition::MAX_FILTERS, 'FeinwerkDataExploration_ErrorFilterCount'],
        ];
        $beyond = [];
        foreach ($limits as $what => [$key, $limit, $fastLimit, $tooMany]) {
            $count = $asked[$what] ?? 0;
            if ($count > $fastLimit) {
                return new ExplorationException($tooMany, [$limit]);
            }
            if ($count > $limit) {
                $beyond[$key] = [$limit, $count];
            }
        }
        return new ExplorationException('FeinwerkDataExploration_ErrorNeedsFastData', [self::reason($beyond, $asked['hidden'] ?? false)], 400, $more);
    }

    /**
     * @param array<string, array{0: int, 1: int}> $numbers limit and number of what goes beyond Matomo's own tables, by its
     *        translation key ("3 dimensions (you chose 4)")
     * @param bool $isHidden there is a condition on a dimension that the table does not show
     */
    private static function reason(array $numbers, bool $isHidden): string
    {
        if ($numbers === []) {
            return $isHidden ? ExplorationException::translated('FeinwerkDataExploration_NeedsFastDataHiddenCondition') : '';
        }
        if (count($numbers) === 1 && !$isHidden) {
            return ExplorationException::translated(str_replace('_NeedsFastData', '_NeedsFastDataOnly', (string) key($numbers)), current($numbers));
        }
        $beyond = array_map([ExplorationException::class, 'translated'], array_keys($numbers), array_values($numbers));
        $last = array_pop($beyond);
        $list = $beyond === []
            ? $last
            : implode(', ', $beyond) . ' ' . ExplorationException::translated('General_And') . ' ' . $last;
        return ExplorationException::translated(
            $isHidden ? 'FeinwerkDataExploration_NeedsFastDataLimitsAndHidden' : 'FeinwerkDataExploration_NeedsFastDataLimits',
            [$list]
        );
    }

    /**
     * What a definition asks for, counted before it is read: its reading stops at the first number that does not fit.
     *
     * @param array $data the decoded definition
     * @param \Closure(string): bool $isDimension whether the website has a dimension with that id
     * @return array{dimensions: int, metrics: int, conditions: int, hidden: bool}
     */
    public static function asked(array $data, \Closure $isDimension): array
    {
        $list = static fn ($value): array => is_array($value) ? $value : [];
        $dimensions = $list($data['dimensions'] ?? null);
        $groups = array_key_exists('filterGroups', $data) ? $list($list($data['filterGroups'])['groups'] ?? null) : [$data];
        $conditions = [];
        foreach ($groups as $group) {
            array_push($conditions, ...array_values($list($list($group)['filters'] ?? null)));
        }
        $hidden = false;
        foreach ($conditions as $condition) {
            $target = $list($condition)['target'] ?? null;
            $hidden = $hidden
                || (is_string($target) && !in_array($target, $dimensions, true) && $isDimension($target));
        }
        return [
            'dimensions' => count($dimensions),
            'metrics' => count($list($data['metrics'] ?? null)),
            'conditions' => count($conditions),
            'hidden' => $hidden,
        ];
    }
}
