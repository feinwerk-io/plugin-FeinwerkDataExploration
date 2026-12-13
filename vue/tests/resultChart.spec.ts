/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import ResultChart from '../src/ResultChart.vue';
import { parseState } from '../src/state';
import { CATALOG, LIMITS } from './fixtures';
import { ResultRow } from '../src/api';
import { ComparisonColumn } from '../src/types';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string, ...params: string[]) => [key, ...params].join(' '),
  ActivityIndicator: { name: 'ActivityIndicator', template: '<div class="loadingPiwik" />' },
  Matomo: { language: 'en' },
  ComparisonsStoreInstance: { getSeriesColorName: (seriesIndex: number) => `series${seriesIndex}` },
  NumberFormatter: {
    formatNumber: (v: number) => String(v),
    formatPercent: (v: number) => `${v} %`,
    formatCurrency: (v: number) => `$${v}`,
  },
}), { virtual: true });

const state = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits', fwdeChartType: 'trend' }, CATALOG, LIMITS);
const rows = Array.from({ length: 12 }, (_, i) => ({ label: `Browser ${i}`, nb_visits: 12 - i }));

function chart(extra: Record<string, unknown>) {
  return mount(ResultChart, {
    props: {
      rows,
      state,
      catalog: CATALOG,
      metric: 'nb_visits',
      actionScope: false,
      currencySymbol: '$',
      chartType: 'trend',
      showTypeSwitch: true,
      ...extra,
    },
  });
}

const twoLines = [
  {
    label: 'Chrome', time: '2026-03-27', fwde_line: 0, nb_visits: 3,
  },
  {
    label: 'Chrome', time: '2026-03-28', fwde_line: 0, nb_visits: 4,
  },
  {
    label: 'Firefox', time: '2026-03-27', fwde_line: 1, nb_visits: null,
  },
  {
    label: 'Firefox', time: '2026-03-28', fwde_line: 1, nb_visits: 2,
  },
];

