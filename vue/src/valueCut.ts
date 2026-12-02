/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Whether the table shows a long value or a pivot heading cut (the head's one line clamped, or
 * an ellipsis): only then does "Show full values" change anything (UI review 2026-12-01, F2).
 */
export function anyValueCut(root: unknown): boolean {
  if (!root || typeof (root as Element).querySelectorAll !== 'function') {
    return false;
  }
  const cut = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1
    || el.scrollWidth > el.clientWidth + 1;
  return Array.from((root as Element).querySelectorAll<HTMLElement>(
    '.fwde-ellipsis--long .fwde-ellipsis__head, th.fwde-pivot__group',
  )).some(cut);
}

/**
 * A long value in parts with a chance to break after "/" and before "?" and "&" (shown with
 * <wbr> between them, the text unchanged), so a whole URL wraps at its separators instead of
 * inside a word (UI review 2026-12-01, W1).
 */
export function breakParts(value: string): string[] {
  const parts: string[] = [];
  let current = '';
  Array.from(value).forEach((ch) => {
    if ((ch === '?' || ch === '&') && current !== '') {
      parts.push(current);
      current = '';
    }
    current += ch;
    if (ch === '/') {
      parts.push(current);
      current = '';
    }
  });
  if (current !== '') {
    parts.push(current);
  }
  return parts;
}
