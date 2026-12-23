/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** up to this many entries a list is seen at a glance: no search above it */
export const SHORT_LIST = 8;

/** Brings a list just opened into view, as little as it takes. */
export function showList(list: unknown): void {
  const element = list as HTMLElement|undefined;
  if (element && element.scrollIntoView) {
    element.scrollIntoView({ block: 'nearest' });
  }
}
