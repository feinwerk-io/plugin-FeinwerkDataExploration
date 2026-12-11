/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { flushPromises, mount } from '@vue/test-utils';
import RawCoverageWarning from '../src/RawCoverageWarning.vue';
import CompareTable from '../src/CompareTable.vue';
import {
  columnWarnings, createCoverageLoader, CoverageRequest, cutHash,
} from '../src/rawCoverage';
import { parseState } from '../src/state';
import { CATALOG, LIMITS } from './fixtures';
import { ComparisonColumn, RawCoverage } from '../src/types';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => {
  const { defineComponent, h } = jest.requireActual('vue');
  return {
    translate: (key: string, ...params: string[]) => [key, ...params].join(' '),
    Matomo: { language: 'en' },
    ComparisonsStoreInstance: { getSeriesColorName: (seriesIndex: number) => `series${seriesIndex}` },
    NumberFormatter: {
      formatNumber: (v: number) => String(v),
      formatPercent: (v: number) => `${v} %`,
      formatCurrency: (v: number) => `$${v}`,
    },
    Alert: defineComponent({
      props: { severity: { type: String, default: '' } },
      render() {
        return h('div', { class: `alert alert-${this.severity}` }, this.$slots.default?.());
      },
    }),
  };
}, { virtual: true });

function result(over: Partial<RawCoverage> = {}): RawCoverage {
  return {
    first: '2026-11-01',
    last: '2026-11-30',
    checkedDays: 30,
    complete: true,
    missingDays: 0,
    missingRanges: [],
    incompleteDays: [],
    dataFrom: null,
    leadingGapDays: 0,
    noRawData: false,
    ...over,
  };
}

describe('the raw data warning', () => {
  const warning = {
    intro: 'Raw data is missing:',
    lines: ['This period (November 2026): 3 of 30 days missing', 'Compared period (November 2025): no raw data'],
    beforeData: null,
  };

  it('shows one warning box with a line per affected period', () => {
    const box = mount(RawCoverageWarning, { props: { warning, cut: null } });

    expect(box.findAll('.alert-warning')).toHaveLength(1);
    expect(box.find('.fwde-rawcoverage__intro').text()).toBe('Raw data is missing:');
    expect(box.findAll('.fwde-rawcoverage__lines li').map((li) => li.text())).toEqual(warning.lines);
  });

  it('shows the single sentence of a period without a list', () => {
    const box = mount(RawCoverageWarning, {
      props: {
        warning: { intro: 'Raw data is missing for 3 of the period\'s 30 days.', lines: [], beforeData: null },
        cut: { label: 'Show from November 5, 2026', title: '' },
      },
    });

    expect(box.findAll('.alert-warning')).toHaveLength(1);
    expect(box.find('.fwde-rawcoverage__intro').text()).toBe('Raw data is missing for 3 of the period\'s 30 days.');
    expect(box.find('.fwde-rawcoverage__lines').exists()).toBe(false);
    expect(box.find('button.fwde-rawcoverage__cut').exists()).toBe(true);
  });

  it('offers the cut only when every period can be cut alike, names it, and asks for it', async () => {
    expect(mount(RawCoverageWarning, { props: { warning, cut: null } }).find('button').exists()).toBe(false);

    const cut = {
      label: 'Leave out the first 12 days of each period',
      title: 'November 13, 2026 to November 30, 2026; November 13, 2025 to November 30, 2025',
    };
    const box = mount(RawCoverageWarning, { props: { warning, cut } });
    const button = box.find('button.fwde-rawcoverage__cut');
    expect(button.text()).toBe(cut.label);
    expect(button.attributes('title')).toBe(cut.title);
    await button.trigger('click');
    expect(box.emitted('cut')).toHaveLength(1);
  });

  it('shows the website\'s first day with data on its own line, also without a warning', () => {
    const box = mount(RawCoverageWarning, {
      props: { warning: { intro: '', lines: [], beforeData: 'No data before March 3, 2026.' }, cut: null },
    });

    expect(box.find('.alert-warning').exists()).toBe(false);
    expect(box.findAll('.fwde-rawcoverage__before')).toHaveLength(1);
    expect(box.find('.fwde-rawcoverage__before').text()).toBe('No data before March 3, 2026.');
  });

  it('shows nothing for complete periods', () => {
    const box = mount(RawCoverageWarning, {
      props: { warning: { intro: '', lines: [], beforeData: null }, cut: null },
    });

    expect(box.find('.alert').exists()).toBe(false);
  });
});