describe('ResultChart, the look of Matomo\'s graphs', () => {
  it('puts the legend below the chart, as Matomo 6 does', () => {
    const html = chart({ trendRows: twoLines }).html();
    expect(html.indexOf('fwde-chart__legend')).toBeGreaterThan(html.indexOf('</svg>'));
  });

  it('labels a month weekly', () => {
    const october = Array.from({ length: 31 }, (_, d) => ({
      label: 'Chrome', time: `2026-10-${String(d + 1).padStart(2, '0')}`, fwde_line: 0, nb_visits: d,
    }));
    const visible = chart({ trendRows: october }).findAll('.fwde-chart__category-tick')
      .filter((t) => (t.attributes('style') || '').indexOf('display: none') < 0)
      .map((t) => t.text());
    expect(visible).toEqual(['Thu, Oct 1', 'Thu, Oct 8', 'Thu, Oct 15', 'Thu, Oct 22', 'Thu, Oct 29']);
  });

  it('labels the hours of a single day as times, and names the day in the tooltip', async () => {
    const hours = Array.from({ length: 24 }, (_, h) => ({
      label: 'Chrome', time: String(h), fwde_line: 0, nb_visits: h,
    }));
    // Matomo's hour labels in English with a 24-hour clock are bare numbers ("HH")
    const hourLabels = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
    const wrapper = chart({ trendRows: hours, hourLabels, periodDays: ['2026-10-22'] });
    const visible = wrapper.findAll('.fwde-chart__category-tick')
      .filter((t) => (t.attributes('style') || '').indexOf('display: none') < 0)
      .map((t) => t.text());
    expect(visible[0]).toBe('00:00');
    expect(visible).toContain('12:00');
    expect(wrapper.find('.fwde-chart__axis-title').text())
      .toBe('FeinwerkDataExploration_TrendHours Thursday, October 22, 2026');
    await wrapper.findAll('.fwde-chart__hover')[14].trigger('mouseenter');
    expect(wrapper.find('h3.evolution-tooltip-header').text()).toBe('Thursday, October 22, 2026, 14:00');
  });

  it('has no axis caption for days', () => {
    expect(chart({ trendRows: twoLines }).find('.fwde-chart__axis-title').exists()).toBe(false);
  });

  it('has three value ticks and a faint line at each labelled day', () => {
    const wrapper = chart({ trendRows: twoLines });
    expect(wrapper.findAll('.fwde-chart__value-tick')).toHaveLength(3);
    expect(wrapper.findAll('.fwde-chart__day-grid')).toHaveLength(2);
  });

  it('writes the days as Matomo does', () => {
    const ticks = chart({ trendRows: twoLines }).findAll('.fwde-chart__category-tick').map((t) => t.text());
    expect(ticks).toEqual(['Fri, Mar 27', 'Sat, Mar 28']);
  });

  it('shows one tooltip with every line\'s value for the hovered day', async () => {
    const wrapper = chart({ trendRows: twoLines });
    expect(wrapper.find('.fwde-chart__tooltip').exists()).toBe(false);
    await wrapper.findAll('.fwde-chart__hover')[1].trigger('mouseenter');
    const tooltip = wrapper.find('.fwde-chart__tooltip');
    expect(tooltip.classes()).toContain('ui-tooltip');
    expect(tooltip.find('.ui-tooltip-content h3.evolution-tooltip-header').text()).toBe('Saturday, March 28, 2026');
    expect(tooltip.findAll('.fwde-chart__tooltip-row').map((r) => r.text())).toEqual(['4 Chrome', '2 Firefox']);
    await wrapper.find('svg').trigger('mouseleave');
    expect(wrapper.find('.fwde-chart__tooltip').exists()).toBe(false);
  });

  it('moves the tooltip with the arrow keys and closes it on leaving', async () => {
    const wrapper = chart({ trendRows: twoLines });
    const svg = wrapper.find('svg');
    expect(svg.attributes('tabindex')).toBe('0');
    await svg.trigger('focus');
    expect(wrapper.find('h3.evolution-tooltip-header').text()).toBe('Friday, March 27, 2026');
    await svg.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('h3.evolution-tooltip-header').text()).toBe('Saturday, March 28, 2026');
    await svg.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.find('h3.evolution-tooltip-header').text()).toBe('Saturday, March 28, 2026');
    await svg.trigger('blur');
    expect(wrapper.find('.fwde-chart__tooltip').exists()).toBe(false);
  });

  it('shows dots only for the hovered day and for single points', async () => {
    const lonely = [...twoLines, {
      label: 'Safari', time: '2026-03-27', fwde_line: 2, nb_visits: 5,
    }, {
      label: 'Safari', time: '2026-03-28', fwde_line: 2, nb_visits: null,
    }];
    const wrapper = chart({ trendRows: lonely });
    // Safari's only value (day 1) and Firefox's only value (day 2) have no line
    expect(wrapper.findAll('circle.fwde-chart__point')).toHaveLength(2);
    await wrapper.findAll('.fwde-chart__hover')[1].trigger('mouseenter');
    expect(wrapper.findAll('circle.fwde-chart__point')).toHaveLength(3);
  });

  it('colours comparison lines as Matomo\'s comparison does', () => {
    const compared = twoLines.map((row) => ({ ...row, fwde_kind: row.fwde_line === 0 ? 'own' : 'segment' }));
    const series = chart({ trendRows: compared }).findAll('g.fwde-chart__series');
    expect(series.map((g) => g.attributes('data-name'))).toEqual(['series0', 'series1']);
    expect(series[1].classes()).toContain('comparison-series-color');
    const plain = chart({ trendRows: twoLines }).findAll('g.fwde-chart__series');
    expect(plain[1].classes()).not.toContain('comparison-series-color');
  });
});

describe('ResultChart, trend', () => {
  it('shows neither a note nor an empty chart while the trend loads', () => {
    const wrapper = chart({ trendRows: null, trendLoading: true });
    expect(wrapper.find('.fwde-chart__note').exists()).toBe(false);
    expect(wrapper.find('svg').exists()).toBe(false);
  });

  it('shows no empty chart when the trend has no lines (an error)', () => {
    const wrapper = chart({ trendRows: null, trendLoading: false });
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.find('.fwde-chart__note').exists()).toBe(false);
  });

  it('draws the lines it has', () => {
    const wrapper = chart({
      trendRows: [
        {
          label: 'Browser 0', time: '2026-03-27', fwde_line: 0, nb_visits: 3,
        },
        {
          label: 'Browser 0', time: '2026-03-28', fwde_line: 0, nb_visits: 4,
        },
      ],
      trendLoading: false,
    });
    expect(wrapper.findAll('path.fwde-chart__line')).toHaveLength(1);
    expect(wrapper.find('.fwde-chart__note').text()).toContain('FeinwerkDataExploration_TrendFirstRows 1 12');
  });
});

