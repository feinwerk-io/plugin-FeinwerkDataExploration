/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { headAndTail } from './cellBars';

/**
 * Whether the table shows a long value or a pivot heading cut (the head's one line clamped, or
 * an ellipsis): only then does "Show full values" change anything.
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
 * inside a word. A path's leading "/" stays with its first part.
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
    if (ch === '/' && !(parts.length === 0 && current === '/')) {
      parts.push(current);
      current = '';
    }
  });
  if (current !== '') {
    parts.push(current);
  }
  return parts;
}

/**
 * Only a long value is ever shortened, so only a long one opens on a click or tap (phones have no
 * hover title).
 */
export function opensOnClick(value: unknown): boolean {
  return headAndTail(String(value))[1] !== '';
}

/**
 * One value cell by its row's dimension values and its column, so an opened value stays opened
 * when sorted.
 */
export function valueCellKey(
  row: Record<string, unknown>,
  dimensionKeys: string[],
  columnKey: string,
): string {
  return [...dimensionKeys.map((key) => String(row[key])), columnKey].join('\u001f');
}

/**
 * Text selected inside the cell: that click selected text, it neither opens nor shortens the
 * value.
 */
export function selectingIn(cell: EventTarget|null): boolean {
  const selection = typeof window !== 'undefined' && window.getSelection
    ? window.getSelection()
    : null;
  if (!selection || selection.isCollapsed || !cell
    || typeof (cell as Node).contains !== 'function') {
    return false;
  }
  return (cell as Node).contains(selection.anchorNode);
}