describe('the raw data check\'s requests', () => {
  const own: CoverageRequest = {
    key: 'own', period: 'month', date: '2026-11-01', columns: [],
  };
  const compared: CoverageRequest = {
    key: 'month|2025-11-01', period: 'month', date: '2025-11-01', columns: [2],
  };

  it('asks each period once and hands the results over by request', async () => {
    const load = jest.fn((period: string, date: string) => Promise.resolve(result({ first: date })));
    const seen: Record<string, RawCoverage>[] = [];
    const loader = createCoverageLoader(load, (results) => seen.push(results));

    loader.update([own, compared]);
    await flushPromises();

    expect(load.mock.calls.map((call) => [call[0], call[1]])).toEqual([
      ['month', '2026-11-01'], ['month', '2025-11-01'],
    ]);
    const last = seen[seen.length - 1];
    expect(Object.keys(last).sort()).toEqual(['month|2025-11-01', 'own']);
    expect(last.own.first).toBe('2026-11-01');
  });

  it('asks nothing again while only the definition changes', async () => {
    const load = jest.fn(() => Promise.resolve(result()));
    const loader = createCoverageLoader(load, () => undefined);

    loader.update([own, compared]);
    await flushPromises();
    loader.update([own, compared]);
    loader.update([{ ...own }]);
    await flushPromises();

    expect(load).toHaveBeenCalledTimes(2);
  });

  it('shows no warning when the check fails', async () => {
    const load = jest.fn(() => Promise.reject(new Error('timeout')));
    const seen: Record<string, RawCoverage>[] = [];
    const loader = createCoverageLoader(load, (results) => seen.push(results));

    loader.update([own]);
    await flushPromises();

    expect(seen.every((results) => Object.keys(results).length === 0)).toBe(true);
  });

  it('stops the open requests when the page goes', () => {
    const signals: AbortSignal[] = [];
    const loader = createCoverageLoader((period, date, abort) => {
      signals.push(abort.signal);
      return new Promise(() => undefined);
    }, () => undefined);

    loader.update([own, compared]);
    loader.stop();

    expect(signals.map((signal) => signal.aborted)).toEqual([true, true]);
  });
});

describe('cutHash', () => {
  it('moves the own and every compared period by the same days, as ranges', () => {
    const hash = {
      category: 'x', period: 'month', date: '2026-11-01', comparePeriods: ['month'], compareDates: ['2025-11-01'],
    };
    const results = {
      'month|2025-11-01': result({ first: '2025-11-01', last: '2025-11-30' }),
    };

    expect(cutHash(hash, result(), results, 12)).toEqual({
      category: 'x',
      period: 'range',
      date: '2026-11-13,2026-11-30',
      comparePeriods: ['range'],
      compareDates: ['2025-11-13,2025-11-30'],
    });
  });

  it('cuts the own period alone without compared periods', () => {
    expect(cutHash({ period: 'month', date: '2026-11-01' }, result(), {}, 3)).toEqual({
      period: 'range', date: '2026-11-04,2026-11-30',
    });
  });
});

describe('columnWarnings', () => {
  it('names the line of an affected period on each of its columns (by index)', () => {
    const requests: CoverageRequest[] = [
      {
        key: 'own', period: 'month', date: '2026-11-01', columns: [1, 2],
      },
      {
        key: 'month|2025-11-01', period: 'month', date: '2025-11-01', columns: [3],
      },
    ];

    expect(columnWarnings(requests, { 'month|2025-11-01': 'Compared period: no raw data' })).toEqual({
      2: 'Compared period: no raw data',
    });
    expect(columnWarnings(requests, { own: 'This period: 3 missing' })).toEqual({
      0: 'This period: 3 missing', 1: 'This period: 3 missing',
    });
  });
});

describe('the comparison table', () => {
  const state = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
  const columns: ComparisonColumn[] = [
    {
      segment: '', period: 'month', date: '2026-11-01', title: 'November 2026', kind: 'own',
    },
    {
      segment: '', period: 'month', date: '2025-11-01', title: 'November 2025', kind: 'period',
    },
  ];
  const rows = [
    {
      label: 'Total', fwde_total: 1, nb_visits: 10, nb_visits__c1: 4,
    },
    {
      label: 'Chrome', nb_visits: 7, nb_visits__share: 70, nb_visits__c1: 3, nb_visits__c1__change: -57,
    },
  ];

  it('marks the column whose period lacks raw data', () => {
    const table = mount(CompareTable, {
      props: {
        rows,
        state,
        catalog: CATALOG,
        columns,
        columnErrors: {},
        columnWarnings: { 1: 'Compared period (November 2025): no raw data' },
        actionScope: false,
        currencySymbol: '$',
      },
    });

    const marks = table.findAll('.fwde-compare__rawmark');
    expect(marks).toHaveLength(1);
    expect(marks[0].attributes('role')).toBe('img');
    // a short name: a header's name is read with each of its cells, the box above has the whole line
    expect(marks[0].attributes('aria-label')).toBe('FeinwerkDataExploration_RawCoverageColumnMark');
    expect(marks[0].attributes('title')).toBe('Compared period (November 2025): no raw data');
    const headers = table.findAll('th.fwde-compare__column');
    expect(headers[1].find('.fwde-compare__rawmark').exists()).toBe(true);
    expect(headers[0].find('.fwde-compare__rawmark').exists()).toBe(false);
  });
});