describe('ResultChart, grouped bars while comparing', () => {
  const barState = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
  const column = (title: string, kind: ComparisonColumn['kind']): ComparisonColumn => ({
    segment: '', period: 'range', date: '2026-03-27,2026-03-30', title, kind,
  });
  const columns = [column('All visits', 'own'), column('Mobile visitors', 'segment'), column('Previous', 'period')];
  const compared: ResultRow[] = [
    {
      label: 'Chrome', nb_visits: 10, nb_visits__c1: 4, nb_visits__c2: 8, nb_visits__c2__change: 25,
    },
    {
      label: 'Firefox', nb_visits: 20, nb_visits__c1: 6, nb_visits__c2: 16, nb_visits__c2__change: 25,
    },
    {
      label: 'Safari', nb_visits: 5, nb_visits__c1: 2, nb_visits__c2: 4, nb_visits__c2__change: 25,
    },
  ];
  const grouped = (compareColumns: ComparisonColumn[]) => mount(ResultChart, {
    props: {
      rows: compared,
      state: barState,
      catalog: CATALOG,
      metric: 'nb_visits',
      actionScope: false,
      currencySymbol: '$',
      chartType: 'bar',
      compareColumns,
    },
  });

  it('one bar per comparison column and row, in Matomo\'s comparison colours', () => {
    const bars = grouped(columns).findAll('rect.fwde-chart__bar');
    expect(bars).toHaveLength(9);
    expect(bars.slice(0, 3).map((b) => b.attributes('data-name'))).toEqual(['series0', 'series1', 'series2']);
    expect(bars[1].classes()).toContain('comparison-series-color');
  });

  it('names the columns in a legend below the chart, bars without dashes', () => {
    const chart = grouped(columns);
    expect(chart.findAll('.fwde-chart__legend-item').map((li) => li.text()))
      .toEqual(['All visits', 'Mobile visitors', 'Previous']);
    expect(chart.findAll('.fwde-chart__swatch--dashed')).toHaveLength(0);
  });

  it('names the column, the row, the value and a period\'s change in each bar\'s tooltip', () => {
    const titles = grouped(columns).findAll('g.fwde-chart__group title').map((t) => t.text());
    expect(titles[2]).toContain('Previous');
    expect(titles[2]).toContain('Firefox');
    expect(titles[2]).toContain('16');
    expect(titles[2]).toContain('+25 %');
    expect(titles[1]).not.toContain('%');
  });

  it('never overlaps the next row, also with four and ten columns', () => {
    // every column has a value, so each row draws one bar per column (the last bar of row 0 is bars[n - 1])
    const full: ResultRow[] = compared.map((row) => {
      const values: ResultRow = { ...row };
      for (let c = 1; c < 10; c += 1) {
        values[`nb_visits__c${c}`] = Number(row.nb_visits) - c / 10;
      }
      return values;
    });
    [4, 10].forEach((count) => {
      const many = Array.from({ length: count }, (_, c) => column(`Column ${c}`, c ? 'segment' : 'own'));
      const bars = mount(ResultChart, {
        props: {
          rows: full,
          state: barState,
          catalog: CATALOG,
          metric: 'nb_visits',
          actionScope: false,
          currencySymbol: '$',
          chartType: 'bar',
          compareColumns: many,
        },
      }).findAll('rect.fwde-chart__bar');
      expect(bars).toHaveLength(3 * count);
      const lastOfFirstRow = bars[count - 1];
      const firstOfSecondRow = bars[count];
      expect(Number(firstOfSecondRow.attributes('y')))
        .toBeGreaterThanOrEqual(Number(lastOfFirstRow.attributes('y')) + Number(lastOfFirstRow.attributes('height')));
    });
  });

  it('labels the trend\'s comparison lines like the bars: segment and period', () => {
    const withTitles = (title: string, segment: string, period: string, kind: ComparisonColumn['kind']) => ({
      ...column(title, kind), segmentTitle: segment, periodTitle: period,
    });
    const trendColumns = [
      withTitles('All visits, Nov 2026', 'All visits', 'Nov 2026', 'own'),
      withTitles('Mobile visitors', 'Mobile visitors', 'Nov 2026', 'segment'),
      withTitles('Oct 2026', 'All visits', 'Oct 2026', 'period'),
    ];
    const lines = [0, 1, 2].flatMap((line) => ['2026-03-27', '2026-03-28'].map((time) => ({
      label: `server title ${line}`, time, fwde_line: line, fwde_kind: line ? 'segment' : 'own', nb_visits: 3 + line,
    })));
    const legend = mount(ResultChart, {
      props: {
        rows: compared,
        state: barState,
        catalog: CATALOG,
        metric: 'nb_visits',
        actionScope: false,
        currencySymbol: '$',
        chartType: 'trend',
        trendRows: lines,
        compareColumns: trendColumns,
      },
    }).findAll('.fwde-chart__legend-item').map((li) => li.text());
    expect(legend).toEqual(['All visits, Nov 2026', 'Mobile visitors, Nov 2026', 'All visits, Oct 2026']);
  });

  it('names and colours a trend line by its column, also when a column before it failed', () => {
    const withTitles = (title: string, segment: string, kind: ComparisonColumn['kind']) => ({
      ...column(title, kind), segmentTitle: segment, periodTitle: '',
    });
    const fourColumns = [
      withTitles('All visits', 'All visits', 'own'),
      withTitles('Mobile visitors', 'Mobile visitors', 'segment'),
      withTitles('Desktop visitors', 'Desktop visitors', 'segment'),
      withTitles('Tablet visitors', 'Tablet visitors', 'segment'),
    ];
    // column 1 failed (busy or the time limit): its line is missing, lines 0, 2 and 3 arrive
    const lines = [0, 2, 3].flatMap((line) => ['2026-03-27', '2026-03-28'].map((time) => ({
      label: `server title ${line}`, time, fwde_line: line, fwde_kind: line ? 'segment' : 'own', nb_visits: 3 + line,
    })));
    const chart = mount(ResultChart, {
      props: {
        rows: compared,
        state: barState,
        catalog: CATALOG,
        metric: 'nb_visits',
        actionScope: false,
        currencySymbol: '$',
        chartType: 'trend',
        trendRows: lines,
        compareColumns: fourColumns,
      },
    });
    expect(chart.findAll('.fwde-chart__legend-item').map((li) => li.text()))
      .toEqual(['All visits', 'Desktop visitors', 'Tablet visitors']);
    expect(chart.findAll('.fwde-chart__legend-item .fwde-chart__swatch').map((sw) => sw.attributes('data-name')))
      .toEqual(['series0', 'series2', 'series3']);
  });

  it('draws single bars of the own view without a comparison', () => {
    const plain = grouped([columns[0]]);
    expect(plain.findAll('rect.fwde-chart__bar')).toHaveLength(3);
    expect(plain.find('.fwde-chart__legend').exists()).toBe(false);
  });
});

