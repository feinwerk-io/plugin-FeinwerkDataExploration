/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { ExplorationState, RowFilter } from './types';
import { filterDimension, NUMBER_OPERATORS } from './filterGroups';
import { LABEL_COLUMNS } from './labels';

/** How much an exploration may hold: what the setup offers. */
export interface SetupLimits {
  dimensions: number;
  metrics: number;
  /** conditions in all groups together */
  filters: number;
  /** conditions on dimensions the table does not show */
  hidden: boolean;
  /** nobody knows yet whether fast data offers more: a setup beyond them is not called too large */
  unsure?: boolean;
}

/** What Matomo's own tables answer (ExplorationDefinition::LIVE_* in PHP). */
export const LIVE_LIMITS: SetupLimits = {
  dimensions: 3, metrics: 10, filters: 10, hidden: false,
};

/**
 * The most any exploration holds, answered from fast data only (ExplorationDefinition::MAX_*). A
 * link and a saved exploration keep all of it, also while there is no fast data: the server then
 * says what is needed, nothing goes lost.
 */
export const MOST_LIMITS: SetupLimits = {
  dimensions: 5, metrics: 20, filters: 20, hidden: true,
};

/** Whether the website has fast data and what an exploration may hold (API getFastData). */
export interface FastDataInfo {
  active: boolean;
  /** everything Matomo recorded up to this time (UTC, ISO 8601) is in it */
  asOf: string|null;
  /** the oldest day it holds (UTC, YYYY-MM-DD) */
  firstDay: string|null;
  /** that is all raw data of the website */
  complete: boolean;
  maxDimensions: number;
  maxMetrics: number;
  maxFilters: number;
}

/** What the setup offers: more only while the website's fast data can be asked. */
export function setupLimits(fast: FastDataInfo|null): SetupLimits {
  if (!fast || !fast.active) {
    return LIVE_LIMITS;
  }
  return {
    dimensions: fast.maxDimensions,
    metrics: fast.maxMetrics,
    filters: fast.maxFilters,
    hidden: true,
  };
}

/**
 * Whether only fast data can answer the setup, as the server decides it
 * (ExplorationDefinition::needsFastData).
 */
export function needsFastData(
  state: Pick<ExplorationState, 'dimensions'|'metrics'|'filters'>,
): boolean {
  return state.dimensions.length > LIVE_LIMITS.dimensions
    || state.metrics.length > LIVE_LIMITS.metrics
    || state.filters.length > LIVE_LIMITS.filters
    || state.filters.some((filter) => !NUMBER_OPERATORS.includes(filter.operator)
      && !LABEL_COLUMNS.includes(filter.target));
}

/** What a table that needs no fast data goes without, by id. */
export interface LeftOut {
  dimensions: string[];
  metrics: string[];
  /** the dimensions and metrics no condition is left on, and how many there were */
  conditionsOn: [string, number][];
  /** all conditions that go, the last ones too */
  conditions: number;
  /** of these the last ones, beyond the number of conditions Matomo's own tables take */
  last: number;
}

/** A setup Matomo's own tables answer, and what it goes without. */
export interface LiveSetup {
  change: Pick<ExplorationState, 'dimensions'|'metrics'|'filters'>
    & Partial<Pick<ExplorationState, 'sort'|'sortOrder'>>;
  left: LeftOut;
}

/**
 * The setup without what only fast data answers, null where it needs none: its first dimensions
 * and metrics (LIVE_LIMITS), and its first conditions on what the table then shows. Sorted by a
 * metric that goes, it begins with the most of the first one.
 */
export function liveSetup(
  state: Pick<ExplorationState, 'dimensions'|'metrics'|'filters'|'sort'>,
): LiveSetup|null {
  if (!needsFastData(state)) {
    return null;
  }
  const dimensions = state.dimensions.slice(0, LIVE_LIMITS.dimensions);
  const metrics = state.metrics.slice(0, LIVE_LIMITS.metrics);
  const isShown = (filter: RowFilter) => {
    const column = LABEL_COLUMNS.indexOf(filter.target);
    return column < 0 ? metrics.includes(filter.target) : column < dimensions.length;
  };
  const shown = state.filters.filter(isShown);
  const filters = shown.slice(0, LIVE_LIMITS.filters);
  const conditionsOn = new Map<string, number>();
  state.filters.filter((filter) => !isShown(filter)).forEach((filter) => {
    const id = filterDimension(filter.target, state.dimensions);
    conditionsOn.set(id, (conditionsOn.get(id) || 0) + 1);
  });
  const sortGoes = state.metrics.includes(state.sort) && !metrics.includes(state.sort);
  return {
    change: {
      dimensions, metrics, filters, ...(sortGoes ? { sort: metrics[0], sortOrder: 'desc' } : {}),
    },
    left: {
      dimensions: state.dimensions.slice(dimensions.length),
      metrics: state.metrics.slice(metrics.length),
      conditionsOn: Array.from(conditionsOn),
      conditions: state.filters.length - filters.length,
      last: shown.length - filters.length,
    },
  };
}
