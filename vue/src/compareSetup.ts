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

export interface SavedSegment {
  definition: string;
  name: string;
}

function decoded(definition: string): string {
  try {
    return decodeURIComponent(definition);
  } catch (e) {
    return definition;
  }
}

/**
 * The saved segments as Matomo lists them on the page ("All visits" first, with an empty
 * definition): its names, its order, only what the user may see. Two with the same definition would
 * be the same column: only the first one. Empty while there is none, or while a search in Matomo's
 * list leaves some out.
 */
export function listedSegments(): SavedSegment[] {
  const search = document.querySelector<HTMLInputElement>(
    '.segmentListContainer .segmentFilterContainer input',
  );
  if (search && search.value) {
    return [];
  }
  const items = document.querySelectorAll('.segmentListContainer .segmentList li[data-definition]');
  const seen = new Set<string>();
  const listed = Array.from(items).map((item) => ({
    definition: item.getAttribute('data-definition') || '',
    name: (item.querySelector('.segname')?.textContent || '').trim(),
  })).filter((segment) => {
    const known = seen.has(decoded(segment.definition));
    if (segment.name !== '') {
      seen.add(decoded(segment.definition));
    }
    return segment.name !== '' && !known;
  });
  return listed.some((segment) => segment.definition !== '') ? listed : [];
}

/** Whether Matomo compares as many segments as it can, the page's own one included. */
export function atSegmentLimit(count: number): boolean {
  const { piwik } = window as { piwik?: { config?: Record<string, unknown> } };
  const besides = Number(piwik?.config?.data_comparison_segment_limit);
  return Number.isFinite(besides) && count > besides;
}

/** The place of a segment in Matomo's comparison list, -1 for one that is not in it. */
export function placeOfSegment(definition: string, segments: StoreComparison[]): number {
  // Matomo keeps a definition as it came, encoded or not
  return segments.findIndex((entry) => decoded(entry.params.segment || '') === decoded(definition));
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
  /** the segment ticked or taken out in the block's own list: the user goes on in that list */
  listed?: string;
  /** where that segment stood in the window */
  top?: number;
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

/** The compared periods of the address as they stand there; everything else in it may change. */
function comparedPeriods(): string {
  return window.location.hash.split(/[?&]/)
    .filter((part) => /^compare(Periods|Dates)/.test(part)).join('&');
}

/**
 * Ticks the calendar's "Compare to", so that only the choice and Apply are left. A calendar closed
 * without Apply gets its box back: the tick would stay, and the next period chosen there would
 * bring a comparison nobody asked for.
 */
function tickCompareTo(box: HTMLInputElement, opener: HTMLElement): void {
  if (box.checked || box.disabled) {
    return;
  }
  // a click, as Matomo hears of the change only then
  box.click();
  const panel = opener.closest('.expanded');
  if (!panel) {
    return;
  }
  const before = comparedPeriods();
  const closed = new MutationObserver(() => {
    if (panel.classList.contains('expanded')) {
      return;
    }
    closed.disconnect();
    // Apply closes the calendar and writes the comparison into the address in the same step
    if (box.checked && comparedPeriods() === before) {
      box.click();
    }
  });
  closed.observe(panel, { attributes: true, attributeFilter: ['class'] });
}

/**
 * Opens Matomo's selector and moves the focus there, wherever the page is scrolled to: the calendar
 * down to its "Compare to", ticked. One that is open stays open (its title would close it).
 */
export function openSelector(kind: CompareKind): void {
  const opener = selectorOpener(kind);
  if (!opener) {
    return;
  }
  if (!opener.closest('.expanded')) {
    opener.click();
  }
  const box = kind === 'period'
    ? document.getElementById('comparePeriodTo') as HTMLInputElement|null : null;
  if (box) {
    tickCompareTo(box, opener);
    box.focus({ preventScroll: true });
  } else {
    // a focus the selector moved inside stays
    const panel = opener.closest('.expanded');
    if (!panel || !panel.contains(document.activeElement)) {
      opener.focus();
    }
  }
  const target = box || opener;
  if (target.scrollIntoView) {
    target.scrollIntoView({ block: 'center' });
  }
}