describe('donut chart', () => {
  const donutState = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits', fwdeChartType: 'donut' }, CATALOG, LIMITS);

  it('names the metric under the total in the middle', () => {
    const wrapper = chart({ state: donutState, chartType: 'donut' });
    expect(wrapper.find('.fwde-chart__donut-metric').text()).toBe('Visits');
  });

  it('draws one arc per slice, the total in the middle and a legend with value and share', () => {
    const wrapper = chart({ state: donutState, chartType: 'donut' });
    expect(wrapper.findAll('path.fwde-chart__slice')).toHaveLength(10);
    expect(wrapper.find('.fwde-chart__donut-total').text()).toBe('78');
    const legend = wrapper.findAll('.fwde-chart__donut-legend li');
    expect(legend).toHaveLength(10);
    expect(legend[0].text()).toContain('Browser 0');
    expect(legend[0].text()).toContain('12');
    expect(legend[9].text()).toContain('General_Others');
    expect(wrapper.find('.fwde-chart__bar').exists()).toBe(false);
  });

  it('adds the exact rest of a cut table, and says while it is missing', () => {
    const loaded = chart({ state: donutState, chartType: 'donut', othersValue: 22 });
    expect(loaded.find('.fwde-chart__donut-total').text()).toBe('100');
    const missing = chart({ state: donutState, chartType: 'donut', othersNote: 'FeinwerkDataExploration_OthersFailed' });
    expect(missing.find('.fwde-chart__note').text()).toBe('FeinwerkDataExploration_OthersFailed');
  });

  it('offers the donut in the type switch, disabled with its reason', () => {
    const bars = chart({ state: donutState, chartType: 'bar', donutReason: 'FeinwerkDataExploration_DonutNeedsCount' });
    const button = bars.findAll('.fwde-segmented__option').find((b) => b.text() === 'FeinwerkDataExploration_ChartTypeDonut');
    expect(button?.attributes('disabled')).toBeDefined();
    expect(button?.attributes('title')).toBe('FeinwerkDataExploration_DonutNeedsCount');
    const allowed = chart({ state: donutState, chartType: 'bar', donutReason: null });
    const enabled = allowed.findAll('.fwde-segmented__option').find((b) => b.text() === 'FeinwerkDataExploration_ChartTypeDonut');
    expect(enabled?.attributes('disabled')).toBeUndefined();
    enabled?.trigger('click');
    expect(allowed.emitted('chart-type')?.[0]).toEqual(['donut']);
  });
});

