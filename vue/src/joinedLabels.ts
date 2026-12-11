/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { characters } from './cellBars';
import { LABEL_JOIN, NARROW_WIDTH } from './labels';
import { opensOnClick, valueCellKey } from './valueCut';

/** the dot after a value in the joined column, kept inside the value's element */
export const JOIN_DOT = `\u00a0${LABEL_JOIN.trim()}`;

/** the join shown in the joined heading: the line may break after the dot, never before it */
export const JOIN_SHOWN = `${JOIN_DOT} `;

/**
 * A value shown whole, split where it may wrap, with its last character (as a reader sees it)
 * apart: the dot after the value is glued to that character, since a long value may otherwise
 * wrap anywhere, also right before the dot.
 */
export function glueLast(parts: string[]): [string[], string] {
  const last = characters(parts[parts.length - 1] ?? '');
  const end = last.pop() ?? '';
  const rest = parts.slice(0, -1);
  return [last.length ? [...rest, last.join('')] : rest, end];
}

/**
 * The heading of the joined column in two lines, as its cells show the values: the first
 * dimension's name, then the others' names with dots between them. A name never breaks and the
 * second line wraps only after a dot, so the heading never sets the column's width.
 */
export function joinedHeading(names: string[]): [string, string] {
  const whole = names.map((name) => name.replace(/ /g, '\u00a0'));
  return [whole[0] ?? '', whole.slice(1).join(JOIN_SHOWN)];
}

/** whether a table is as narrow as a phone's (measured, not 0) */
export function onPhone(boxWidth: number): boolean {
  return boxWidth > 0 && boxWidth < NARROW_WIDTH;
}

/**
 * Whether a table shows the dimensions of a row in one column, joined as the chart joins them: on
 * a table narrower than NARROW_WIDTH (a phone) with more than one dimension, so a whole metric
 * column stays in view beside them. Not before the table's width is known (0): a table starts with
 * a column per dimension.
 */
export function joinsDimensions(boxWidth: number, dimensions: number): boolean {
  return dimensions > 1 && onPhone(boxWidth);
}

/**
 * The dimension the joined heading sorts by: the one the table is sorted by (a click turns its
 * order round, as on its own heading), else the first.
 */
export function joinedSortKey(sort: string, dimensionKeys: string[]): string {
  return dimensionKeys.includes(sort) ? sort : dimensionKeys[0];
}

/**
 * The open values after a tap on a dimension cell showing the values of keys (one, or every
 * dimension of the row in the joined column): its long values open, or all shorten again when
 * one of them is open. shown: the row as the cell shows it (paths of URLs whose host the heading
 * names), which decides what is long; the opened cells are keyed by the row itself.
 */
export function toggleOpened(
  opened: Record<string, boolean>,
  row: Record<string, unknown>,
  dimensionKeys: string[],
  keys: string[],
  shown: Record<string, unknown> = row,
): Record<string, boolean> {
  const cells = keys.filter((key) => opensOnClick(shown[key]))
    .map((key) => valueCellKey(row, dimensionKeys, key));
  const open = !cells.some((cell) => opened[cell]);
  const next = { ...opened };
  cells.forEach((cell) => { next[cell] = open; });
  return next;
}
