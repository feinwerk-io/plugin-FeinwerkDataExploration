/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import ResultTable from '../src/ResultTable.vue';
import TableScroller from '../src/TableScroller.vue';
import { parseState } from '../src/state';
import { pretendValuesCut } from './cutValues';
import { CATALOG, LIMITS } from './fixtures';
import { ResultRow } from '../src/api';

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

const state = parseState({ fwdeDims: 'browser,pageUrl', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
const rows: ResultRow[] = [
  {
    label: 'Mobile Safari', secondary_label: 'outdoor-shop-demo.example/wandern/', nb_visits: 80, bounce_rate: 0.4,
  },
  {
    label: 'Chrome', secondary_label: 'outdoor-shop-demo.example/', nb_visits: 20, bounce_rate: 0.6,
  },
];

function table() {
  return mount(ResultTable, {
    props: {
      rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
    },
  });
}

describe('result table', () => {
  it('keeps both dimensions together on the left, a line after the last one', () => {
    const head = table().findAll('thead th');
    expect(head.map((th) => th.classes().includes('fwde-table__dimension'))).toEqual([true, true, false, false, false]);
    expect(head[1].classes()).toContain('fwde-table__dimension-last');
    expect(table().findAll('tbody tr')[0].findAll('td')[1].classes()).toContain('fwde-table__dimension-last');
  });

  it('shows a long value in one line, shortened in the middle, the full text on hover', () => {
    const cell = table().findAll('tbody tr')[0].findAll('td')[1];
    expect(cell.attributes('title')).toBe('outdoor-shop-demo.example/wandern/');
    expect(cell.find('.fwde-ellipsis__head').text() + cell.find('.fwde-ellipsis__tail').text())
      .toBe('outdoor-shop-demo.example/wandern/');
    expect(cell.find('.fwde-ellipsis__tail').text().length).toBeGreaterThan(0);
  });

  it('shows every value in full when the full values switch is on', () => {
    const full = mount(ResultTable, {
      props: {
        rows, state: { ...state, fullValues: true }, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    const cell = full.findAll('tbody tr')[0].findAll('td')[1];
    expect(cell.find('.fwde-ellipsis').exists()).toBe(false);
    expect(cell.find('.fwde-fullvalue').text()).toBe('outdoor-shop-demo.example/wandern/');
    expect(full.find('table').classes()).toContain('fwde-table__table--full');
  });

  // Peter, 2026-12-01: "ein unauffälligerer button eher am Fuß des Reports"
  it('offers full values at the foot of the table, only when a value is cut', async () => {
    const restore = pretendValuesCut();
    const shown = table();
    await shown.vm.$nextTick();
    const link = shown.find('.fwde-table__footer .fwde-table__full');
    expect(link.text()).toBe('FeinwerkDataExploration_ShowFullValues');
    // the label names the action, so no toggle state on top of it
    expect(link.attributes('aria-pressed')).toBeUndefined();
    await link.trigger('click');
    expect(shown.emitted('full-values')).toEqual([[true]]);
    const short = mount(ResultTable, {
      props: {
        rows: rows.map((row) => ({ ...row, secondary_label: 'x' })), state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await short.vm.$nextTick();
    expect(short.find('.fwde-table__full').exists()).toBe(false);
    restore();
  });

  // UI review 2026-12-01 (F2): a link that changes nothing is not offered
  it('offers no link while every long value fits its column', async () => {
    const fits = table();
    await fits.vm.$nextTick();
    expect(fits.find('.fwde-table__full').exists()).toBe(false);
  });

  // UI review 2026-12-01 (W1): a whole URL breaks after its slashes and before ? and &, not inside a word
  it('lets a whole long value break after slashes and before query parts', () => {
    const full = mount(ResultTable, {
      props: {
        rows: rows.map((row) => ({ ...row, secondary_label: 'shop.example/wandern/zelte/?utm_source=a&utm_medium=b' })),
        state: { ...state, fullValues: true },
        catalog: CATALOG,
        actionScope: false,
        currencySymbol: '$',
      },
    });
    const value = full.find('tbody .fwde-fullvalue--long');
    expect(value.text()).toBe('shop.example/wandern/zelte/?utm_source=a&utm_medium=b');
    expect(value.html().replace(/<!--[^>]*-->/g, ''))
      .toContain('shop.example/<wbr>wandern/<wbr>zelte/<wbr>?utm_source=a<wbr>&amp;utm_medium=b');
    expect(full.find('tbody .fwde-fullvalue:not(.fwde-fullvalue--long) wbr').exists()).toBe(false);
  });

  it('turns full values off again from the same place', async () => {
    const full = mount(ResultTable, {
      props: {
        rows, state: { ...state, fullValues: true }, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    const link = full.find('.fwde-table__footer .fwde-table__full');
    expect(link.text()).toBe('FeinwerkDataExploration_ShortenValues');
    expect(link.attributes('aria-pressed')).toBeUndefined();
    await link.trigger('click');
    expect(full.emitted('full-values')).toEqual([[false]]);
  });

  // release review 2026-12-01 (M5): the link keeps the keyboard focus after shortening again
  it('keeps the link after shortening again until the rows or the width change', async () => {
    const full = mount(ResultTable, {
      props: {
        rows, state: { ...state, fullValues: true }, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    await full.find('.fwde-table__full').trigger('click');
    await full.setProps({ state: { ...state, fullValues: false } });
    expect(full.find('.fwde-table__full').text()).toBe('FeinwerkDataExploration_ShowFullValues');
    await full.setProps({ rows: rows.map((row) => ({ ...row })) });
    expect(full.find('.fwde-table__full').exists()).toBe(false);
  });

  it('keeps the way back while the switch is on, also when no value is long', () => {
    const shortOnly = mount(ResultTable, {
      props: {
        rows: rows.map((row) => ({ ...row, label: 'Firefox', secondary_label: 'x' })),
        state: { ...state, fullValues: true },
        catalog: CATALOG,
        actionScope: false,
        currencySymbol: '$',
      },
    });
    expect(shortOnly.find('.fwde-table__full').text()).toBe('FeinwerkDataExploration_ShortenValues');
  });

  it('keeps both dimensions together: a first dimension of short values is only as wide as they are', () => {
    // rows: browsers (short) by page URLs (long): the free width goes behind the second dimension, not between them
    const head = table().findAll('thead th');
    expect(head[0].classes()).toContain('fwde-table__dimension--fit');
    expect(head[1].classes()).not.toContain('fwde-table__dimension--fit');
    expect(table().findAll('tbody tr')[0].findAll('td')[0].classes()).toContain('fwde-table__dimension--fit');
    // a long first dimension (page URLs) keeps the free width; one dimension alone too
    const swapped = parseState({ fwdeDims: 'pageUrl,browser', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const longFirst = mount(ResultTable, {
      props: {
        rows: rows.map((row) => ({ ...row, label: row.secondary_label, secondary_label: row.label })),
        state: swapped,
        catalog: CATALOG,
        actionScope: false,
        currencySymbol: '$',
      },
    });
    // while the table has room, a long first dimension is as wide as its longest value too (Peter, 2026-11-23:
    // "secondary dimension immer noch ganz rechts drüben, wenn nur wenige Metriken angezeigt werden")
    expect(longFirst.find('thead th').classes()).toContain('fwde-table__dimension--fit');
    expect(longFirst.find('table').classes()).toContain('fwde-table__table--natural');
  });

  it('a long first dimension shrinks again when the table no longer fits, and tries again when it gets room', async () => {
    const swapped = parseState({ fwdeDims: 'pageUrl,browser', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const longFirst = mount(ResultTable, {
      props: {
        rows: rows.map((row) => ({ ...row, label: row.secondary_label, secondary_label: row.label })),
        state: swapped,
        catalog: CATALOG,
        actionScope: false,
        currencySymbol: '$',
      },
    });
    const scroller = longFirst.findComponent(TableScroller);
    await scroller.vm.$emit('layout', { overflow: false, width: 900 });
    expect(longFirst.find('thead th').classes()).toContain('fwde-table__dimension--fit');
    await scroller.vm.$emit('layout', { overflow: true, width: 900 });
    expect(longFirst.find('thead th').classes()).not.toContain('fwde-table__dimension--fit');
    expect(longFirst.find('table').classes()).not.toContain('fwde-table__table--natural');
    // the same width again (the shrunk table fits now): stays shrunk, no back and forth
    await scroller.vm.$emit('layout', { overflow: false, width: 900 });
    expect(longFirst.find('thead th').classes()).not.toContain('fwde-table__dimension--fit');
    // more room (a wider window): tries the natural width again
    await scroller.vm.$emit('layout', { overflow: false, width: 1200 });
    expect(longFirst.find('thead th').classes()).toContain('fwde-table__dimension--fit');
    // a new result tries again too
    await scroller.vm.$emit('layout', { overflow: true, width: 1200 });
    await longFirst.setProps({
      rows: rows.map((row) => ({ ...row, label: row.secondary_label, secondary_label: row.label })),
    });
    expect(longFirst.find('thead th').classes()).toContain('fwde-table__dimension--fit');
  });

  it('never shortens a short value; only a long one may shrink when the table runs out of room', () => {
    const [first] = table().findAll('tbody tr').map((tr) => tr.findAll('td'));
    expect(first[0].find('.fwde-ellipsis').classes()).not.toContain('fwde-ellipsis--long');
    expect(first[1].find('.fwde-ellipsis').classes()).toContain('fwde-ellipsis--long');
  });

  it('never shows a total row (left from a comparison until the new result arrives)', () => {
    const total = { label: 'Total', fwde_total: 1, nb_visits: 100, bounce_rate: 0.5 };
    const wrapper = mount(ResultTable, {
      props: {
        rows: [total, ...rows], state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
    });
    expect(wrapper.findAll('tbody tr')).toHaveLength(2);
    expect(wrapper.text()).not.toContain('Total');
    expect(wrapper.findAll('tbody tr')[0].findAll('td')[2].attributes('style')).toContain('--fwde-bar: 100%');
  });

  it('draws a bar behind counts, against the column\'s largest value, none for rates', () => {
    const [first, second] = table().findAll('tbody tr').map((tr) => tr.findAll('td'));
    expect(first[2].classes()).toContain('fwde-cellbar');
    expect(first[2].attributes('style')).toContain('--fwde-bar: 100%');
    expect(second[2].attributes('style')).toContain('--fwde-bar: 25%');
    expect(first[3].classes()).not.toContain('fwde-cellbar');
  });
});

describe('overcount hint', () => {
  const mountWith = (dims: string, metrics: string) => mount(ResultTable, {
    props: {
      rows: [{ label: 'a', nb_visits: 1, nb_pageviews: 2 }],
      state: parseState({ fwdeDims: dims, fwdeMetrics: metrics }, CATALOG, LIMITS),
      catalog: CATALOG,
      actionScope: true,
      currencySymbol: '$',
    },
  });

  it('says why the rows can add up to more than the total', () => {
    const hint = mountWith('pageUrl', 'nb_visits').find('.fwde-table__overcount');
    expect(hint.text()).toBe('FeinwerkDataExploration_OvercountHintVisit');
  });

  it('stays away when every unit falls into one row', () => {
    expect(mountWith('pageUrl', 'nb_pageviews').find('.fwde-table__overcount').exists()).toBe(false);
  });
});

describe('Others row (exact rest, on demand)', () => {
  const cutState = parseState({
    fwdeDims: 'browser', fwdeMetrics: 'nb_visits,bounce_rate', fwdeFilters: 'nb_visits~gt~1',
  }, CATALOG, LIMITS);
  const twoRows = [
    { label: 'Chrome', nb_visits: 80, bounce_rate: 0.4 },
    { label: 'Firefox', nb_visits: 20, bounce_rate: 0.6 },
  ];
  const mountOthers = (props: Record<string, unknown>) => mount(ResultTable, {
    props: {
      rows: twoRows, state: cutState, catalog: CATALOG, actionScope: false, currencySymbol: '$', ...props,
    },
  });
  const othersRow = (wrapper: ReturnType<typeof mountOthers>) => wrapper.find('tr.fwde-table__others');

  it('"Calculate" is the plugin\'s secondary button (readable on the row\'s tint, UI review 2026-11-23)', () => {
    const row = othersRow(mountOthers({ cut: true, othersState: 'idle', others: null }));
    expect(row.find('button.fwde-table__others-calculate').classes()).toContain('fwde-button');
  });

  it('the row count and the limit hint are two lines, not one run-on sentence', () => {
    const wrapper = mountOthers({
      cut: true, othersState: 'idle', others: null, state: { ...cutState, limit: 2 },
    });
    expect(wrapper.find('.fwde-table__footer').text()).toBe('FeinwerkDataExploration_RowCount 2');
    expect(wrapper.find('p.fwde-table__limit').text()).toBe('FeinwerkDataExploration_LimitReached');
  });

  it('offers "Calculate" below a cut table that adds up', () => {
    const wrapper = mountOthers({ cut: true, othersState: 'idle', others: null });
    const row = othersRow(wrapper);
    expect(row.exists()).toBe(true);
    expect(wrapper.findAll('tbody tr').at(-1)?.classes()).toContain('fwde-table__others');
    expect(row.find('.fwde-table__dimension').text()).toBe('General_Others');
    const button = row.find('button.fwde-table__others-calculate');
    expect(button.text()).toBe('FeinwerkDataExploration_OthersCalculate');
    expect(row.find('.fwde-table__menu').text()).toBe('');
    button.trigger('click');
    expect(wrapper.emitted('others-calculate')).toHaveLength(1);
  });

  it('keeps the two dimensions together when the Others row shows (UI review 2026-11-23, F2)', () => {
    // without the class Matomo's `td.label { width: 100% }` made both dimension cells of the row ask for all the width
    const twoDims = parseState({
      fwdeDims: 'channelType,country', fwdeMetrics: 'nb_visits,bounce_rate', fwdeFilters: 'nb_visits~gt~1',
    }, CATALOG, LIMITS);
    const wrapper = mountOthers({
      rows: [
        { label: 'Websites', secondary_label: 'Smartphone (Mobile Safari)', nb_visits: 80, bounce_rate: 0.4 },
        { label: 'Search Engines', secondary_label: 'Desktop', nb_visits: 20, bounce_rate: 0.6 },
      ],
      state: twoDims,
      cut: true,
      othersState: 'idle',
      others: null,
    });
    expect(othersRow(wrapper).exists()).toBe(true);
    const dataCells = wrapper.findAll('tbody tr')[0].findAll('td');
    const restCells = othersRow(wrapper).findAll('td.fwde-table__dimension');
    expect(dataCells[0].classes()).toContain('fwde-table__dimension--fit');
    expect(restCells.map((td) => td.classes().includes('fwde-table__dimension--fit'))).toEqual([true, false]);
    expect(restCells[1].classes()).toContain('fwde-table__dimension-last');
  });

  it('shows no Others row when the server found no rest', () => {
    expect(othersRow(mountOthers({ cut: true, othersState: 'done', others: null })).exists()).toBe(false);
  });

  it('leaves a rate or average of an empty rest empty instead of showing 0', () => {
    const row = othersRow(mountOthers({ cut: true, othersState: 'done', others: { nb_visits: 0, bounce_rate: null } }));
    expect(row.findAll('td.fwde-table__metric').map((td) => td.text())).toEqual(['0', '']);
  });

  it('shows the values once calculated, without bars', () => {
    const row = othersRow(mountOthers({ cut: true, othersState: 'done', others: { nb_visits: 1234, bounce_rate: 0.25 } }));
    const cells = row.findAll('td.fwde-table__metric');
    expect(cells.map((td) => td.text())).toEqual(['1234', '25 %']);
    expect(row.find('.fwde-cellbar').exists()).toBe(false);
    expect(row.find('button').exists()).toBe(false);
  });

  it('says when the rest could not be calculated, and offers it again', () => {
    const row = othersRow(mountOthers({ cut: true, othersState: 'failed', others: null }));
    expect(row.text()).toContain('FeinwerkDataExploration_OthersFailed');
    expect(row.find('button.fwde-table__others-calculate').exists()).toBe(true);
  });

  it('is missing when nothing was cut or the rows overcount', () => {
    expect(othersRow(mountOthers({ cut: false, othersState: 'idle', others: null })).exists()).toBe(false);
    const overcounting = parseState({
      fwdeDims: 'pageUrl', fwdeMetrics: 'nb_visits', fwdeFilters: 'nb_visits~gt~1',
    }, CATALOG, LIMITS);
    expect(othersRow(mountOthers({
      state: overcounting, cut: true, othersState: 'idle', others: null,
    })).exists()).toBe(false);
  });
});