describe('ResultChart, lines of a time dimension', () => {
  const days = ['2026-03-27', '2026-03-28', '2026-03-29'];
  const timeChart = (state10: ReturnType<typeof parseState>, timeRows: ResultRow[], extra: Record<string, unknown> = {}) => mount(ResultChart, {
    props: {
      rows: timeRows,
      state: state10,
      catalog: CATALOG,
      metric: state10.metrics[0],
      actionScope: false,
      currencySymbol: '$',
      chartType: 'bar',
      showTypeSwitch: false,
      periodDays: days,
      ...extra,
    },
  });

  it('a result that reached the table\'s limit is complete when the chart got its own full rows', () => {
    const state2 = parseState({ fwdeDims: 'date', fwdeMetrics: 'nb_visits', fwdeLimit: '10' }, CATALOG, LIMITS);
    const ten = Array.from({ length: 10 }, (_, i) => ({ label: `2026-03-${String(10 + i)}`, nb_visits: i + 1 }));
    expect(timeChart(state2, ten).text()).toContain('FeinwerkDataExploration_ChartIncomplete');
    expect(timeChart(state2, ten, { rowLimit: 1000 }).text()).not.toContain('FeinwerkDataExploration_ChartIncomplete');
  });

  it('says that the lines leave out points without a value', () => {
    const rate = parseState({ fwdeDims: 'date,browser', fwdeMetrics: 'bounce_rate' }, CATALOG, LIMITS);
    const wrapper = timeChart(rate, [
      { label: '2026-03-27', secondary_label: 'Desktop', bounce_rate: 0.5 },
      { label: '2026-03-29', secondary_label: 'Desktop', bounce_rate: 0.25 },
      { label: '2026-03-27', secondary_label: 'Smartphone', bounce_rate: 0.4 },
    ]);
    expect(wrapper.text()).toContain('FeinwerkDataExploration_ChartGaps');
  });
});


