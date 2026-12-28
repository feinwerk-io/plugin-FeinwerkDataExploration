/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { ExplorationState, FilterMatch, RowFilter } from './types';
import { ResultRow } from './api';
import {
  groupsOf, MAX_FILTER_TEXT, MAX_GROUPS,
} from './filterGroups';
import { LABEL_COLUMNS, STORED_VALUES } from './labels';
import { LIVE_LIMITS } from './setupLimits';

/**
 * The value a filter on the row's dimension matches: the stored value the API sends for
 * dimensions filtered on it (the label is URL- and HTML-decoded), else the label.
 */
function filterValue(row: ResultRow, index: number): string {
  const stored = row[STORED_VALUES[index]];
  if (stored !== undefined && stored !== null) {
    return String(stored);
  }
  return String(row[LABEL_COLUMNS[index]]);
}

/** The label columns the row has, in order: one per row dimension. */
function rowLabelIndexes(row: ResultRow, dimensionCount: number): number[] {
  return LABEL_COLUMNS.map((_, i) => i)
    .filter((i) => i === 0 || (i < dimensionCount && row[LABEL_COLUMNS[i]] !== undefined));
}

/** the label columns the API marks as without a value ("… not defined") */
export function emptyLabels(row: ResultRow): string[] {
  const marked = (row as unknown as { fwde_empty_labels?: unknown }).fwde_empty_labels;
  return Array.isArray(marked) ? marked.map(String) : [];
}

/**
 * The row's dimension values as "equals" conditions of the given group; a column without a value
 * as "is empty".
 */
function rowConditions(state: ExplorationState, row: ResultRow, group: number): RowFilter[] {
  const empty = emptyLabels(row);
  return rowLabelIndexes(row, state.dimensions.length).map((i): RowFilter => (
    empty.includes(LABEL_COLUMNS[i])
      ? {
        target: LABEL_COLUMNS[i], operator: 'empty', value: '', group,
      }
      : {
        target: LABEL_COLUMNS[i], operator: 'equals', value: filterValue(row, i), group,
      }
  ));
}

/**
 * The conditions of one "all" list after "filter to this row": the row's dimension values as
 * "equals" conditions, in place of conditions on the same columns; the oldest give way at the
 * limit (`maxFilters`: how many the setup offers).
 */
export function filtersForRow(
  state: ExplorationState,
  row: ResultRow,
  maxFilters = LIVE_LIMITS.filters,
): RowFilter[] {
  const added = rowConditions(state, row, 0);
  const targets = added.map((f) => f.target);
  const kept = state.filters
    .filter((f) => !targets.includes(f.target))
    .map((f) => ({ ...f, group: 0 }));
  return [...kept, ...added].slice(-maxFilters);
}

/**
 * The filters after "filter to this value" or "break down": one "all"
 * list (or one condition) takes the row in (filtersForRow); with groups joined by "all", or one
 * "any" group, the row becomes a group of its own: "(A or B) and the row"; with groups joined by
 * "any", or when a new group would pass the limits, the row's conditions replace the filters
 * (another group would widen the table).
 */
export function rowFilterState(
  state: ExplorationState,
  row: ResultRow,
  maxFilters = LIVE_LIMITS.filters,
): { filters: RowFilter[], groupMatch: FilterMatch[], match: FilterMatch } {
  const groups = groupsOf(state.filters, state.groupMatch);
  const oneList = groups.length === 1
    && (groups[0].match === 'all' || groups[0].filters.length < 2);
  if (groups.length === 0 || oneList) {
    return { filters: filtersForRow(state, row, maxFilters), groupMatch: ['all'], match: 'all' };
  }
  const added = rowConditions(state, row, groups.length);
  const fits = groups.length < MAX_GROUPS && state.filters.length + added.length <= maxFilters;
  if (state.match === 'all' && fits) {
    // the groups renumbered in order, the row's group after them
    const filters = groups.flatMap((group, i) => group.filters.map((f) => ({ ...f, group: i })));
    return {
      filters: [...filters, ...added],
      groupMatch: [...groups.map((group) => group.match), 'all'],
      match: 'all',
    };
  }
  return { filters: rowConditions(state, row, 0), groupMatch: ['all'], match: 'all' };
}

/**
 * Whether "filter to this value" can select the row: not a value longer than a filter takes. A row
 * without a value ("… not defined") is selected by "is empty" on its empty columns;
 * without the API's list of those columns (an older answer) it cannot.
 */
export function canFilterTo(row: ResultRow): boolean {
  const empty = emptyLabels(row);
  if (row.fwde_no_value && empty.length === 0) {
    return false;
  }
  const values = rowLabelIndexes(row, LABEL_COLUMNS.length)
    .filter((i) => !empty.includes(LABEL_COLUMNS[i]))
    .map((i) => filterValue(row, i));
  return values.every((value) => value.length <= MAX_FILTER_TEXT);
}

/**
 * The visits of a row within the page's segment as Matomo's visits log takes them, or null when
 * the row has no segment. One segment for both, or the row's beside the page's where one action
 * cannot match both (fwde_whole_visits).
 */
export function visitsLogRequest(
  pageSegment: string,
  row: ResultRow,
): { segment: string, params: Record<string, string> }|null {
  const rowSegment = row.segment ? String(row.segment) : '';
  if (!rowSegment) {
    return null;
  }
  if (pageSegment && row.fwde_whole_visits) {
    return { segment: pageSegment, params: { intersectSegment: rowSegment } };
  }
  return { segment: pageSegment ? `${pageSegment};${rowSegment}` : rowSegment, params: {} };
}

/**
 * Why the visits log cannot show a row's visits (a translation key without the plugin's name), or
 * '' when it can.
 *
 * @param logEnabled the website has a visits log
 * @param logTakesRow it takes the row's segment beside the page's (since Matomo 6)
 */
export function visitsReason(
  row: ResultRow,
  logEnabled: boolean,
  logTakesRow: boolean,
): string {
  if (!logEnabled) {
    return 'VisitsLogDisabled';
  }
  if (!row.segment) {
    return 'NoVisitsForRow';
  }
  return row.fwde_whole_visits && !logTakesRow ? 'NoVisitsWithSegment' : '';
}
