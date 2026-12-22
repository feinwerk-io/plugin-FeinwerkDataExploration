/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { metricAddsUp } from './additivity';
import { isInteger, metricMeta } from './metricMeta';
import { toDefinition } from './state';
import { Catalog, ExplorationState } from './types';

/** how long the server keeps a result while its period changes; then a total is asked again */
export const TOTAL_FRESH_MS = 300000;

/**
 * The total of a table from its own rows: only where every row is there (nothing cut) and every
 * metric is a whole number that adds up over them; null where the server has to count (rates,
 * averages, distinct counts, a visit in several rows, money: its rows are rounded one by one). The
 * only row of a table is its total whatever the metrics.
 */
export function totalFromRows(
  rows: Record<string, unknown>[],
  state: ExplorationState,
  catalog: Catalog,
  cut: boolean,
): Record<string, number|null>|null {
  if (cut) {
    return null;
  }
  const own = rows.filter((row) => !row.fwde_total);
  if (own.length === 1) {
    return Object.fromEntries([...state.metrics, 'fwde_visits']
      .filter((name) => own[0][name] !== undefined)
      .map((name) => [name, own[0][name] as number|null]));
  }
  const adds = (metric: string) => metricMeta(metric)?.aggregation === 'sum' && isInteger(metric)
    && metricAddsUp(state, catalog, metric);
  return state.metrics.every(adds)
    ? Object.fromEntries(state.metrics.map((metric) => [
      metric, own.reduce((so, row) => so + (Number(row[metric]) || 0), 0),
    ]))
    : null;
}

/** What a total depends on: the setup without sorting, row limit and pivot, period and segment. */
export function totalKey(state: ExplorationState, url: Record<string, unknown>): string {
  const { dimensions, metrics, filterGroups } = toDefinition(state, true);
  return JSON.stringify([
    dimensions, metrics, filterGroups, url.period, url.date, url.segment || '',
  ]);
}
