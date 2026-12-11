/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import {
  glueLast, joinedHeading, joinedSortKey, joinsDimensions, toggleOpened,
} from '../src/joinedLabels';
import { valueCellKey } from '../src/valueCut';

describe('one dimension column on phones', () => {
  it('joins two or three dimensions on a table narrower than 600 pixels, never before the width is known', () => {
    expect(joinsDimensions(318, 2)).toBe(true);
    expect(joinsDimensions(599, 3)).toBe(true);
    expect(joinsDimensions(600, 3)).toBe(false);
    expect(joinsDimensions(318, 1)).toBe(false);
    expect(joinsDimensions(0, 3)).toBe(false);
  });

  it('lets the joined heading wrap only after a dot, each name kept whole', () => {
    expect(joinedHeading(['Channel type', 'Page URL'])).toEqual(['Channel\u00a0type', 'Page\u00a0URL']);
    expect(joinedHeading(['Channel type', 'Device type', 'Page URL']))
      .toEqual(['Channel\u00a0type', 'Device\u00a0type\u00a0· Page\u00a0URL']);
  });

  it('sorts the joined heading by the dimension the table is sorted by, else the first', () => {
    const keys = ['label', 'secondary_label', 'tertiary_label'];
    expect(joinedSortKey('tertiary_label', keys)).toBe('tertiary_label');
    expect(joinedSortKey('nb_visits', keys)).toBe('label');
  });

  it('opens every long value of the tapped cell, and shortens them all when one is open', () => {
    const row = { label: 'Search Engines', secondary_label: 'outdoor-shop-demo.example/wandern/zelte/' };
    const keys = ['label', 'secondary_label'];
    const long = valueCellKey(row, keys, 'secondary_label');
    const opened = toggleOpened({}, row, keys, keys);
    expect(opened).toEqual({ [long]: true });
    expect(toggleOpened(opened, row, keys, keys)).toEqual({ [long]: false });
    // one column's cell opens only its own value
    expect(toggleOpened({}, row, keys, ['label'])).toEqual({});
  });

  it('judges a value by what the cell shows: a short path of a long URL does not open', () => {
    const row = { label: 'Search Engines', secondary_label: 'outdoor-shop-demo.example/kontakt/' };
    const keys = ['label', 'secondary_label'];
    expect(toggleOpened({}, row, keys, keys, { ...row, secondary_label: '/kontakt/' })).toEqual({});
  });

  it('keeps a whole value\'s last character apart, to glue the dot after it', () => {
    expect(glueLast(['example.com/', 'zelte/'])).toEqual([['example.com/', 'zelte'], '/']);
    // a last part of one character goes whole to the glued end
    expect(glueLast(['example.com/', 'x'])).toEqual([['example.com/'], 'x']);
    expect(glueLast(['ü'])).toEqual([[], 'ü']);
    expect(glueLast([])).toEqual([[], '']);
    // a flag, an emoji of several code points or an accent written as two is one character
    expect(glueLast(['a/', 'b\u{1F1E9}\u{1F1EA}'])).toEqual([['a/', 'b'], '\u{1F1E9}\u{1F1EA}']);
    expect(glueLast(['caf', 'e\u0301'])).toEqual([['caf'], 'e\u0301']);
  });
});
