/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import CompareTable from '../src/CompareTable.vue';
import TableScroller from '../src/TableScroller.vue';
import { parseState } from '../src/state';
import { pretendValuesCut } from './cutValues';
import { CATALOG, LIMITS } from './fixtures';
import { ComparisonColumn } from '../src/types';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string, ...params: string[]) => [key, ...params].join(' '),
  Matomo: { language: 'en' },
  ComparisonsStoreInstance: { getSeriesColorName: (seriesIndex: number) => `series${seriesIndex}` },
  NumberFormatter: {
    formatNumber: (v: number) => String(v),
    formatPercent: (v: number) => `${v} %`,
    formatCurrency: (v: number) => `$${v}`,
  },
}), { virtual: true });

const state = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
const columns: ComparisonColumn[] = [
  {
    segment: '', period: 'day', date: '2026-11-13', title: 'All visits', kind: 'own',
  },
  {
    segment: 'browserCode==FF', period: 'day', date: '2026-11-13', title: 'Firefox', kind: 'segment',
  },
  {
    segment: '', period: 'day', date: '2026-11-12', title: 'Nov 12', kind: 'period',
  },
];
const rows = [
  {
    label: 'Total', fwde_total: 1, nb_visits: 10, bounce_rate: 0.5, nb_visits__c1: 4, bounce_rate__c1: 0.25, nb_visits__c2: 8, bounce_rate__c2: 0.4,
  },
  {
    label: 'Chrome', nb_visits: 7, nb_visits__share: 70, bounce_rate: 0.5, nb_visits__c1: 3, nb_visits__c1__share: 75, bounce_rate__c1: 0.25, nb_visits__c2: 5, nb_visits__c2__change: 40, bounce_rate__c2: 0.4, bounce_rate__c2__change: 25,
  },
];

function table(columnErrors: Record<number, string> = {}) {
  return mount(CompareTable, {
    props: {
      rows, state, catalog: CATALOG, columns, columnErrors, actionScope: false, currencySymbol: '$',
    },
  });
}

