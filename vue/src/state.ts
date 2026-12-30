/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  Catalog, ChartType, ChartView, ExplorationState,
} from './types';
import {
  filterGroupsDefinition, filterParam, matchParam, parseFilterParam,
} from './filterGroups';
import { LABEL_COLUMNS, labelColumns } from './labels';
import { parsePivot } from './pivot';
import { MOST_LIMITS } from './setupLimits';

// the filter rules live in filterGroups.ts; the page imports them here
export {
  isValidFilter, MAX_FILTERS, MAX_FILTER_TEXT, MAX_GROUPS, MAX_PATTERN, NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from './filterGroups';

/** the start: two dimensions together, which Matomo's own reports do not show */
export const DEFAULT_DIMENSIONS = ['channelType', 'deviceType'];
export const DEFAULT_METRICS = ['nb_visits', 'bounce_rate', 'nb_conversions'];
export const LIMIT_OPTIONS = [10, 25, 50, 100, 250, 500, 1000];

/**
 * The row limits one can choose: the fixed ones up to the instance's maximum (the setting maxRows,
 * any whole number from 10 to 1,000), that maximum itself and the given extra ones (the default,
 * the limit set now).
 */
export function limitOptions(maxRows: number, ...extra: number[]): number[] {
  const options = LIMIT_OPTIONS.filter((option) => option <= maxRows);
  [maxRows, ...extra].forEach((limit) => {
    if (limit > 0 && limit <= maxRows && !options.includes(limit)) {
      options.push(limit);
    }
  });
  return options.sort((a, b) => a - b);
}
export const VIEWS: ChartView[] = ['table', 'chart', 'both'];
export const CHART_TYPES: ChartType[] = ['bar', 'trend', 'donut'];

export interface Limits {
  defaultRows: number;
  maxRows: number;
}

function knownIds(value: unknown, known: string[], max: number): string[] {
  const ids: string[] = [];
  String(value || '').split(',').forEach((id) => {
    if (known.includes(id) && !ids.includes(id) && ids.length < max) {
      ids.push(id);
    }
  });
  return ids;
}

/** the all-goals metrics an older link narrowed to one goal with fwdeGoal */
const ALL_GOALS_METRICS = ['nb_conversions', 'conversion_rate', 'revenue'];

/**
 * The hash of a link from before the per-goal metrics with a goal chosen (fwdeGoal=N): the
 * all-goals metrics become goal N's own metrics wherever the hash names metrics (list, sorting,
 * chart, row filter targets), the same numbers. Unchanged when the website no longer has goal N:
 * then the metrics stay "all goals".
 */
function withGoalMetrics(
  hash: Record<string, unknown>,
  metricIds: string[],
): Record<string, unknown> {
  const goal = Number(hash.fwdeGoal);
  if (!Number.isInteger(goal) || goal <= 0 || !metricIds.includes(`goal_${goal}_nb_conversions`)) {
    return hash;
  }
  const map = (id: string) => (ALL_GOALS_METRICS.includes(id) ? `goal_${goal}_${id}` : id);
  const mapped: Record<string, unknown> = { ...hash };
  ['fwdeMetrics', 'fwdeSort', 'fwdeChart'].forEach((key) => {
    if (hash[key]) {
      mapped[key] = String(hash[key]).split(',').map(map).join(',');
    }
  });
  if (hash.fwdeFilters) {
    // groups by "|", an optional "all:"/"any:" prefix, conditions by ";": "target~operator~value"
    mapped.fwdeFilters = String(hash.fwdeFilters).split('|').map((group) => {
      const prefix = (group.match(/^(all|any):/) || [''])[0];
      return prefix + group.substring(prefix.length).split(';').map((condition) => {
        const cut = condition.indexOf('~');
        return cut < 0 ? condition : map(condition.substring(0, cut)) + condition.substring(cut);
      }).join(';');
    }).join('|');
  }
  return mapped;
}

/** The count that fits a dimension's actions, e.g. pageviews for page URLs. */
const KIND_METRICS: Record<string, string> = {
  pageview: 'nb_pageviews',
  event: 'nb_events',
  download: 'nb_downloads',
  outlink: 'nb_outlinks',
  search: 'nb_searches',
};

/**
 * Metrics an exploration starts with when the link names none (e.g. "Open in exploration" of a
 * standard report): the count of the dimension's first action kind and visits; otherwise the
 * general defaults. Metrics the catalog does not have are left out.
 */
export function defaultMetricsFor(dimensionId: string, catalog: Catalog): string[] {
  const dimension = catalog.dimensions.find((d) => d.id === dimensionId);
  const kindMetric = dimension?.kinds.length ? KIND_METRICS[dimension.kinds[0]] : undefined;
  const ids = kindMetric ? [kindMetric, 'nb_visits'] : DEFAULT_METRICS;
  const metricIds = catalog.metrics.map((m) => m.id);
  return ids.filter((id) => metricIds.includes(id));
}

/**
 * Every key toHashParams writes: the page reloads when one of them changes (a key missing here
 * would change the link and nothing else).
 */
export const STATE_HASH_KEYS = [
  'fwdeDims', 'fwdeMetrics', 'fwdeGoal', 'fwdeSort', 'fwdeOrder', 'fwdeLimit', 'fwdeFilters',
  'fwdeView', 'fwdeChart', 'fwdeChartType', 'fwdeMatch', 'fwdePivot', 'fwdePivotLimit', 'fwdeFull',
];

/**
 * A table by date alone is a calendar with every day of the period: no row limit
 * (ExplorationDefinition::listsEveryDay). The usual one would end a year in April.
 */
export function listsEveryDay(state: Pick<ExplorationState, 'dimensions'>): boolean {
  return state.dimensions.length === 1 && state.dimensions[0] === 'date';
}

/** The number of rows a table is cut at. */
export function tableLimit(state: Pick<ExplorationState, 'dimensions' | 'limit'>): number {
  return listsEveryDay(state) ? Infinity : state.limit;
}

/** in a table by one of these alone the reader follows the time */
const IN_TIME_ORDER = ['date', 'hour'];

/**
 * The order of a table nobody has sorted: by its first metric, the largest first; by date or hour
 * alone the oldest first. With more dimensions that would leave only the first days within the row
 * limit.
 */
export function usualOrder(
  dimensions: string[],
  metrics: string[],
): Pick<ExplorationState, 'sort' | 'sortOrder'> {
  return dimensions.length === 1 && IN_TIME_ORDER.includes(dimensions[0])
    ? { sort: LABEL_COLUMNS[0], sortOrder: 'asc' }
    : { sort: metrics[0], sortOrder: 'desc' };
}

/**
 * The order after the dimensions changed from `before` to `after`: the usual one stays the usual
 * one; an order by a dimension goes with it to the column where it is now. When the dimension left,
 * one that took its place keeps the order of that column; else the table gets its usual order.
 */
export function sortFollowsDimensions(
  state: Pick<ExplorationState, 'sort' | 'sortOrder' | 'metrics'>,
  before: string[],
  after: string[],
): Pick<ExplorationState, 'sort' | 'sortOrder'> {
  const { sort, sortOrder, metrics } = state;
  const usual = usualOrder(before, metrics);
  if (sort === usual.sort && sortOrder === usual.sortOrder) {
    return usualOrder(after, metrics);
  }
  const column = LABEL_COLUMNS.indexOf(sort);
  if (column < 0) {
    return { sort, sortOrder };
  }
  const now = after.indexOf(before[column]);
  if (now >= 0) {
    return { sort: LABEL_COLUMNS[now], sortOrder };
  }
  return after[column] && !before.includes(after[column])
    ? { sort, sortOrder }
    : usualOrder(after, metrics);
}

/**
 * The exploration state from the hash parameters; invalid parts fall back to valid values. What
 * only fast data answers stays (MOST_LIMITS): the setup offers less without it, but takes nothing
 * away.
 */
export function parseState(
  rawHash: Record<string, unknown>,
  catalog: Catalog,
  limits: Limits,
): ExplorationState {
  const dimensionIds = catalog.dimensions.map((d) => d.id);
  const metricIds = catalog.metrics.map((m) => m.id);
  const hash = withGoalMetrics(rawHash, metricIds);

  let dimensions = knownIds(hash.fwdeDims, dimensionIds, MOST_LIMITS.dimensions);
  if (!dimensions.length) {
    // the pair is what the bare page starts with; a link that sets something else but no dimension
    // opens with the first one, as it always did
    const bare = !STATE_HASH_KEYS.some((key) => rawHash[key]);
    dimensions = knownIds(
      (bare ? DEFAULT_DIMENSIONS : DEFAULT_DIMENSIONS.slice(0, 1)).join(','),
      dimensionIds,
      MOST_LIMITS.dimensions,
    );
    if (!dimensions.length && dimensionIds.length) {
      dimensions = [dimensionIds[0]];
    }
  }
  let metrics = knownIds(hash.fwdeMetrics, metricIds, MOST_LIMITS.metrics);
  if (!metrics.length) {
    metrics = defaultMetricsFor(dimensions[0] || '', catalog);
  }

  const view = String(hash.fwdeView) as ChartView;
  const limit = Number(hash.fwdeLimit);
  const sortColumns = [...metrics, ...labelColumns(dimensions.length)];
  const sort = String(hash.fwdeSort || '');
  const usual = usualOrder(dimensions, metrics);
  const inTimeOrder = !sortColumns.includes(sort) && usual.sortOrder === 'asc';

  return {
    dimensions,
    metrics,
    sort: sortColumns.includes(sort) ? sort : usual.sort,
    sortOrder: inTimeOrder || hash.fwdeOrder === 'asc' ? 'asc' : 'desc',
    limit: limitOptions(limits.maxRows, limits.defaultRows).includes(limit)
      ? limit
      : limits.defaultRows,
    ...parseFilterParam(hash.fwdeFilters, hash.fwdeMatch, dimensions, metrics, dimensionIds),
    view: VIEWS.includes(view) ? view : null,
    chartMetric: metrics.includes(String(hash.fwdeChart)) ? String(hash.fwdeChart) : null,
    chartType: CHART_TYPES.includes(hash.fwdeChartType as ChartType)
      ? hash.fwdeChartType as ChartType
      : null,
    ...parsePivot(hash.fwdePivot, hash.fwdePivotLimit, dimensions, metrics.length, catalog),
    fullValues: hash.fwdeFull === '1',
  };
}

/**
 * All parameters, empty ones too: the hash is merged, so an omitted parameter would keep its old
 * value.
 */
export function toHashParams(state: ExplorationState): Record<string, string> {
  return {
    fwdeDims: state.dimensions.join(','),
    fwdeMetrics: state.metrics.join(','),
    // the older goal choice: always cleared, the goal's own metrics replace it
    fwdeGoal: '',
    fwdeSort: state.sort,
    fwdeOrder: state.sortOrder,
    fwdeLimit: String(state.limit),
    fwdeFilters: filterParam(state.filters, state.groupMatch),
    fwdeView: state.view || '',
    fwdeChart: state.chartMetric || '',
    fwdeChartType: state.chartType || '',
    fwdeMatch: matchParam(state.filters, state.match),
    fwdePivot: state.pivot || '',
    fwdePivotLimit: state.pivot ? String(state.pivotLimit) : '',
    fwdeFull: state.fullValues ? '1' : '',
  };
}

/**
 * The definition for FeinwerkDataExploration.getExploration. While Matomo compares segments or
 * periods the pivot stays in the state but is not sent (pivot and comparison are exclusive, the
 * comparison wins).
 */
export function toDefinition(state: ExplorationState, comparing = false): Record<string, unknown> {
  const definition: Record<string, unknown> = {
    dimensions: state.dimensions,
    metrics: state.metrics,
    sort: state.sort,
    sortOrder: state.sortOrder,
  };
  if (!listsEveryDay(state)) {
    definition.limit = state.limit;
  }
  const filterGroups = filterGroupsDefinition(state);
  if (filterGroups) {
    definition.filterGroups = filterGroups;
  }
  if (state.pivot && !comparing) {
    definition.pivot = { dimension: state.pivot, limit: state.pivotLimit };
  }
  return definition;
}
