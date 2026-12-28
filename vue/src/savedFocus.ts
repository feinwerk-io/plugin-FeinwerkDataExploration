/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Where the focus goes once a saved exploration or another period is open: Matomo draws the whole
 * page anew for another segment or period, so the element that had the focus is gone.
 */
export type SavedFocus = 'result'|'list'|'setup';

/** How long it waits for the new page: a page left meanwhile takes no focus later. */
const WAIT_MS = 30000;

let asked: { focus: SavedFocus, until: number }|null = null;

function decoded(definition: string): string {
  try {
    return decodeURIComponent(definition);
  } catch (e) {
    return definition;
  }
}

/** Remembers the focus for the page that Matomo is about to draw. */
export function rememberFocus(focus: SavedFocus): void {
  asked = { focus, until: Date.now() + WAIT_MS };
}

/** Remembers the focus where the segment changes; with the same one the page stays as it is. */
export function rememberSavedFocus(focus: SavedFocus, before: unknown, after: string): void {
  asked = null;
  if (decoded(typeof before === 'string' ? before : '') !== decoded(after)) {
    rememberFocus(focus);
  }
}

/** The focus the page drawn anew owes the user, once. */
export function takeSavedFocus(): SavedFocus|null {
  const focus = asked && Date.now() < asked.until ? asked.focus : null;
  asked = null;
  return focus;
}
