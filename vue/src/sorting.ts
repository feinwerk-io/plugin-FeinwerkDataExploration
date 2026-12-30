/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { TIME_DIMENSIONS } from './chart';
import { LABEL_COLUMNS } from './labels';
import { ExplorationState } from './types';

type Row = Record<string, unknown>;

/** A sorted copy, by the visible label: case-insensitive, numbers in natural order. */
export function sortByLabel<T extends Row>(
  rows: T[],
  column: string,
  order: 'asc'|'desc',
  locale?: string,
): T[] {
  const direction = order === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => direction * String(a[column] ?? '').localeCompare(
    String(b[column] ?? ''),
    locale,
    { numeric: true, sensitivity: 'base' },
  ));
}

/**
 * The database sorts dimensions by the stored value (e.g. browser codes). When every row is there,
 * the browser sorts by the label users see.
 */
export function shouldSortClientSide(rowCount: number, limit: number, sortColumn: string): boolean {
  return LABEL_COLUMNS.includes(sortColumn) && rowCount < limit;
}

/**
 * The rows as a table shows them: by the label users see where the browser sorts, else as the
 * server sent them. Days, hours and weekdays always as sent, in the order of time: as words
 * "1 PM" comes before "2 AM" and Friday before Monday.
 */
export function rowsInOrder<T extends Row>(
  rows: T[],
  state: Pick<ExplorationState, 'dimensions'|'sort'|'sortOrder'>,
  limit: number,
  locale?: string,
): T[] {
  const { dimensions, sort, sortOrder } = state;
  const inTime = TIME_DIMENSIONS.includes(dimensions[LABEL_COLUMNS.indexOf(sort)]);
  return !inTime && shouldSortClientSide(rows.length, limit, sort)
    ? sortByLabel(rows, sort, sortOrder, locale)
    : rows;
}
