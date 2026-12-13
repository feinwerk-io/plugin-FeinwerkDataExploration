/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import ResultTable from '../src/ResultTable.vue';
import TableScroller from '../src/TableScroller.vue';
import RowMenu from '../src/RowMenu.vue';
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
    // another host: the URLs keep their host (see "URLs of one host")
    label: 'Chrome', secondary_label: 'blog.example/', nb_visits: 20, bounce_rate: 0.6,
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

  // phones have no hover title: a tap on a long value shows it in full, a second tap shortens it
  it('shows one long value in full on a click in its cell, and shortens it on the next', async () => {
    const shown = table();
    const cell = () => shown.findAll('tbody tr')[0].findAll('td')[1];
    await cell().trigger('click');
    expect(cell().find('.fwde-ellipsis').exists()).toBe(false);
    expect(cell().find('.fwde-fullvalue--long').text()).toBe('outdoor-shop-demo.example/wandern/');
    expect(shown.findAll('tbody tr')[1].findAll('td')[1].find('.fwde-ellipsis').exists()).toBe(true);
    await cell().trigger('click');
    expect(cell().find('.fwde-ellipsis__tail').exists()).toBe(true);
  });

  it('leaves a short value as it is on a click', async () => {
    const shown = table();
    const cell = shown.findAll('tbody tr')[0].findAll('td')[0];
    await cell.trigger('click');
    expect(cell.find('.fwde-fullvalue').exists()).toBe(false);
    expect(cell.classes()).not.toContain('fwde-table__dimension--opens');
    expect(shown.findAll('tbody tr')[0].findAll('td')[1].classes()).toContain('fwde-table__dimension--opens');
  });

  it('shortens a value opened by a click when all values are shortened again', async () => {
    const shown = table();
    await shown.findAll('tbody tr')[0].findAll('td')[1].trigger('click');
    await shown.setProps({ state: { ...state, fullValues: true } });
    await shown.setProps({ state: { ...state, fullValues: false } });
    expect(shown.find('tbody .fwde-fullvalue').exists()).toBe(false);
  });

  it('shortens an opened value again when the rows change', async () => {
    const shown = table();
    await shown.findAll('tbody tr')[0].findAll('td')[1].trigger('click');
    await shown.setProps({ rows: [...rows].reverse() });
    expect(shown.find('tbody .fwde-fullvalue').exists()).toBe(false);
  });

  // full values: a quiet link at the foot of the table, not a button in its header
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

  // a link that changes nothing is not offered
  it('offers no link while every long value fits its column', async () => {
    const fits = table();
    await fits.vm.$nextTick();
    expect(fits.find('.fwde-table__full').exists()).toBe(false);
  });

  // a whole URL breaks after its slashes and before ? and &, not inside a word
  it('lets a whole long value break after slashes and before query parts', () => {
    const full = mount(ResultTable, {
      props: {
        // the second row on another host, so the URLs keep theirs
        rows: rows.map((row, i) => ({ ...row, secondary_label: i ? 'blog.example/' : 'shop.example/wandern/zelte/?utm_source=a&utm_medium=b' })),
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

  // the link keeps the keyboard focus after shortening again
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
    // while the table has room, a long first dimension is as wide as its longest value too, so
    // the second dimension does not sit far right when only a few metrics show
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

  it('keeps three dimensions together: every dimension column but the last is only as wide as its values', async () => {
    const three = (dims: string, values: string[][]) => mount(ResultTable, {
      props: {
        rows: values.map(([label, secondary, tertiary], i) => ({
          label, secondary_label: secondary, tertiary_label: tertiary, nb_visits: 10 - i, bounce_rate: 0.5,
        })),
        state: parseState({ fwdeDims: dims, fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS),
        catalog: CATALOG,
        actionScope: false,
        currencySymbol: '$',
      },
    });
    const fits = (wrapper: ReturnType<typeof three>) => wrapper.findAll('thead th')
      .slice(0, 3).map((th) => th.classes().includes('fwde-table__dimension--fit'));
    // short, short, long: the free width goes behind the third dimension, not between the first two and the third
    const shortFirst = three('browser,country,pageUrl', [
      ['Chrome', 'Germany', 'outdoor-shop-demo.example/wandern/'],
      ['Firefox', 'Austria', 'outdoor-shop-demo.example/'],
    ]);
    expect(fits(shortFirst)).toEqual([true, true, false]);
    expect(shortFirst.findAll('tbody tr')[0].findAll('td')[1].classes()).toContain('fwde-table__dimension--fit');
    // a long middle dimension is as wide as its values while the table has room, and shrinks when it runs out
    // (two hosts, so the URLs stay whole)
    const longMiddle = three('browser,pageUrl,country', [
      ['Chrome', 'outdoor-shop-demo.example/wandern/', 'Germany'],
      ['Firefox', 'blog.outdoor-shop-demo.example/', 'Austria'],
    ]);
    const scroller = longMiddle.findComponent(TableScroller);
    await scroller.vm.$emit('layout', { overflow: false, width: 900 });
    expect(fits(longMiddle)).toEqual([true, true, false]);
    expect(longMiddle.find('table').classes()).toContain('fwde-table__table--natural');
    await scroller.vm.$emit('layout', { overflow: true, width: 900 });
    expect(fits(longMiddle)).toEqual([true, false, false]);
  });

  describe('on a phone: one column for all dimensions, joined as the chart joins them', () => {
    const threeState = parseState({ fwdeDims: 'channelType,country,pageUrl', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const threeRows = [
      {
        label: 'Search Engines', secondary_label: 'Germany', tertiary_label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/', nb_visits: 9, bounce_rate: 0.5,
      },
      {
        label: 'Direct Entry', secondary_label: 'Austria', tertiary_label: '/kontakt/', nb_visits: 4, bounce_rate: 0.25,
      },
    ];
    const phone = async (width: number, extra: Record<string, unknown> = {}) => {
      const wrapper = mount(ResultTable, {
        props: {
          rows: threeRows, state: threeState, catalog: CATALOG, actionScope: false, currencySymbol: '$', ...extra,
        },
      });
      await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: false, width });
      return wrapper;
    };

    it('joins the dimensions of a row into one column below 600 pixels: the first on a line, the others below it', async () => {
      const wrapper = await phone(360);
      const heads = wrapper.findAll('thead th.fwde-table__dimension');
      expect(heads).toHaveLength(1);
      expect(heads[0].find('.fwde-table__first').text().replace(/\s+/g, ' ')).toBe('Channel type');
      expect(heads[0].find('.fwde-table__second').text().replace(/\s+/g, ' ')).toBe('Country · Page URL');
      const cell = wrapper.findAll('tbody tr')[1].find('td.fwde-table__dimension');
      expect(cell.classes()).toContain('fwde-table__joined');
      expect(cell.find('.fwde-table__first').text()).toBe('Direct Entry');
      expect(cell.find('.fwde-table__second').text().replace(/\s+/g, ' ')).toBe('Austria · /kontakt/');
      // the first value ends its line: the one dot sits between the second and the third
      expect(cell.findAll('.fwde-table__join')).toHaveLength(1);
      expect(cell.find('.fwde-table__first .fwde-table__join').exists()).toBe(false);
      expect(cell.attributes('title')).toBe('Direct Entry · Austria · /kontakt/');
      // two dimensions: one per line, no dot
      const two = await phone(360, {
        state: parseState({ fwdeDims: 'channelType,country', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS),
      });
      const twoCell = two.find('tbody td.fwde-table__dimension');
      expect([twoCell.find('.fwde-table__first').text(), twoCell.find('.fwde-table__second').text()])
        .toEqual(['Search Engines', 'Germany']);
      expect(twoCell.findAll('.fwde-table__join')).toHaveLength(0);
      // the metrics keep their columns
      expect(wrapper.findAll('thead th.fwde-table__metric')).toHaveLength(2);
      // marked for the styles that let a long metric name wrap in its heading
      expect(wrapper.find('table').classes()).toContain('fwde-table__table--joined');
      expect((await phone(900)).find('table').classes()).not.toContain('fwde-table__table--joined');
    });

    it('keeps a column per dimension on wider tables and before the width is known', async () => {
      expect((await phone(900)).findAll('thead th.fwde-table__dimension')).toHaveLength(3);
      const unmeasured = mount(ResultTable, {
        props: {
          rows: threeRows, state: threeState, catalog: CATALOG, actionScope: false, currencySymbol: '$',
        },
      });
      expect(unmeasured.findAll('thead th.fwde-table__dimension')).toHaveLength(3);
    });

    it('shortens a long title at its end and a long URL in its middle', async () => {
      const title = 'Wanderschuh Alpin GTX | Outdoor Shop Demo';
      const path = 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/';
      const titles = {
        state: parseState({ fwdeDims: 'pageTitle,pageUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS),
        rows: [{ label: title, secondary_label: path, nb_visits: 9 }, { label: title, secondary_label: 'other.example/', nb_visits: 1 }],
      };
      const parts = (wrapper: { findAll: (s: string) => { text: () => string }[] }, n: number) => [
        wrapper.findAll('tbody .fwde-ellipsis__head')[n].text(), wrapper.findAll('tbody .fwde-ellipsis__tail')[n].text(),
      ];
      const small = await phone(360, titles);
      expect(parts(small, 0)).toEqual([title, '']);
      expect(small.findAll('tbody .fwde-ellipsis')[0].classes()).toContain('fwde-ellipsis--long');
      expect(parts(small, 1)[1]).not.toBe('');
      // with room both keep their end
      expect(parts(await phone(900, titles), 0)[1]).toBe('door Shop Demo');
      // one dimension on a phone too
      const one = await phone(360, {
        state: parseState({ fwdeDims: 'pageTitle', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS), rows: titles.rows,
      });
      expect(parts(one, 0)).toEqual([title, '']);
    });

    it('sorts by the first dimension from the joined heading, or turns round a dimension sort it shows', async () => {
      const bySecond = await phone(360, { state: { ...threeState, sort: 'secondary_label', sortOrder: 'asc' } });
      const head = bySecond.find('thead th.fwde-table__dimension');
      expect(head.attributes('aria-sort')).toBe('ascending');
      expect(head.find('.sortIcon').exists()).toBe(true);
      await head.find('button').trigger('click');
      expect(bySecond.emitted('sort')).toEqual([['secondary_label']]);
      const byMetric = await phone(360, { state: { ...threeState, sort: 'nb_visits', sortOrder: 'desc' } });
      await byMetric.find('thead th.fwde-table__dimension button').trigger('click');
      expect(byMetric.emitted('sort')).toEqual([['label']]);
    });

    it('opens the long values of a row on a tap anywhere in its joined cell, and shortens them on the next', async () => {
      const wrapper = await phone(360);
      const cell = () => wrapper.find('tbody tr td.fwde-table__dimension');
      expect(cell().classes()).toContain('fwde-table__dimension--opens');
      await cell().trigger('click');
      expect(cell().find('.fwde-fullvalue').text()).toBe('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
      await cell().trigger('click');
      expect(cell().find('.fwde-fullvalue').exists()).toBe(false);
      // the second row has no long value: nothing to open
      expect(wrapper.findAll('tbody tr')[1].find('td.fwde-table__dimension').classes())
        .not.toContain('fwde-table__dimension--opens');
    });

    it('keeps each dot inside the value before it, so a line never starts with a dot', async () => {
      // the dot after the second value, here a long one, of three
      const urlFirst = parseState({ fwdeDims: 'channelType,pageUrl,country', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
      const rowsUrlFirst = threeRows.map((row) => ({
        ...row, secondary_label: row.tertiary_label, tertiary_label: row.secondary_label,
      }));
      const check = async (extra: Record<string, unknown>) => {
        const wrapper = await phone(360, { rows: rowsUrlFirst, ...extra });
        const cell = wrapper.find('tbody tr td.fwde-table__dimension');
        const dots = cell.findAll('.fwde-table__join');
        expect(dots).toHaveLength(1);
        // the long value (shortened, or whole) carries its dot: they wrap together, and the line may
        // break only after it (the space is outside the value)
        expect(dots[0].element.closest('.fwde-ellipsis--long, .fwde-fullvalue--long')).not.toBeNull();
        expect(dots[0].element.textContent).toBe('\u00a0·');
        expect(cell.find('.fwde-table__second').text().replace(/\s+/g, ' ')).toMatch(/^\S.* · (Germany|Austria)$/);
        return { wrapper, cell };
      };
      const { cell } = await check({ state: urlFirst });
      await cell.trigger('click');
      // whole: the dot glued to the value's last character, which a long value could otherwise wrap before
      expect(cell.find('.fwde-fullvalue--long .fwde-table__glue').text()).toBe('/\u00a0·');
      await check({ state: { ...urlFirst, fullValues: true } });
    });

    it('glues the dot only to a long value: a short one is kept whole on its line anyway', async () => {
      const wrapper = await phone(360, { state: { ...threeState, fullValues: true } });
      const glues = wrapper.find('tbody tr td.fwde-table__dimension').findAll('.fwde-table__glue');
      // "Germany" is short: its glue holds the dot alone ("Search Engines" ends its line, no dot after it)
      expect(glues.map((glue) => glue.element.textContent)).toEqual(['\u00a0·']);
    });

    it('keeps a value open across the switch between one joined column and a column per dimension', async () => {
      const wrapper = await phone(360);
      await wrapper.find('tbody tr td.fwde-table__dimension').trigger('click');
      const scroller = wrapper.findComponent(TableScroller);
      await scroller.vm.$emit('layout', { overflow: false, width: 900 });
      expect(wrapper.find('tbody tr').findAll('td.fwde-table__dimension')[2].find('.fwde-fullvalue').exists()).toBe(true);
      await scroller.vm.$emit('layout', { overflow: false, width: 360 });
      expect(wrapper.find('tbody tr td.fwde-table__dimension .fwde-fullvalue').exists()).toBe(true);
    });

    it('puts the "Others" row\'s name into the one dimension column', async () => {
      const visits = parseState({ fwdeDims: 'channelType,country', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
      const wrapper = await phone(360, { state: visits, cut: true });
      const others = wrapper.find('tr.fwde-table__others');
      expect(others.exists()).toBe(true);
      const cells = others.findAll('td.fwde-table__dimension');
      expect(cells).toHaveLength(1);
      expect(cells[0].text()).toBe('General_Others');
    });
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

  it('"Calculate" is the plugin\'s secondary button (readable on the row\'s tint)', () => {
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

  it('keeps the two dimensions together when the Others row shows', () => {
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

describe('URLs of one host', () => {
  const urlState = parseState({ fwdeDims: 'pageUrl,browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
  const shopRows = [
    {
      label: 'outdoor-shop.example/wandern/zelte/ultraleicht/', secondary_label: 'Firefox', nb_visits: 9,
    },
    { label: 'outdoor-shop.example/', secondary_label: 'Chrome', nb_visits: 4 },
  ];
  const mountRows = async (rowsShown: Record<string, unknown>[], width = 900, extra: Record<string, unknown> = {}) => {
    const wrapper = mount(ResultTable, {
      props: {
        rows: rowsShown, state: urlState, catalog: CATALOG, actionScope: false, currencySymbol: '$', ...extra,
      },
    });
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: false, width });
    return wrapper;
  };
  const shown = (cell: ReturnType<ReturnType<typeof mount>['find']>) => cell.text().replace(/\s+/g, '');

  it('shows the paths and names the host they all share once, in the heading', async () => {
    const wrapper = await mountRows(shopRows);
    const cells = wrapper.findAll('tbody tr').map((tr) => tr.find('td.fwde-table__dimension'));
    expect(cells.map(shown)).toEqual(['/wandern/zelte/ultraleicht/', '/']);
    // the whole URL stays in the title (and in filters, segments and exports, which read the row)
    expect(cells[0].attributes('title')).toBe('outdoor-shop.example/wandern/zelte/ultraleicht/');
    const heads = wrapper.findAll('thead th.fwde-table__dimension');
    expect(heads[0].find('.fwde-table__host').text()).toBe('outdoor-shop.example');
    expect(heads[1].find('.fwde-table__host').exists()).toBe(false);
  });

  it('opens a path by its own length: a short one stays as it is', async () => {
    const wrapper = await mountRows(shopRows);
    const cells = wrapper.findAll('tbody tr').map((tr) => tr.find('td.fwde-table__dimension'));
    expect(cells[0].classes()).toContain('fwde-table__dimension--opens');
    expect(cells[1].classes()).not.toContain('fwde-table__dimension--opens');
  });

  it('measures the column by its paths: with full values on, short paths keep it only as wide as them', async () => {
    const shortPaths = [
      { label: 'outdoor-shop.example/kontakt/', secondary_label: 'Firefox', nb_visits: 9 },
      { label: 'outdoor-shop.example/', secondary_label: 'Chrome', nb_visits: 4 },
    ];
    const wrapper = await mountRows(shortPaths, 900, { state: { ...urlState, fullValues: true } });
    expect(wrapper.findAll('thead th.fwde-table__dimension')[0].classes()).toContain('fwde-table__dimension--fit');
  });

  it('keeps whole URLs when the rows have different hosts', async () => {
    const wrapper = await mountRows([...shopRows, { label: 'blog.example/', secondary_label: 'Edge', nb_visits: 1 }]);
    expect(wrapper.find('thead .fwde-table__host').exists()).toBe(false);
    expect(wrapper.find('tbody tr td.fwde-table__dimension').attributes('title'))
      .toBe('outdoor-shop.example/wandern/zelte/ultraleicht/');
    expect(shown(wrapper.findAll('tbody tr')[2].find('td.fwde-table__dimension'))).toBe('blog.example/');
  });

  it('names the host right under the line of its dimension in the joined heading', async () => {
    const order = (wrapper: ReturnType<typeof mount>) => wrapper.find('thead th.fwde-table__dimension')
      .findAll('.fwde-table__first, .fwde-table__host, .fwde-table__second')
      .map((el: { classes: () => string[] }) => el.classes()[0]);
    // Page URL first: its host under its own line, before the others
    expect(order(await mountRows(shopRows, 360))).toEqual(['fwde-table__first', 'fwde-table__host', 'fwde-table__second']);
    const urlSecond = await mountRows(
      shopRows.map((row) => ({ label: row.secondary_label, secondary_label: row.label, nb_visits: row.nb_visits })),
      360,
      { state: parseState({ fwdeDims: 'browser,pageUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS) },
    );
    expect(order(urlSecond)).toEqual(['fwde-table__first', 'fwde-table__second', 'fwde-table__host']);
  });

  it('lets the host break only after a dot or a hyphen', async () => {
    const host = (await mountRows(shopRows, 360)).find('thead .fwde-table__host').element;
    const parts = Array.from(host.childNodes)
      .filter((node) => node.nodeType !== Node.COMMENT_NODE)
      .map((node) => (node.nodeName === 'WBR' ? '|' : node.textContent))
      .join('');
    expect(parts).toBe('outdoor-|shop.|example');
    // a column per dimension keeps the host on one line: a browser breaks at <wbr> even where the text may not wrap
    expect((await mountRows(shopRows, 900)).find('thead .fwde-table__host').findAll('wbr')).toHaveLength(0);
  });

  it('lets the host break on a phone with one URL column, so it does not widen the column', async () => {
    const one = parseState({ fwdeDims: 'pageUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
    const rows = shopRows.map((row) => ({ label: row.label, nb_visits: row.nb_visits }));
    const phone = await mountRows(rows, 360, { state: one });
    expect(phone.find('thead .fwde-table__host').findAll('wbr').length).toBeGreaterThan(0);
    expect(phone.find('thead .fwde-table__heading--wraps').exists()).toBe(true);
    const wide = await mountRows(rows, 900, { state: one });
    expect(wide.find('thead .fwde-table__host').findAll('wbr')).toHaveLength(0);
    expect(wide.find('thead .fwde-table__heading--wraps').exists()).toBe(false);
  });

  it('keeps the URLs of the joined second line whole where it would name two hosts', async () => {
    const three = parseState({ fwdeDims: 'browser,pageUrl,downloadUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
    const twoHosts = [
      {
        label: 'Firefox', secondary_label: 'outdoor-shop.example/', tertiary_label: 'files.example/a.pdf', nb_visits: 3,
      },
      {
        label: 'Chrome', secondary_label: 'outdoor-shop.example/kontakt/', tertiary_label: 'files.example/b.pdf', nb_visits: 2,
      },
    ];
    const phone = await mountRows(twoHosts, 360, { state: three });
    expect(phone.find('thead .fwde-table__host').exists()).toBe(false);
    expect(phone.find('tbody tr td.fwde-table__dimension').attributes('title'))
      .toBe('Firefox · outdoor-shop.example/ · files.example/a.pdf');
    expect(shown(phone.find('tbody tr td.fwde-table__dimension .fwde-table__second')))
      .toContain('outdoor-shop.example/');
    // on a wide table each column names its own host
    const wide = await mountRows(twoHosts, 900, { state: three });
    expect(wide.findAll('thead .fwde-table__host').map((host) => host.text())).toEqual(['outdoor-shop.example', 'files.example']);
  });

  it('names the host below the joined heading on a phone, the paths in the cells', async () => {
    const wrapper = await mountRows(shopRows, 360, { state: { ...urlState, fullValues: true } });
    const heads = wrapper.findAll('thead th.fwde-table__dimension');
    expect(heads).toHaveLength(1);
    expect(heads[0].find('.fwde-table__host').text()).toBe('outdoor-shop.example');
    const cell = wrapper.find('tbody tr td.fwde-table__dimension');
    expect(cell.find('.fwde-table__first').text().replace(/\s+/g, '')).toBe('/wandern/zelte/ultraleicht/');
    expect(cell.attributes('title')).toBe('outdoor-shop.example/wandern/zelte/ultraleicht/ · Firefox');
  });
});

// the row limit sits at the foot of the table, next to the row count (the page puts it there)
describe('row limit slot', () => {
  it('stands in the footer line', () => {
    const wrapper = mount(ResultTable, {
      props: {
        rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$',
      },
      slots: { limit: '<span class="probe-limit">limit</span>' },
    });
    expect(wrapper.find('.fwde-table__footer .probe-limit').exists()).toBe(true);
  });
});

// an archived result on the exploration page: filtering or breaking down a row would change what the archive holds
// and lose the result, so the row menu says why it cannot; the row's visits stay
describe('rows that cannot be filtered on this page', () => {
  it('give every row menu the reason', () => {
    const wrapper = mount(ResultTable, {
      props: {
        rows, state, catalog: CATALOG, actionScope: false, currencySymbol: '$', visitsLogEnabled: true,
        filterBlocked: 'Filtering needs a shorter period.',
      },
    });
    const menus = wrapper.findAllComponents(RowMenu);
    expect(menus.length).toBe(2);
    menus.forEach((menu) => expect(menu.props('filterReason')).toBe('Filtering needs a shorter period.'));
  });

  it('leave the row\'s own reason when nothing blocks them', () => {
    const menus = table().findAllComponents(RowMenu);
    expect(menus[0].props('filterReason')).toBe('');
  });
});
