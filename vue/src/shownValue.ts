/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { ResultRow } from './api';
import { headAndTail } from './cellBars';
import { formatTableDay } from './format';
import { LABEL_COLUMNS } from './labels';
import { emptyLabels } from './rows';
import { ExplorationState } from './types';
import { withoutHost } from './urlHost';

/** How the tables and the chart write the values of the rows; the rows keep them as they are. */
export interface ShownAs {
  /** the host all values of a URL column share, which its heading names */
  hosts?: Record<string, string>;
  /** in place of "Campaign name not defined", which was cut in its middle; '' keeps it whole */
  notDefined?: string;
  /** the label columns that hold days, written in this language as on the chart's axis */
  days?: string[];
  language?: string;
}

/** the label columns of the state's rows that hold days */
export function dayColumns(state: ExplorationState): string[] {
  return LABEL_COLUMNS.filter((_, i) => state.dimensions[i] === 'date');
}

/** a row's value as its cell shows it */
export function shownValue(row: Record<string, unknown>, column: string, as: ShownAs): unknown {
  const value = row[column];
  if (as.notDefined && emptyLabels(row as ResultRow).includes(column)
    && headAndTail(String(value))[1] !== '') {
    return as.notDefined;
  }
  if (as.days?.includes(column)) {
    return formatTableDay(String(value), as.language || '');
  }
  return withoutHost(value, as.hosts?.[column]);
}

/**
 * Whether a missing value's name stands shortened in one of the columns: only the title and "Show
 * full values" tell it whole.
 */
export function anyNotDefinedShort(
  rows: Record<string, unknown>[],
  columns: string[],
  as: ShownAs,
): boolean {
  return !!as.notDefined && rows.some((row) => columns.some((column) => row[column] !== undefined
    && row[column] !== as.notDefined && shownValue(row, column, as) === as.notDefined));
}

/**
 * The rows as their cells show them. Widths, cuts and taps judge these; titles, filters, segments
 * and exports keep reading the rows themselves.
 */
export function shownRows<T extends Record<string, unknown>>(rows: T[], as: ShownAs): T[] {
  return rows.map((row) => {
    const shown: Record<string, unknown> = { ...row };
    LABEL_COLUMNS.filter((column) => row[column] !== undefined).forEach((column) => {
      shown[column] = shownValue(row, column, as);
    });
    return shown as T;
  });
}
