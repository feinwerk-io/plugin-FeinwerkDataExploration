/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

export function matchesMedia(query: string): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Calls back whenever the query starts or stops to match; returns what ends it. */
export function watchMedia(query: string, changed: (matches: boolean) => void): () => void {
  const list = typeof window.matchMedia === 'function' ? window.matchMedia(query) : null;
  if (!list || typeof list.addEventListener !== 'function') {
    return () => undefined;
  }
  const listener = (event: MediaQueryListEvent) => changed(event.matches);
  list.addEventListener('change', listener);
  return () => list.removeEventListener('change', listener);
}