describe('comparison table', () => {
  it('on a phone joins the dimensions of a row into one column, the total row\'s name in it, a tap opening its long values', async () => {
    const three = parseState({ fwdeDims: 'browser,country,pageUrl', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const url = 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/';
    const threeRows = rows.map((row) => (row.fwde_total ? row : { ...row, secondary_label: 'Germany', tertiary_label: url }));
    const wrapper = mount(CompareTable, {
      props: {
        rows: threeRows, state: three, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
      },
    });
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
    const heads = wrapper.findAll('thead th.fwde-table__dimension');
    expect(heads).toHaveLength(1);
    expect(heads[0].find('.fwde-table__first').text()).toBe('Browser');
    expect(heads[0].find('.fwde-table__second').text().replace(/\s+/g, ' ')).toBe('Country · Page URL');
    expect(heads[0].classes()).toContain('fwde-table__joined');
    // the compared columns' headings (name and dates) may wrap on a phone, so a whole column fits beside the dimensions
    expect(wrapper.find('table').classes()).toContain('fwde-table__table--joined');
    const total = wrapper.findAll('tr.fwde-compare__total td.fwde-table__dimension');
    expect(total.map((td) => td.text())).toEqual(['Total']);
    const cells = wrapper.findAll('tbody tr:not(.fwde-compare__total) td.fwde-table__dimension');
    expect(cells).toHaveLength(1);
    expect(cells[0].classes()).toContain('fwde-table__joined');
    expect(cells[0].attributes('title')).toBe(`Chrome · Germany · ${url}`);
    expect(cells[0].find('.fwde-table__first').text()).toBe('Chrome');
    expect(cells[0].find('.fwde-table__second').text()).toMatch(/^Germany\s·\s/);
    await cells[0].trigger('click');
    // the one row's URL shows its path, its host named in the heading (the title keeps the whole URL)
    expect(wrapper.find('tbody td.fwde-table__joined .fwde-fullvalue--long').text()).toBe('/wandern/zelte/ultraleicht/');
    expect(wrapper.find('thead .fwde-table__host').text()).toBe('outdoor-shop-demo.example');
    // a table of 600 pixels or more keeps a column per dimension
    await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 900 });
    expect(wrapper.findAll('thead th.fwde-table__dimension')).toHaveLength(3);
    expect(wrapper.find('table').classes()).not.toContain('fwde-table__table--joined');
  });

  it('on a phone keeps each dot inside the value before it, so a line never starts with a dot', async () => {
    // the dot after the second value, here a long one, of three
    const urlFirst = parseState({ fwdeDims: 'browser,pageUrl,country', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const url = 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/';
    const urlRows = rows.map((row) => (row.fwde_total ? row : { ...row, secondary_label: url, tertiary_label: 'Germany' }));
    const mounted = async (shown: typeof urlFirst) => {
      const wrapper = mount(CompareTable, {
        props: {
          rows: urlRows, state: shown, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
        },
      });
      await wrapper.findComponent(TableScroller).vm.$emit('layout', { overflow: true, width: 360 });
      const cell = wrapper.find('tbody tr:not(.fwde-compare__total) td.fwde-table__joined');
      const dots = cell.findAll('.fwde-table__join');
      expect(dots).toHaveLength(1);
      expect(dots[0].element.closest('.fwde-ellipsis--long, .fwde-fullvalue--long')).not.toBeNull();
      expect(dots[0].element.textContent).toBe('\u00a0·');
      expect(cell.find('.fwde-table__second').text().replace(/\s+/g, ' ')).toMatch(/^\S.* · Germany$/);
      return cell;
    };
    const cell = await mounted(urlFirst);
    await cell.trigger('click');
    expect(cell.find('.fwde-fullvalue--long .fwde-table__glue').text()).toBe('/\u00a0·');
    const full = await mounted({ ...urlFirst, fullValues: true });
    expect(full.find('.fwde-fullvalue--long .fwde-table__glue').text()).toBe('/\u00a0·');
  });

  it('keeps three dimensions together: every dimension column but the last is only as wide as its values', () => {
    const three = parseState({ fwdeDims: 'browser,country,pageUrl', fwdeMetrics: 'nb_visits,bounce_rate' }, CATALOG, LIMITS);
    const threeRows = rows.map((row) => (row.fwde_total ? row : {
      ...row, secondary_label: 'Germany', tertiary_label: 'outdoor-shop-demo.example/wandern/zelte/',
    }));
    const wrapper = mount(CompareTable, {
      props: {
        rows: threeRows, state: three, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
      },
    });
    expect(wrapper.findAll('thead th.fwde-table__dimension').map((th) => th.classes().includes('fwde-table__dimension--fit')))
      .toEqual([true, true, false]);
  });

  it('shortens a value opened by a click when all values are shortened again', async () => {
    const longRows = rows.map((row) => (row.fwde_total ? row : { ...row, label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/' }));
    const shown = mount(CompareTable, {
      props: {
        rows: longRows, state, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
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
    const shown = mount(CompareTable, {
      props: {
        rows: longRows, state, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
      },
    });
    const cells = () => shown.findAll('tbody td.fwde-table__dimension').filter((td) => td.classes().includes('fwde-table__dimension--opens'));
    await cells()[0].trigger('click');
    expect(cells()[0].find('.fwde-fullvalue--long').text()).toBe('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
    expect(cells()[1].find('.fwde-ellipsis').exists()).toBe(true);
  });

  it('shows a long value in full when the full values switch is on', async () => {
    const longRows = rows.map((row) => (row.fwde_total ? row : { ...row, label: 'outdoor-shop-demo.example/wandern/zelte/ultraleicht/' }));
    const props = {
      rows: longRows, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
    };
    const fits = mount(CompareTable, { props: { ...props, state } });
    await fits.vm.$nextTick();
    expect(fits.find('.fwde-table__full').exists()).toBe(false);
    const restore = pretendValuesCut();
    const short = mount(CompareTable, { props: { ...props, state } });
    await short.vm.$nextTick();
    restore();
    expect(short.find('tbody .fwde-ellipsis__tail').exists()).toBe(true);
    const full = mount(CompareTable, { props: { ...props, state: { ...state, fullValues: true } } });
    expect(full.find('tbody .fwde-ellipsis').exists()).toBe(false);
    expect(full.find('tbody .fwde-fullvalue').text()).toBe('outdoor-shop-demo.example/wandern/zelte/ultraleicht/');
    expect(short.find('.fwde-table__footer .fwde-table__full').exists()).toBe(true);
    expect(full.find('.fwde-table__footer .fwde-table__full').text()).toBe('FeinwerkDataExploration_ShortenValues');
  });

  it('one header group per metric over its columns, with the column titles below', () => {
    const groups = table().findAll('.fwde-compare__group');
    expect(groups).toHaveLength(2);
    expect(groups[0].attributes('colspan')).toBe('3');
    expect(table().findAll('.fwde-compare__column').map((th) => th.text()))
      .toEqual(['All visits', 'Firefox', 'Nov 12', 'All visits', 'Firefox', 'Nov 12']);
  });

  it('keeps each word of a compared period whole, so a heading that wraps on a phone never breaks inside a date', () => {
    const periods: ComparisonColumn[] = columns.map((column, n) => ({
      ...column, segmentTitle: column.title, periodTitle: n === 2 ? 'From 2026-11-09 to 2026-11-15' : 'From 2026-11-16 to 2026-11-22',
    }));
    const wrapper = mount(CompareTable, {
      props: {
        rows, state, catalog: CATALOG, columns: periods, columnErrors: {}, actionScope: false, currencySymbol: '$',
      },
    });
    const period = wrapper.findAll('.fwde-compare__column')[2].find('.fwde-compare__period');
    expect(period.findAll('.fwde-compare__word').map((word) => word.text()))
      .toEqual(['From', '2026-11-09', 'to', '2026-11-15']);
    // the words read as before, a space between them
    expect(period.element.textContent).toBe('From 2026-11-09 to 2026-11-15');
  });

  it('shares for counts in own and segment columns, changes in period columns, none for rates', () => {
    const cells = table().findAll('tbody tr')[1].findAll('.fwde-compare__cell');
    expect(cells[0].find('.fwde-compare__extra').text()).toBe('70 %');
    expect(cells[1].find('.fwde-compare__extra').text()).toBe('75 %');
    expect(cells[2].find('.fwde-compare__extra').text()).toBe('+40 %');
    expect(cells[3].find('.fwde-compare__extra').exists()).toBe(false);
    expect(cells[5].find('.fwde-compare__extra').text()).toBe('+25 %');
  });

  it('a bar behind each count, scaled against the metric\'s largest value in all its columns', () => {
    const cells = table().findAll('tbody tr')[1].findAll('.fwde-compare__cell');
    // Chrome: 7 own, 3 Firefox, 5 Nov 12: the largest of the metric is 7
    expect(cells.slice(0, 3).map((c) => c.attributes('style'))).toEqual([
      '--fwde-bar: 100%;', '--fwde-bar: 42.9%;', '--fwde-bar: 71.4%;',
    ]);
    expect(cells[3].classes()).not.toContain('fwde-cellbar');
    expect(table().find('.fwde-compare__bar').exists()).toBe(false);
  });

  it('no bar in the total row or in a failing column', () => {
    expect(table().findAll('tbody tr')[0].find('.fwde-cellbar').exists()).toBe(false);
    const cells = table({ 1: 'Column Firefox: failed' }).findAll('tbody tr')[1].findAll('.fwde-compare__cell');
    expect(cells[1].classes()).not.toContain('fwde-cellbar');
  });

  it('each column with the dot of Matomo\'s comparison colour, groups apart', () => {
    const heads = table().findAll('.fwde-compare__column');
    expect(heads.slice(0, 3).map((th) => th.find('.fwde-compare__dot').attributes('data-name')))
      .toEqual(['series0', 'series1', 'series2']);
    expect(heads.map((th) => th.classes().includes('fwde-compare__group-start')))
      .toEqual([true, false, false, true, false, false]);
    const cells = table().findAll('tbody tr')[1].findAll('.fwde-compare__cell');
    expect(cells.map((td) => td.classes().includes('fwde-compare__group-start')))
      .toEqual([true, false, false, true, false, false]);
  });

  it('the total row comes first and has no row menu', () => {
    const totalRow = table().findAll('tbody tr')[0];
    expect(totalRow.classes()).toContain('fwde-compare__total');
    expect(totalRow.find('.fwde-rowmenu').exists()).toBe(false);
    expect(table().findAll('tbody tr')[1].find('.fwde-rowmenu').exists()).toBe(true);
  });

  it('a failing column keeps the others', () => {
    const cells = table({ 2: 'Column Nov 12: too long' }).findAll('tbody tr')[1].findAll('.fwde-compare__cell');
    expect(cells[2].text()).toBe('');
    expect(cells[1].text()).toContain('3');
  });
});

describe('overcount hint while comparing', () => {
  it('shows below the comparison table too', () => {
    const wrapper = mount(CompareTable, {
      props: {
        rows,
        state: parseState({ fwdeDims: 'pageUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS),
        catalog: CATALOG,
        columns,
        actionScope: true,
        currencySymbol: '$',
      },
    });
    expect(wrapper.find('.fwde-table__overcount').text()).toBe('FeinwerkDataExploration_OvercountHintVisit');
  });
});

describe('total row and number conditions', () => {
  const mountWith = (hash: Record<string, string>) => mount(CompareTable, {
    props: {
      rows,
      state: parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits', ...hash }, CATALOG, LIMITS),
      catalog: CATALOG,
      columns,
      actionScope: false,
      currencySymbol: '$',
    },
  });

  it('says the total and the shares count the rows a number condition hides', () => {
    expect(mountWith({ fwdeFilters: 'nb_visits~gt~2' }).find('.fwde-table__totals-note').text())
      .toBe('FeinwerkDataExploration_TotalsNumberConditions');
  });

  it('says nothing with text conditions only', () => {
    expect(mountWith({ fwdeFilters: 'label~contains~Fire' }).find('.fwde-table__totals-note').exists()).toBe(false);
    expect(mountWith({}).find('.fwde-table__totals-note').exists()).toBe(false);
  });
});

// the row limit sits at the foot of the table, next to the row count (the page puts it there)
describe('row limit slot', () => {
  it('stands in the footer line', () => {
    const wrapper = mount(CompareTable, {
      props: {
        rows, state, catalog: CATALOG, columns, columnErrors: {}, actionScope: false, currencySymbol: '$',
      },
      slots: { limit: '<span class="probe-limit">limit</span>' },
    });
    expect(wrapper.find('.fwde-table__footer .probe-limit').exists()).toBe(true);
  });
});
