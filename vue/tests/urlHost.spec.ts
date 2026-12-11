/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

import {
  headingHosts, hostParts, joinedHosts, sharedHosts, withoutHost,
} from '../src/urlHost';
import { breakParts } from '../src/valueCut';

const SHOP = 'outdoor-shop.example';

describe('URLs without the host they all share', () => {
  it('finds the host every value of a URL dimension starts with', () => {
    const rows = [
      { label: `${SHOP}/hiking/`, secondary_label: 'Smartphone' },
      { label: `${SHOP}/`, secondary_label: 'Desktop' },
      { label: `${SHOP}?utm_source=news`, secondary_label: 'Desktop' },
    ];
    expect(sharedHosts(rows, ['pageUrl', 'deviceType'])).toEqual({ label: SHOP });
  });

  it('keeps the values of other dimensions, of differing hosts and of URLs with their protocol', () => {
    expect(sharedHosts([{ label: 'www.example.com' }, { label: 'www.example.com' }], ['pageTitle'])).toEqual({});
    expect(sharedHosts([{ label: `${SHOP}/a` }, { label: `www.${SHOP}/a` }], ['pageUrl'])).toEqual({});
    expect(sharedHosts([{ label: `https://${SHOP}/a` }], ['outlinkUrl'])).toEqual({});
    expect(sharedHosts([], ['pageUrl'])).toEqual({});
  });

  it('looks at each URL dimension on its own, with a port', () => {
    const rows = [
      { label: 'shop.example:8080/a', secondary_label: `${SHOP}/b`, tertiary_label: 'files.example/c.pdf' },
      { label: 'shop.example:8080/b', secondary_label: `${SHOP}/`, tertiary_label: 'cdn.example/d.pdf' },
    ];
    expect(sharedHosts(rows, ['entryPageUrl', 'exitPageUrl', 'downloadUrl']))
      .toEqual({ label: 'shop.example:8080', secondary_label: SHOP });
  });

  it('leaves out the total row and values the API marks as not defined', () => {
    const rows = [
      { label: 'Total', fwde_total: 1 },
      { label: 'Page URL not defined', secondary_label: 'Desktop', fwde_empty_labels: ['label'] },
      { label: `${SHOP}/a`, secondary_label: 'Desktop' },
    ];
    expect(sharedHosts(rows as never, ['pageUrl', 'deviceType'])).toEqual({ label: SHOP });
    expect(sharedHosts([rows[0], rows[1]] as never, ['pageUrl', 'deviceType'])).toEqual({});
  });

  it('shows the path, the bare host as "/", a value of another host as it is', () => {
    expect(withoutHost(`${SHOP}/hiking/boots`, SHOP)).toBe('/hiking/boots');
    expect(withoutHost(SHOP, SHOP)).toBe('/');
    expect(withoutHost(`${SHOP}?q=1`, SHOP)).toBe('?q=1');
    expect(withoutHost(`${SHOP}.cdn.example/a`, SHOP)).toBe(`${SHOP}.cdn.example/a`);
    expect(withoutHost('Page URL not defined', SHOP)).toBe('Page URL not defined');
    expect(withoutHost(`${SHOP}/a`, undefined)).toBe(`${SHOP}/a`);
    expect(withoutHost(42, SHOP)).toBe(42);
  });

});

describe('the host in the heading', () => {
  const KEYS = ['label', 'secondary_label', 'tertiary_label'];

  it('breaks only after a dot or a hyphen, never inside a word', () => {
    expect(hostParts('outdoor-shop-demo.example')).toEqual(['outdoor-', 'shop-', 'demo.', 'example']);
    expect(hostParts('shop.example:8080')).toEqual(['shop.', 'example:8080']);
  });

  it('names a host under the line of its dimension in a joined heading', () => {
    // the first dimension has a line of its own, the others share the second
    expect(headingHosts({ label: SHOP }, KEYS)).toEqual([SHOP, '']);
    expect(headingHosts({ secondary_label: SHOP }, KEYS)).toEqual(['', SHOP]);
    expect(headingHosts({ secondary_label: SHOP, tertiary_label: SHOP }, KEYS)).toEqual(['', SHOP]);
    expect(headingHosts({}, KEYS)).toEqual(['', '']);
  });

  it('keeps the URLs of the second line whole where it would name two hosts', () => {
    expect(joinedHosts({ label: SHOP, secondary_label: 'files.example' }, KEYS))
      .toEqual({ label: SHOP, secondary_label: 'files.example' });
    expect(joinedHosts({ secondary_label: SHOP, tertiary_label: SHOP }, KEYS))
      .toEqual({ secondary_label: SHOP, tertiary_label: SHOP });
    // the second line would not say which host is whose
    expect(joinedHosts({ label: SHOP, secondary_label: 'files.example', tertiary_label: 'blog.example' }, KEYS))
      .toEqual({ label: SHOP });
  });
});

describe('a path in full', () => {
  it('breaks after its slashes but not after the leading one, so the first line never holds "/" alone', () => {
    expect(breakParts('/produkte-und-dienstleistungen-fuer-gemeinden/kontakt/'))
      .toEqual(['/produkte-und-dienstleistungen-fuer-gemeinden/', 'kontakt/']);
    expect(breakParts('/')).toEqual(['/']);
    expect(breakParts('shop.example/basket/?a=1')).toEqual(['shop.example/', 'basket/', '?a=1']);
  });
});
