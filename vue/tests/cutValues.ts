/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * jsdom lays nothing out (every size is 0): this makes the shortened heads of long values and the pivot headings
 * look cut, as in a narrow table, until the returned function restores the real (zero) sizes.
 */
export function pretendValuesCut(): () => void {
  const cut = (el: Element) => el.classList.contains('fwde-ellipsis__head')
    || el.classList.contains('fwde-pivot__group');
  const proto = HTMLElement.prototype;
  const saved = ['scrollWidth', 'scrollHeight'].map((name) => [name, Object.getOwnPropertyDescriptor(proto, name)] as const);
  ['scrollWidth', 'scrollHeight'].forEach((name) => {
    Object.defineProperty(proto, name, {
      configurable: true,
      get(this: HTMLElement) {
        return cut(this) ? 100 : 0;
      },
    });
  });
  return () => {
    saved.forEach(([name, descriptor]) => {
      if (descriptor) {
        Object.defineProperty(proto, name, descriptor);
      } else {
        delete (proto as unknown as Record<string, unknown>)[name];
      }
    });
  };
}
