/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import PivotTable from '../src/PivotTable.vue';
import TableScroller from '../src/TableScroller.vue';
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

describe('pivot table (rows and pivot)', () => {
  it('keeps three dimensions together: every dimension column but the last with short values is only as wide as them', () => {
    const three = parseState({
      fwdeDims: 'browser,country,pageUrl', fwdeMetrics: 'nb_visits', fwdePivot: 'channelType', fwdePivotLimit: '3',
    }, CATALOG, LIMITS);
    const threeRows = rows.map((row) => (row.fwde_total ? row : {
      ...row, secondary_label: 'Germany', tertiary_label: 'outdoor-shop-demo.example/wandern/zelte/',
    }));
    const wrapper = mount(PivotTable, {
      props: {
        rows: threeRows, state: three, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    expect(wrapper.findAll('thead th.fwde-table__dimension').map((th) => th.classes().includes('fwde-table__dimension--fit')))
      .toEqual([true, true, false]);
    expect(wrapper.findAll('tbody tr:not(.fwde-compare__total) td.fwde-table__dimension')
      .map((td) => td.classes().includes('fwde-table__dimension--fit'))).toEqual([true, true, false]);
  });

  it('measures a URL column by the paths it shows: one host and short paths, so the column is only as wide as them', () => {
    const urls = parseState({
      fwdeDims: 'pageUrl,country', fwdeMetrics: 'nb_visits', fwdePivot: 'channelType', fwdePivotLimit: '3',
    }, CATALOG, LIMITS);
    // whole URLs of more than 20 characters, paths of at most 9
    const urlRows = rows.map((row, i) => (row.fwde_total ? row : {
      ...row, label: i % 2 ? 'outdoor-shop-demo.example/' : 'outdoor-shop-demo.example/kontakt/', secondary_label: 'Germany',
    }));
    const wrapper = mount(PivotTable, {
      props: {
        rows: urlRows, state: urls, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    expect(wrapper.find('thead .fwde-table__host').text()).toBe('outdoor-shop-demo.example');
    expect(wrapper.findAll('thead th.fwde-table__dimension').map((th) => th.classes().includes('fwde-table__dimension--fit')))
      .toEqual([true, false]);
  });

  it('on a phone joins the dimensions of a row into one column, sorting and tapping as the result table', async () => {
    const two = parseState({
      fwdeDims: 'browser,pageUrl', fwdeMetrics: 'nb_visits', fwdePivot: 'country', fwdePivotLimit: '3', fwdeSort: 'secondary_label',
    }, CATALOG, LIMITS);
    const url = 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/';
    const twoRows = rows.map((row) => (row.fwde_total ? row : { ...row, secondary_label: url }));
    const wrapper = mount(PivotTable, {
      props: {
        rows: twoRows, state: two, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
    const heads = wrapper.findAll('thead th.fwde-table__dimension');
    expect(heads).toHaveLength(1);
    expect([heads[0].find('.fwde-table__first').text(), heads[0].find('.fwde-table__second').text()]
      .map((line) => line.replace(/\s+/g, ' '))).toEqual(['Browser', 'Page URL']);
    expect(heads[0].classes()).toContain('fwde-table__joined');
    expect(wrapper.find('table').classes()).toContain('fwde-table__table--joined');
    expect(heads[0].attributes('rowspan')).toBe('2');
    await heads[0].find('button').trigger('click');
    expect(wrapper.emitted('sort')).toEqual([['secondary_label']]);
    expect(wrapper.findAll('tr.fwde-compare__total td.fwde-table__dimension').map((td) => td.text())).toEqual(['Total']);
    const cells = wrapper.findAll('tbody tr:not(.fwde-compare__total) td.fwde-table__dimension');
    expect(cells).toHaveLength(1);
    expect(cells[0].attributes('title')).toBe(`Firefox · ${url}`);
    expect(cells[0].find('.fwde-table__first').text()).toBe('Firefox');
    expect(cells[0].findAll('.fwde-table__join')).toHaveLength(0);
    await cells[0].trigger('click');
    // the one row's URL shows its path, its host named in the heading (the title keeps the whole URL)
    expect(wrapper.find('tbody td.fwde-table__joined .fwde-fullvalue--long').text()).toBe('/wandern/zelte/ultraleicht/');
    expect(wrapper.find('thead .fwde-table__host').text()).toBe('outdoor-shop-demo.example');
  });

  it('shows the Total right after the dimensions while the table scrolls sideways, else after the pivot values', async () => {
    const two = parseState({
      fwdeDims: 'browser,pageUrl', fwdeMetrics: 'nb_visits', fwdePivot: 'country', fwdePivotLimit: '3',
    }, CATALOG, LIMITS);
    const twoRows = rows.map((row) => (row.fwde_total ? row : { ...row, secondary_label: '/kontakt/' }));
    const wrapper = mount(PivotTable, {
      props: {
        rows: twoRows, state: two, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    const order = () => ({
      groups: wrapper.findAll('thead th.fwde-pivot__group').map((th) => th.text()),
      // the visits of the row in each group: Total 5, Germany 4, France 0, Others 1
      cells: wrapper.findAll('tbody tr:not(.fwde-compare__total) td.fwde-pivot__cell').map((td) => td.text()),
    });
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
    expect(order()).toEqual({
      groups: ['General_Total', 'Germany', 'France', 'General_Others'],
      cells: ['5', '4', '0', '1'],
    });
    // wider, but some columns are out of view: the rows are sorted by the Total, so it stays beside them
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 900 });
    expect(order().groups).toEqual(['General_Total', 'Germany', 'France', 'General_Others']);
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: false, width: 900 });
    expect(order()).toEqual({
      groups: ['Germany', 'France', 'General_Others', 'General_Total'],
      cells: ['4', '0', '1', '5'],
    });
    // one row dimension (nothing to join): on a phone the Total comes first too
    const one = table();
    await one.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
    expect(one.findAll('thead th.fwde-pivot__group').map((th) => th.text())[0]).toBe('General_Total');
  });

  it('on a phone keeps each dot inside the value before it, so a line never starts with a dot', async () => {
    const urlFirst = parseState({
      fwdeDims: 'channelType,pageUrl,browser', fwdeMetrics: 'nb_visits', fwdePivot: 'country', fwdePivotLimit: '3',
    }, CATALOG, LIMITS);
    // the dot after the second value, here a long one, of three
    const url = 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/';
    const urlRows = rows.map((row) => (row.fwde_total ? row : {
      ...row, label: 'Search Engines', secondary_label: url, tertiary_label: 'Firefox',
    }));
    const mounted = async (shown: typeof urlFirst) => {
      const wrapper = mount(PivotTable, {
        props: {
          rows: urlRows, state: shown, catalog: CATALOG, actionScope: false, currencySymbol: '$',
        },
      });
      await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
      const cell = wrapper.find('tbody tr:not(.fwde-compare__total) td.fwde-table__joined');
      const dots = cell.findAll('.fwde-table__join');
      expect(dots).toHaveLength(1);
      expect(dots[0].element.closest('.fwde-ellipsis--long, .fwde-fullvalue--long')).not.toBeNull();
      expect(dots[0].element.textContent).toBe('\u00a0·');
      expect(cell.find('.fwde-table__second').text().replace(/\s+/g, ' ')).toMatch(/^\S.* · Firefox$/);
      return cell;
    };
    const cell = await mounted(urlFirst);
    await cell.trigger('click');
    expect(cell.find('.fwde-fullvalue--long .fwde-table__glue').text()).toBe('/\u00a0·');
    const full = await mounted({ ...urlFirst, fullValues: true });
    expect(full.find('.fwde-fullvalue--long .fwde-table__glue').text()).toBe('/\u00a0·');
  });

  it('shortens a value opened by a click when all values are shortened again', async () => {
    const longRows = rows.map((row) => (row.fwde_total ? row : { ...row, label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/' }));
    const shown = mount(PivotTable, {
      props: {
        rows: longRows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await shown.find('tbody .fwde-table__dimension--opens').trigger('click');
    expect(shown.find('tbody .fwde-fullvalue').exists()).toBe(true);
    await shown.setProps({ state: { ...state, fullValues: true } });
    await shown.setProps({ state: { ...state, fullValues: false } });
    expect(shown.find('tbody .fwde-fullvalue').exists()).toBe(false);
  });

  it('shows one long value in full on a click in its cell', async () => {
    const longRows = rows.map((row) => (row.fwde_total ? row : { ...row, label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/' }));
    longRows.push({ ...rows[1], label: 'outdoor-shop-demo.example/kaufen/rucksaecke/tagesrucksack/' });
    const shown = mount(PivotTable, {
      props: {
        rows: longRows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    const cells = () => shown.findAll('tbody td.fwde-table__dimension--opens');
    expect(cells().length).toBeGreaterThan(1);
    await cells()[0].trigger('click');
    expect(cells()[0].find('.fwde-fullvalue--long').text()).toBe('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
    expect(cells()[1].find('.fwde-ellipsis').exists()).toBe(true);
  });

  it('shows a long value in full when the full values switch is on', () => {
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

  it('says the total row counts the rows a number condition hides', () => {
    const filtered = mountWith({ fwdeDims: 'browser', fwdePivot: 'country', fwdeFilters: 'nb_visits~gte~2' });
    expect(filtered.find('.fwde-table__totals-note').text()).toBe('FeinwerkDataExploration_PivotTotalsNumberConditions');
    expect(mountWith({ fwdeDims: 'browser', fwdePivot: 'country' }).find('.fwde-table__totals-note').exists()).toBe(false);
  });
});

// the row limit sits at the foot of the table, next to the row count (the page puts it there)
describe('row limit slot', () => {
  it('stands in the footer line', () => {
    const wrapper = mount(PivotTable, {
      props: {
        rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
      slots: { limit: '<span class="probe-limit">limit</span>' },
    });
    expect(wrapper.find('.fwde-table__footer .probe-limit').exists()).toBe(true);
  });
});
