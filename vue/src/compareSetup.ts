/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { StoreComparison } from './comparison';
import { asList } from './rawCoverage';

export type CompareKind = 'segment'|'period';

export interface ChosenComparison {
  kind: CompareKind;
  /** its place in Matomo's list, where 0 is the page's own segment or period */
  index: number;
  title: string;
}

/** what opens Matomo's segment list and its calendar, as Matomo's own keyboard shortcuts do */
const OPENERS: Record<CompareKind, string> = {
  segment: '.segmentListContainer .segmentationContainer .title',
  period: '#periodString .title',
};

/**
 * What the user compares with, in Matomo's order: the segments, then the periods, both without the
 * page's own. A segment Matomo has no name for (unknownTitle) is named by its definition.
 */
export function chosenComparisons(
  segments: StoreComparison[],
  periods: StoreComparison[],
  unknownTitle: string,
): ChosenComparison[] {
  const chosen = (kind: CompareKind, list: StoreComparison[]) => list
    .map((entry, index) => ({
      kind,
      index,
      title: entry.title === unknownTitle ? entry.params.segment || entry.title : entry.title,
    }))
    .slice(1);
  return [...chosen('segment', segments), ...chosen('period', periods)];
}

/** Matomo's URL parameters without one compared period (Matomo's list removes segments only). */
export function withoutPeriod(
  hash: Record<string, unknown>,
  index: number,
): Record<string, unknown> {
  // the page's own period is no entry of the parameters
  const others = (value: unknown) => asList(value).filter((entry, i) => i !== index - 1);
  return {
    ...hash,
    comparePeriods: others(hash.comparePeriods),
    compareDates: others(hash.compareDates),
  };
}

export function selectorOpener(kind: CompareKind): HTMLElement|null {
  return document.querySelector<HTMLElement>(OPENERS[kind]);
}

/** The selector that is open: the user is choosing in it. */
export function openedSelector(): CompareKind|null {
  const kinds: CompareKind[] = ['segment', 'period'];
  return kinds.find((kind) => !!selectorOpener(kind)?.closest('.expanded')) || null;
}

/**
 * What Matomo's segment list offers to compare; 'some' too while Matomo has not drawn it, or while
 * a search in it leaves segments out.
 */
export function savedSegments(): 'some'|'none'|'none-create' {
  const search = document.querySelector<HTMLInputElement>(
    '.segmentListContainer .segmentFilterContainer input',
  );
  if (search && search.value) {
    return 'some';
  }
  const items = [...document.querySelectorAll('.segmentListContainer .segmentList li[data-idsegment]')];
  if (!items.length || items.some((item) => item.getAttribute('data-idsegment'))) {
    return 'some';
  }
  return document.querySelector('.segmentListContainer .add_new_segment') ? 'none-create' : 'none';
}

/**
 * The way back into the setup: Matomo draws the whole page again when a comparison comes or goes,
 * so the block that caused it is gone, and with it the focus and the setup open on a narrow screen.
 */
export interface WayBack {
  /** where the removed comparison stood in the list, -1 when a selector was opened to add one */
  removed: number;
  kind: CompareKind;
  setupOpen: boolean;
}

/** How long the way back waits for the new page: a page left meanwhile gets nothing later. */
const WAIT_MS = 30000;

let left: WayBack & { compared: string, until: number }|null = null;

function compared(hash: Record<string, unknown>): string {
  return JSON.stringify([hash.compareSegments, hash.comparePeriods, hash.compareDates].map(asList));
}

export function rememberWayBack(way: WayBack, hash: Record<string, unknown>): void {
  left = { ...way, compared: compared(hash), until: Infinity };
}

export function forgetWayBack(): void {
  left = null;
}

/** The block goes: without another comparison in the address the user went elsewhere. */
export function blockGone(hash: Record<string, unknown>): void {
  if (left && left.compared === compared(hash)) {
    left = null;
  } else if (left) {
    left.until = Date.now() + WAIT_MS;
  }
}

function wayBack(hash: Record<string, unknown>): WayBack|null {
  return left && left.compared !== compared(hash) && Date.now() < left.until ? left : null;
}

/** Whether the page drawn again shows the setup, as it was when the comparison came or went. */
export function comesBackOpen(hash: Record<string, unknown>): boolean {
  const way = wayBack(hash);
  return !!way && way.setupOpen;
}

/** The way back for the block drawn again, once. */
export function takeWayBack(hash: Record<string, unknown>): WayBack|null {
  const way = wayBack(hash);
  left = null;
  return way;
}

export function focusIsNowhere(): boolean {
  return !document.activeElement || document.activeElement === document.body;
}

/** Whether the focus is nowhere, or still in the selector of Matomo the comparison came from. */
export function focusIsFree(): boolean {
  return focusIsNowhere()
    || !!document.activeElement?.closest('.segmentListContainer, #periodString');
}

/**
 * Opens Matomo's selector and moves the focus there, wherever the page is scrolled to: the calendar
 * down to its "Compare to". One that is open stays open (its title would close it), and a focus the
 * calendar moved to its days stays.
 */
export function openSelector(kind: CompareKind): void {
  const opener = selectorOpener(kind);
  if (opener) {
    if (!opener.closest('.expanded')) {
      opener.click();
    }
    const panel = opener.closest('.expanded');
    if (!panel || !panel.contains(document.activeElement)) {
      opener.focus();
    }
    const compareTo = kind === 'period' ? document.getElementById('comparePeriodTo') : null;
    const target = compareTo || opener;
    if (target.scrollIntoView) {
      target.scrollIntoView({ block: 'center' });
    }
  }
}
