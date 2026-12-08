<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricDefinition;

/**
 * What an archived exploration stores per metric: sums and maxima as they are, rates and averages as their numerator
 * (`<id>__n`) and denominator (`<id>__d`) so every period is exact when Matomo adds up the days, and unique visitors for
 * a day only, because days cannot be added up for them. Unique pageviews and unique visitors as a daily sum add up
 * across days (addsUpAcrossDays).
 */
final class StoredMetrics
{
    /** distinct counts whose days are added up nonetheless (addsUpAcrossDays) */
    private const ADDED_UP_ACROSS_DAYS = ['nb_uniq_pageviews', 'sum_daily_nb_uniq_visitors'];

    /** decimals of a rate or average when read, as the live SQL rounds it (Query/ExplorationQueryBuilder::metricSql) */
    public const PRECISION = [
        'bounce_rate' => 2, 'avg_time_on_site' => 0, 'nb_actions_per_visit' => 1, 'conversion_rate' => 4,
        'revenue_per_visit' => 2, 'avg_event_value' => 2, 'goal_conversion_rate' => 4, 'goal_avg_order_revenue' => 2,
    ];

    /** @return list<string> the columns an archive stores for the metric */
    public static function columns(string $metricId): array
    {
        return self::isPair($metricId) ? [$metricId . '__n', $metricId . '__d'] : [$metricId];
    }

    /**
     * How Matomo combines each stored column when it adds up days into a longer period.
     *
     * @param list<string> $metricIds
     * @return array<string, string> stored column => "sum", "max" or "skip"
     */
    public static function aggregationOps(array $metricIds): array
    {
        $ops = [];
        foreach ($metricIds as $metricId) {
            $aggregation = self::aggregation($metricId);
            $op = $aggregation === MetricDefinition::AGG_MAX ? 'max' : (self::addsUpAcrossDays($metricId) ? 'sum' : 'skip');
            foreach (self::columns($metricId) as $column) {
                $ops[$column] = $op;
            }
        }
        return $ops;
    }

    /**
     * A metric's value from a row's stored columns: a rate or average from its pair (0 without a denominator, as the live
     * SQL answers), a distinct count that cannot be added up across days only for a day (null otherwise), any other metric as stored (0 when missing).
     *
     * @param array<string, mixed> $columns
     */
    public static function value(string $metricId, array $columns, bool $day): int|float|null
    {
        if (self::isPair($metricId)) {
            $denominator = (float) ($columns[$metricId . '__d'] ?? 0);
            if ($denominator <= 0) {
                return 0.0;
            }
            return round((float) ($columns[$metricId . '__n'] ?? 0) / $denominator, self::PRECISION[self::precisionKey($metricId)] ?? 2);
        }
        if (!$day && !self::addsUpAcrossDays($metricId)) {
            return null;
        }
        $value = $columns[$metricId] ?? 0;
        return is_int($value) || is_float($value) ? $value : (is_numeric($value) ? $value + 0 : 0);
    }

    /** the key of PRECISION for a metric id: goal and e-commerce metrics share their kind's entry */
    public static function precisionKey(string $metricId): string
    {
        if (preg_match('/^goal_(?:\d+|ecommerceOrder|ecommerceAbandonedCart)_(conversion_rate|avg_order_revenue)$/', $metricId, $m) === 1) {
            return 'goal_' . $m[1];
        }
        return $metricId;
    }

    public static function isPair(string $metricId): bool
    {
        return in_array(self::aggregation($metricId), [MetricDefinition::AGG_RATIO, MetricDefinition::AGG_AVERAGE], true);
    }

    /**
     * Whether a longer period's value is the sum of its days. Every metric but a distinct count does; unique pageviews
     * do too, as in Matomo's own page reports: Matomo starts a new visit after midnight, so no visit spans two days
     * (only with create_new_visit_after_midnight = 0 a visit across midnight counts on both). Unique visitors as a
     * daily sum are that sum by definition. Unique visitors do not add up.
     */
    public static function addsUpAcrossDays(string $metricId): bool
    {
        return self::aggregation($metricId) !== MetricDefinition::AGG_DISTINCT || in_array($metricId, self::ADDED_UP_ACROSS_DAYS, true);
    }

    /** a distinct count whose days are added up nonetheless (unique pageviews, unique visitors as a daily sum) */
    public static function isAddedUpDistinct(string $metricId): bool
    {
        return in_array($metricId, self::ADDED_UP_ACROSS_DAYS, true);
    }

    private static function aggregation(string $metricId): string
    {
        return MetricCatalog::meta($metricId)['aggregation'] ?? MetricDefinition::AGG_SUM;
    }
}
