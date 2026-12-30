/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import { NARROW_WIDTH } from './labels';

/** The sides of a horizontally scrolled box that hide content (the table's edge shadows). */
export interface ScrollEdges {
  left: boolean;
  right: boolean;
}

/**
 * Which sides of a box hide content, from its scroll position and widths (pixels). A pixel of
 * rounding counts as nothing hidden, so a table that just fits shows no shadow.
 */
export function scrollEdges(
  scrollLeft: number,
  clientWidth: number,
  scrollWidth: number,
): ScrollEdges {
  const hidden = scrollWidth - clientWidth;
  if (hidden <= 1) {
    return { left: false, right: false };
  }
  return { left: scrollLeft > 1, right: scrollLeft < hidden - 1 };
}

/** What the table scroller reports: is the table wider than its box, and widths (px). */
export interface TableLayout {
  overflow: boolean;
  /** the box */
  width: number;
  /** all dimension columns together */
  dimensions?: number;
  /** the first number column */
  number?: number;
}

/** up to this many dimensions always have a column of their own beside the numbers */
const OWN_COLUMNS = 3;

/** Whether an exploration has so many dimensions that their columns can crowd out the numbers. */
export function mayCrowd(dimensions: number): boolean {
  return dimensions > OWN_COLUMNS;
}

/**
 * Whether the dimensions of a row share one column because their own columns leave no room for one
 * whole number column beside them (four and five dimensions only). They keep sharing it until the
 * box gets wider, then their own columns are tried again, so the two never alternate.
 */
export function crowdedAfter(
  crowded: boolean,
  dimensions: number,
  layout: TableLayout,
  lastWidth: number,
): boolean {
  if (!mayCrowd(dimensions)) {
    return false;
  }
  if (crowded) {
    return layout.width <= lastWidth + 1;
  }
  return layout.overflow && (layout.dimensions || 0) + (layout.number || 0) > layout.width;
}

/**
 * Whether a table with two dimensions shows its first one at its natural width (as wide as its
 * longest value, so the second sits right next to it and takes the free width)
 * or lets long values shrink (the look when room is short). A table that does not fit in natural
 * width shrinks; one that shrank tries the natural width again only when its box gets wider, so
 * the two never alternate.
 */
export function roomyAfter(
  roomy: boolean,
  natural: boolean,
  layout: TableLayout,
  lastWidth: number,
): boolean {
  if (layout.overflow && natural) {
    return false;
  }
  if (!roomy && layout.width > lastWidth + 1) {
    return true;
  }
  return roomy;
}

/**
 * Whether the headings of the number columns take several lines: once the table still scrolls
 * sideways after its other means (isSettled: this layout made neither the first dimension shrink
 * nor the dimensions share a column). They keep their lines until the box gets wider, then one line
 * is tried again, so the two never alternate.
 */
export function wrapsAfter(
  wraps: boolean,
  isSettled: boolean,
  layout: TableLayout,
  lastWidth: number,
): boolean {
  if (wraps) {
    return layout.width <= lastWidth + 1;
  }
  return isSettled && layout.overflow;
}

/** The leading dimension columns that stay in view while a wide table scrolls sideways. */
export interface StickyColumns {
  /** how many of the leading dimension columns stay (0 to 3) */
  count: number;
  /** each kept column's distance from the box's left edge (px) */
  lefts: number[];
  /** the kept columns' width together (px): the left edge shadow starts after them */
  width: number;
}

/** the kept dimension columns take at most this share of the box */
const STICKY_SHARE = 0.6;

/**
 * Which leading dimension columns stay in view while the table scrolls sideways (as Matomo keeps
 * a report's label column): as many as fit into 60 % of the box and still leave `room` beside
 * them (the widest number column, or the last one with the row menu after it), so every number
 * can be read whole next to its row's values. None while the table fits, and none when the first
 * one alone is too wide.
 */
export function stickyColumns(
  dimensionWidths: number[],
  room: number,
  boxWidth: number,
  overflow: boolean,
): StickyColumns {
  const lefts: number[] = [];
  let width = 0;
  if (overflow) {
    for (let i = 0; i < dimensionWidths.length; i += 1) {
      const next = width + dimensionWidths[i];
      if (next > boxWidth * STICKY_SHARE || next + room > boxWidth) {
        break;
      }
      lefts.push(width);
      width = next;
    }
  }
  return { count: lefts.length, lefts, width };
}

/** What decides whether the row menu stays in view: widths (px) of a table's columns. */
export interface MenuColumns {
  /** the dimension columns that stay in view, together */
  kept: number;
  /** all dimension columns together */
  dimensions: number;
  /** each number column, in their order */
  numbers: number[];
  menu: number;
  /** the empty space between a number and the right edge of its cell */
  blank?: number;
}

/**
 * Whether the row menu's column stays at the right edge while the table scrolls sideways: where the
 * kept dimension columns still leave room for the widest number column beside it, and where it
 * covers no number that the table shows whole before it is scrolled: neither the last ones, when
 * only the menu is out of view, nor the first ones beside dimensions that scroll along. On a phone,
 * which shows two or three numbers, it covers none of them; a wide page shows many, and the one at
 * its edge scrolls into view like those behind it.
 *
 * @param hidden how much wider the table is than its box
 */
export function menuStays(columns: MenuColumns, boxWidth: number, hidden: number): boolean {
  const {
    kept, menu, numbers, blank = 0,
  } = columns;
  if (menu <= 0 || hidden <= menu + 1 || kept + Math.max(0, ...numbers) + menu > boxWidth) {
    return false;
  }
  let end = columns.dimensions;
  const ends = numbers.map((width) => {
    end += width;
    return end;
  });
  return (boxWidth < NARROW_WIDTH ? ends : ends.slice(0, 1))
    .every((one) => one + menu <= boxWidth || one - blank > boxWidth);
}

/**
 * How far to scroll a wide table so a control that got the keyboard's focus stands between the
 * columns that stay in view, not under them; one wider than that room starts at its left end.
 */
export function focusShift(
  control: { left: number, right: number },
  room: { left: number, right: number },
): number {
  if (control.left < room.left || control.right - control.left > room.right - room.left) {
    return control.left - room.left;
  }
  return Math.max(0, control.right - room.right);
}
