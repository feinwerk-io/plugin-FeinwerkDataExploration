/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import PivotTable from '../src/PivotTable.vue';
import { parseState } from '../src/state';
import { pretendValuesCut } from './cutValues';
import { CATALOG, LIMITS } from './fixtures';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string, ...params: string[]) => [key, ...params].join(' '),
  Matomo: { language: 'en' },
  NumberFormatter: {
    formatNumber: (v: number) => String(v),
    formatPercent: (v: number) => `${v} %`,
    formatCurrency: (v: number) => `$${v}`,
  },
}), { virtual: true });

const state = parseState({
  fwdeDims: 'browser', fwdeMetrics: 'nb_visits,bounce_rate', fwdePivot: 'country', fwdePivotLimit: '3',
}, CATALOG, LIMITS);
const rows = [
  {
    label: 'Total',
    fwde_total: 1,
    fwde_pivot: {
      dimension: 'country',
      values: [
        { label: 'Germany', value: 'de', segment: 'countryCode==de' },
        { label: 'France', value: 'fr', segment: 'countryCode==fr' },
      ],
      others: true,
    },
    nb_visits__p1: 12, bounce_rate__p1: 0.5, nb_visits__p2: 6, bounce_rate__p2: 0.25, nb_visits__p_others: 2, nb_visits: 20, bounce_rate: 0.4,
  },
  {
    label: 'Firefox', nb_visits__p1: 4, bounce_rate__p1: 0.5, nb_visits__p2: 0, bounce_rate__p2: null, nb_visits__p_others: 1, nb_visits: 5, bounce_rate: 0.4,
  },
] as unknown as Record<string, string|number>[];

function table() {
  return mount(PivotTable, {
    props: {
      rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
    },
  });
}

describe('pivot table (rows and pivot, 2026-11-24)', () => {
  it('shows a long value in full when the full values switch is on (2026-12-01)', () => {
    const longRows = rows.map((row) => (row.fwde_total ? row : { ...row, label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/' }));
    const full = mount(PivotTable, {
      props: {
        rows: longRows, state: { ...state, fullValues: true }, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    expect(full.find('tbody .fwde-ellipsis').exists()).toBe(false);
    expect(full.findAll('tbody .fwde-fullvalue').map((v) => v.text())).toContain('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
    expect(full.find('.fwde-table__footer .fwde-table__full').text()).toBe('FeinwerkDataExploration_ShortenValues');
  });

  it('offers full values for a long pivot value too, and lets its heading wrap while on', async () => {
    const longPivot = rows.map((row) => (row.fwde_total ? {
      ...row,
      fwde_pivot: {
        dimension: 'pageUrl',
        values: [
          { label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/', value: 'x', segment: '' },
          { label: 'France', value: 'fr', segment: 'countryCode==fr' },
        ],
        others: true,
      },
    } : row)) as unknown as Record<string, string|number>[];
    const fits = mount(PivotTable, {
      props: {
        rows: longPivot, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await fits.vm.$nextTick();
    expect(fits.find('.fwde-table__full').exists()).toBe(false);
    const restore = pretendValuesCut();
    const off = mount(PivotTable, {
      props: {
        rows: longPivot, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await off.vm.$nextTick();
    expect(off.find('.fwde-table__footer .fwde-table__full').text()).toBe('FeinwerkDataExploration_ShowFullValues');
    // shortened, the heading is one text (its ellipsis needs no break chances)
    expect(off.find('th.fwde-pivot__group').findAll('wbr')).toHaveLength(0);
    // the long heading wraps within at least 10em while on, broken after its slashes
    const on = mount(PivotTable, {
      props: {
        rows: longPivot, state: { ...state, fullValues: true }, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    const heading = on.find('th.fwde-pivot__group');
    expect(heading.classes()).toContain('fwde-pivot__group--long');
    expect(heading.findAll('wbr').length).toBeGreaterThan(0);
    expect(heading.text()).toBe('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
    const shortPivot = mount(PivotTable, {
      props: {
        rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await shortPivot.vm.$nextTick();
    expect(shortPivot.find('.fwde-table__full').exists()).toBe(false);
    restore();
  });

  it('heads the metrics with the pivot values, Others and Total', () => {
    const wrapper = table();
    const groups = wrapper.findAll('thead tr:first-child th.fwde-pivot__group').map((th) => th.text());
    expect(groups).toEqual(['Germany', 'France', 'General_Others', 'General_Total']);
    const spans = wrapper.findAll('thead tr:first-child th.fwde-pivot__group').map((th) => th.attributes('colspan'));
    expect(spans).toEqual(['2', '2', '1', '2']);
    expect(wrapper.findAll('thead tr:nth-child(2) th')).toHaveLength(7);
  });

  it('shows the total row first and a missing rate as an empty cell', () => {
    const wrapper = table();
    const bodyRows = wrapper.findAll('tbody tr');
    expect(bodyRows[0].classes()).toContain('fwde-compare__total');
    const firefox = bodyRows[1].findAll('td').map((td) => td.text());
    expect(firefox.slice(0, 8)).toEqual(['Firefox', '4', '50 %', '0', '', '1', '5', '40 %']);
  });

  it('sorts by a metric through the Total group only', async () => {
    const wrapper = table();
    const sortButtons = wrapper.findAll('thead tr:nth-child(2) button.fwde-table__sort');
    expect(sortButtons).toHaveLength(2);
    await sortButtons[0].trigger('click');
    expect(wrapper.emitted('sort')?.[0]).toEqual(['nb_visits']);
  });
});

// final review: the hints of the plain table, and one for columns whose counts can pass the total
describe('pivot table hints', () => {
  const mountWith = (hash: Record<string, string>) => mount(PivotTable, {
    props: {
      rows,
      state: parseState({ fwdeMetrics: 'nb_visits', fwdePivotLimit: '3', ...hash }, CATALOG, LIMITS),
      catalog: CATALOG,
      actionScope: true,
      currencySymbol: '$',
    },
  });

  it('says why the columns can add up to more than the total under a page pivot', () => {
    const wrapper = mountWith({ fwdeDims: 'browser', fwdePivot: 'pageUrl' });
    expect(wrapper.find('.fwde-pivot__overcount').text()).toBe('FeinwerkDataExploration_PivotOvercountHint');
    expect(mountWith({ fwdeDims: 'browser', fwdePivot: 'country' }).find('.fwde-pivot__overcount').exists()).toBe(false);
  });

  it('keeps the rows\' hint of the plain table', () => {
    const wrapper = mountWith({ fwdeDims: 'pageUrl', fwdePivot: 'country' });
    expect(wrapper.find('.fwde-table__overcount').text()).toBe('FeinwerkDataExploration_OvercountHintVisit');
  });
});