describe('ResultChart, bar labels on narrow screens', () => {
  const threeState = parseState({ fwdeDims: 'channelType,country,browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
  // rows that differ only in the middle dimension: a label cut in the middle made both read "Search E…e Safari"
  const threeRows: ResultRow[] = [
    {
      label: 'Search Engines', secondary_label: 'Smartphone', tertiary_label: 'Mobile Safari', nb_visits: 30,
    },
    {
      label: 'Search Engines', secondary_label: 'Tablet', tertiary_label: 'Mobile Safari', nb_visits: 20,
    },
    {
      label: 'Direct Entry', secondary_label: 'Desktop', tertiary_label: 'Chrome', nb_visits: 10,
    },
  ];
  const bars = async (width: number, extra: Record<string, unknown> = {}) => {
    const wrapper = mount(ResultChart, {
      props: {
        rows: threeRows,
        state: threeState,
        catalog: CATALOG,
        metric: 'nb_visits',
        actionScope: false,
        currencySymbol: '$',
        chartType: 'bar',
        ...extra,
      },
    });
    await wrapper.setData({ width });
    return wrapper;
  };

  it('puts each label on its own line above its bar on a phone, whole when it fits', async () => {
    const wrapper = await bars(360);
    const labels = wrapper.findAll('text.fwde-chart__category');
    expect(labels.map((l) => l.text())).toEqual([
      'Search Engines · Smartphone · Mobile Safari',
      'Search Engines · Tablet · Mobile Safari',
      'Direct Entry · Desktop · Chrome',
    ]);
    const rects = wrapper.findAll('rect.fwde-chart__bar');
    labels.forEach((label, index) => {
      expect(label.attributes('text-anchor')).toBe('start');
      // the label's line ends before its bar starts, and the bar before the next label
      expect(Number(label.attributes('y')) + 7).toBeLessThanOrEqual(Number(rects[index].attributes('y')));
      if (index + 1 < labels.length) {
        expect(Number(rects[index].attributes('y')) + Number(rects[index].attributes('height')))
          .toBeLessThan(Number(labels[index + 1].attributes('y')) - 7);
      }
    });
    // the bars take the width the labels left
    expect(Number(rects[0].attributes('x'))).toBeLessThan(20);
  });

  it('keeps every dimension recognisable when a label is longer than the phone line', async () => {
    const long: ResultRow[] = threeRows.map((row) => ({
      ...row, label: `${row.label} with a very long channel name`,
    }));
    const wrapper = await bars(300, { rows: long });
    const labels = wrapper.findAll('text.fwde-chart__category').map((l) => l.text());
    expect(new Set(labels).size).toBe(3);
    labels.forEach((label) => {
      expect(label.length).toBeLessThanOrEqual(Math.floor((300 - 4) / 7));
    });
    expect(labels[0]).toContain('Smartphone');
    expect(labels[1]).toContain('Tablet');
  });

  it('keeps labels beside the bars on wide screens', async () => {
    const wrapper = await bars(1000);
    const label = wrapper.find('text.fwde-chart__category');
    expect(label.attributes('text-anchor')).toBe('end');
    expect(Number(wrapper.find('rect.fwde-chart__bar').attributes('x'))).toBeGreaterThan(200);
  });

  // the page's one-column layout (up to 960 pixels wide: phones and tablets), as the stylesheet's media query
  const pageWidth = (narrow: boolean) => {
    window.matchMedia = ((query: string) => ({ matches: narrow && query === '(max-width: 960px)' })) as never;
  };
  afterEach(() => {
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('puts the labels above their bars on a tablet too, whole', async () => {
    pageWidth(true);
    for (const width of [640, 900]) {
      const wrapper = await bars(width);
      const labels = wrapper.findAll('text.fwde-chart__category');
      expect(labels.map((l) => l.attributes('text-anchor'))).toEqual(['start', 'start', 'start']);
      expect(labels.map((l) => l.text())).toEqual([
        'Search Engines · Smartphone · Mobile Safari',
        'Search Engines · Tablet · Mobile Safari',
        'Direct Entry · Desktop · Chrome',
      ]);
    }
  });

  it('keeps the labels beside the bars of a chart under 960 pixels on a wide screen', async () => {
    pageWidth(false);
    const wrapper = await bars(800);
    expect(wrapper.find('text.fwde-chart__category').attributes('text-anchor')).toBe('end');
    // a chart narrower than a phone line puts them above, wherever it is
    expect((await bars(360)).find('text.fwde-chart__category').attributes('text-anchor')).toBe('start');
  });

  it('gives the labels beside the bars the room of the longest one, so three dimensions show whole', async () => {
    const wrapper = await bars(1000);
    expect(wrapper.findAll('text.fwde-chart__category').map((l) => l.text())).toEqual([
      'Search Engines · Smartphone · Mobile Safari',
      'Search Engines · Tablet · Mobile Safari',
      'Direct Entry · Desktop · Chrome',
    ]);
  });

  it('leaves the width to the bars when the labels are short', async () => {
    const short = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
    const wrapper = await bars(1000, { state: short, rows: [{ label: 'Chrome', nb_visits: 3 }, { label: 'Firefox', nb_visits: 2 }] });
    expect(Number(wrapper.find('rect.fwde-chart__bar').attributes('x'))).toBeLessThan(120);
  });

  it('sizes the labels for the bars drawn, not for a long one further down the table', async () => {
    const short = parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
    const many: ResultRow[] = Array.from({ length: 30 }, (_, i) => ({ label: `Browser ${i + 1}`, nb_visits: 100 - i }));
    many.push({ label: `/shop/?utm_source=newsletter&utm_medium=email&utm_campaign=${'x'.repeat(60)}`, nb_visits: 1 });
    const wrapper = await bars(1000, { state: short, rows: many });
    expect(wrapper.findAll('rect.fwde-chart__bar').length).toBeLessThan(31);
    expect(Number(wrapper.find('rect.fwde-chart__bar').attributes('x'))).toBeLessThan(120);
  });

  it('shortens a value alike in every row where the labels beside the bars must be cut', async () => {
    const long: ResultRow[] = threeRows.map((row) => ({
      ...row, label: `${row.label} with a very long channel name`,
    }));
    const wrapper = await bars(1000, { rows: long });
    expect(wrapper.find('text.fwde-chart__category').attributes('text-anchor')).toBe('end');
    const labels = wrapper.findAll('text.fwde-chart__category').map((l) => l.text().split(' · '));
    expect(labels[0][0]).toContain('…');
    expect(labels[1][0]).toBe(labels[0][0]);
    expect(labels.map((parts) => parts[1])).toEqual(['Smartphone', 'Tablet', 'Desktop']);
  });

  it('puts a group of compared bars under its label on a phone', async () => {
    const column = (title: string, kind: ComparisonColumn['kind']): ComparisonColumn => ({
      segment: '', period: 'range', date: '2026-03-27,2026-03-30', title, kind,
    });
    const compared = threeRows.map((row) => ({ ...row, nb_visits__c1: Number(row.nb_visits) / 2 }));
    const wrapper = await bars(360, {
      rows: compared, compareColumns: [column('All visits', 'own'), column('Mobile', 'segment')],
    });
    const labels = wrapper.findAll('text.fwde-chart__category');
    const rects = wrapper.findAll('rect.fwde-chart__bar');
    expect(labels).toHaveLength(3);
    expect(rects).toHaveLength(6);
    expect(Number(labels[1].attributes('y')) + 7).toBeLessThanOrEqual(Number(rects[2].attributes('y')));
    expect(Number(rects[1].attributes('y')) + Number(rects[1].attributes('height')))
      .toBeLessThan(Number(labels[1].attributes('y')) - 7);
  });
});

// URLs of one host: the bars are named by their paths, as the tables show them
describe('ResultChart, URLs of one host', () => {
  const urlState = parseState({ fwdeDims: 'pageUrl', fwdeMetrics: 'nb_visits' }, CATALOG, LIMITS);
  const host = 'outdoor-shop-demo.example';
  const urlRows: ResultRow[] = [
    { label: `${host}/alpine/hiking-boots/`, nb_visits: 30 },
    { label: `${host}/alpine/`, nb_visits: 20 },
    { label: host, nb_visits: 10 },
  ];
  const bars = async (rows: ResultRow[], chartType = 'bar') => {
    const wrapper = mount(ResultChart, {
      props: {
        rows,
        state: urlState,
        catalog: CATALOG,
        metric: 'nb_visits',
        actionScope: false,
        currencySymbol: '$',
        chartType,
      },
    });
    await wrapper.setData({ width: 1000 });
    return wrapper;
  };

  it('names each bar by its path and the host once above the bars', async () => {
    const wrapper = await bars(urlRows);
    expect(wrapper.findAll('text.fwde-chart__category').map((l) => l.text()))
      .toEqual(['/alpine/hiking-boots/', '/alpine/', '/']);
    expect(wrapper.find('.fwde-chart__host').text()).toBe(host);
  });

  it('sizes the label area for the paths and keeps the whole URL in the tooltip', async () => {
    const wrapper = await bars(urlRows);
    // "/alpine/hiking-boots/" is 21 characters, the whole URL 46
    expect(Number(wrapper.find('rect.fwde-chart__bar').attributes('x'))).toBeLessThan(200);
    expect(wrapper.find('title').text()).toContain(`${host}/alpine/hiking-boots/`);
  });

  it('keeps the URLs whole when their hosts differ', async () => {
    const wrapper = await bars([...urlRows, { label: 'other.example/', nb_visits: 5 }]);
    expect(wrapper.findAll('text.fwde-chart__category').map((l) => l.text())[0])
      .toBe(`${host}/alpine/hiking-boots/`);
    expect(wrapper.find('.fwde-chart__host').exists()).toBe(false);
  });

  it('names no host beside a donut, whose legend keeps the URLs', async () => {
    const wrapper = await bars(urlRows, 'donut');
    expect(wrapper.find('.fwde-chart__host').exists()).toBe(false);
  });
});

// the archived result's trend: its points are weeks or months of Matomo's archive
describe('ResultChart, the trend of an archived result', () => {
  const points: [string, string][] = [
    ['2026-01-01', '2026-01-04'], ['2026-01-05', '2026-01-11'], ['2026-01-12', '2026-01-18'],
  ];
  const weeks = [0, 1].flatMap((line) => points.map(([time, until], i) => ({
    label: `Browser ${line}`, time, until, fwde_line: line, nb_visits: i + line,
  })));

  it('names a week on the axis by its first day, with the year', () => {
    const ticks = chart({ trendRows: weeks, trendUnit: 'week' })
      .findAll('.fwde-chart__category-tick').map((t) => t.text());
    expect(ticks).toEqual(['Jan 1, 2026', 'Jan 5, 2026', 'Jan 12, 2026']);
  });

  it('names the whole week in the tooltip', async () => {
    const wrapper = chart({ trendRows: weeks, trendUnit: 'week' });
    await wrapper.findAll('.fwde-chart__hover')[1].trigger('mouseenter');
    expect(wrapper.find('.evolution-tooltip-header').text())
      .toBe('General_DateRangeFromTo Jan 5, 2026 Jan 11, 2026');
  });

  it('keeps the tooltip within a narrow chart', async () => {
    const wrapper = chart({ trendRows: weeks, trendUnit: 'week' });
    await wrapper.setData({ width: 320 });
    await wrapper.findAll('.fwde-chart__hover')[1].trigger('mouseenter');
    const tooltip = wrapper.find('.fwde-chart__tooltip').element as HTMLElement;
    const side = parseInt(tooltip.style.left, 10) || parseInt(tooltip.style.right, 10);
    expect(side + parseInt(tooltip.style.maxWidth, 10)).toBeLessThanOrEqual(320);
  });

  it('names a whole month as such and a cut one by its days', async () => {
    const months = [['2025-12-30', '2025-12-31'], ['2026-01-01', '2026-01-31']].map(([time, until]) => ({
      label: 'Chrome', time, until, fwde_line: 0, nb_visits: 1,
    }));
    const wrapper = chart({ trendRows: months, trendUnit: 'month' });
    expect(wrapper.findAll('.fwde-chart__category-tick').map((t) => t.text())).toEqual(['Dec 2025', 'Jan 2026']);
    await wrapper.findAll('.fwde-chart__hover')[0].trigger('mouseenter');
    expect(wrapper.find('.evolution-tooltip-header').text())
      .toBe('General_DateRangeFromTo Dec 30, 2025 Dec 31, 2025');
    await wrapper.findAll('.fwde-chart__hover')[1].trigger('mouseenter');
    expect(wrapper.find('.evolution-tooltip-header').text()).toBe('January 2026');
  });

  it('labels weeks in any step that fits, not in steps of seven', () => {
    const year = Array.from({ length: 30 }, (_, i) => {
      const day = new Date(Date.UTC(2026, 0, 5 + 7 * i));
      const time = day.toISOString().slice(0, 10);
      return {
        label: 'Chrome', time, until: time, fwde_line: 0, nb_visits: i,
      };
    });
    const visible = chart({ trendRows: year, trendUnit: 'week' }).findAll('.fwde-chart__category-tick')
      .filter((t) => (t.attributes('style') || '').indexOf('display: none') < 0);
    // 720 pixels for 29 steps, a label needs about 88: every 4th week (steps of days would jump to 7)
    expect(visible).toHaveLength(8);
  });

  it('says how many points the archive lacks, beside the note on the rows', () => {
    const text = chart({ trendRows: weeks, trendUnit: 'week', trendMissing: 2 }).text();
    expect(text).toContain('FeinwerkDataExploration_TrendFirstRows 2 12');
    expect(text).toContain('FeinwerkDataExploration_TrendMissingWeeks 2 3');
    expect(chart({ trendRows: weeks, trendUnit: 'week' }).text()).not.toContain('TrendMissing');
  });

  it('says so instead of an empty chart when no point is archived yet', () => {
    const none = weeks.map((row) => ({ ...row, nb_visits: null }));
    const wrapper = chart({ trendRows: none, trendUnit: 'week', trendMissing: 3 });
    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.find('.fwde-chart__legend').exists()).toBe(false);
    expect(wrapper.find('.fwde-chart__none').text())
      .toBe('FeinwerkDataExploration_TrendNoneWeeks FeinwerkDataExploration_TrendNoneBars');
    // one row has no bars to switch to
    expect(chart({
      trendRows: none, trendUnit: 'week', trendMissing: 3, showTypeSwitch: false,
    }).find('.fwde-chart__none').text()).toBe('FeinwerkDataExploration_TrendNoneWeeks');
    expect(wrapper.text()).not.toContain('TrendMissingWeeks');
    // a trend without visits is a line at 0, and one value is enough for a chart
    expect(chart({ trendRows: weeks, trendUnit: 'week', trendMissing: 1 }).find('svg').exists()).toBe(true);
  });

  it('keeps the chart\'s height while the trend loads', () => {
    expect(chart({ trendRows: null, trendLoading: true }).find('.fwde-chart__loading').exists()).toBe(true);
  });

  it('says that a gap can also be a row the archive did not keep', () => {
    expect(chart({ trendRows: weeks, trendUnit: 'week', trendCut: true }).text())
      .toContain('FeinwerkDataExploration_TrendCutRows');
    expect(chart({ trendRows: weeks, trendUnit: 'week' }).text()).not.toContain('TrendCutRows');
  });
});
