/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { flushPromises, mount, VueWrapper } from '@vue/test-utils';
import { ComputedRef, Ref } from 'vue';
import { MatomoUrl } from 'CoreHome';
import ExplorationPage from '../src/ExplorationPage.vue';
import { CATALOG } from './fixtures';

type Answer = (params: Record<string, string>, abort?: AbortController) => Promise<unknown>;

// Matomo's API as the page calls it: each test says what a method answers
const server = vi.hoisted(() => ({
  answers: {} as Record<string, Answer>,
  calls: [] as { method: string, params: Record<string, string> }[],
}));

vi.mock('CoreHome', async () => {
  const { computed, ref } = await import('vue');
  const hash = ref<Record<string, string>>({});
  const ask = (params: Record<string, string>, body: Record<string, string>, options: { abortController?: AbortController }) => {
    const method = params.method.replace('FeinwerkDataExploration.', '');
    server.calls.push({ method, params: { ...params, ...body } });
    const answer = server.answers[method];
    return answer ? answer({ ...params, ...body }, options.abortController) : Promise.resolve([]);
  };
  const empty = { template: '<div><slot /></div>' };
  return {
    translate: (key: string, ...params: string[]) => [key, ...params].join(' '),
    ActivityIndicator: empty,
    Alert: empty,
    SearchInput: empty,
    ReportingMenuStore: {},
    Matomo: { language: 'en', token_auth: 'x', helper: { htmlDecode: (text: string) => text } },
    AjaxHelper: {
      fetch: (params: Record<string, string>, options = {}) => ask(params, {}, options),
      post: (params: Record<string, string>, body: Record<string, string>, options = {}) => ask(params, body, options),
    },
    MatomoUrl: {
      hashParsed: hash,
      parsed: computed(() => ({ idSite: '1', period: 'year', date: '2025-06-01', ...hash.value })),
      updateHash: (next: Record<string, string>) => {
        hash.value = Object.fromEntries(Object.entries(next).filter(([, value]) => value !== ''));
      },
      // only what the export asks for
      stringify: (params: Record<string, string>) => String(params.idSaved),
    },
    ComparisonsStoreInstance: {
      getSegmentComparisons: () => [{ title: 'All visits', params: { segment: '' } }],
      getPeriodComparisons: () => [{ title: '2025', params: { period: 'year', date: '2025-06-01' } }],
      getSeriesColorName: () => 'series0',
    },
    NumberFormatter: {
      formatNumber: (v: number) => String(v), formatPercent: String, formatCurrency: String,
    },
  };
});

const url = MatomoUrl as unknown as {
  hashParsed: Ref<Record<string, string>>, parsed: ComputedRef<Record<string, string>>,
  updateHash: (hash: Record<string, string>) => void,
};
const REFUSED = 'FeinwerkDataExploration_ErrorPeriodTooLong 31 366';
const state = {
  fwdeDims: 'browser', fwdeMetrics: 'nb_visits,bounce_rate', fwdeSort: 'nb_visits', fwdeOrder: 'desc', fwdeLimit: '100',
};
const saved = (id: number) => ({
  id, name: `Saved ${id}`, shared: false, owner: 'anna', canEdit: true, canDelete: true, kind: 'table',
  updated: '', state, segment: '', menu: null, canPlace: true, archived: true, archiveSegments: false, history: null,
});
const trendOf = (label: string) => ({
  unit: 'week', points: 2, missing: 1,
  rows: [['2025-01-06', '2025-01-12'], ['2025-01-13', '2025-01-19']].map(([time, until], i) => ({
    label, time, until, nb_visits: i ? 5 : null, fwde_line: 0,
  })),
});
const calls = (method: string) => server.calls.filter((call) => call.method === method);

let page: VueWrapper|null = null;
const settle = async () => {
  for (let i = 0; i < 4; i += 1) {
    await vi.advanceTimersByTimeAsync(1000); // eslint-disable-line no-await-in-loop
    await flushPromises(); // eslint-disable-line no-await-in-loop
  }
};
const open = async (hash: Record<string, string> = {}) => {
  url.updateHash({
    ...state, fwdeSaved: '7', fwdeView: 'both', fwdeChartType: 'trend', ...hash,
  });
  page = mount(ExplorationPage, {
    props: {
      idSite: 1, maxRows: 1000, defaultRows: 100, maxDays: 31,
    },
    attachTo: document.body,
  });
  await settle();
  return page;
};
const change = async (next: Record<string, string>) => {
  url.updateHash({ ...url.hashParsed.value, ...next });
  await settle();
};
const chart = () => page?.findComponent(ExplorationPage).vm as unknown as {
  trendLoading: boolean, trendRows: unknown[]|null, trendMissing: number, trendUnit: string, archived: unknown,
  trendError: string,
};

// the page itself: a saved exploration's archived result for a year, which the page refuses to explore
describe('the exploration page with an archived result', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', undefined);
    server.calls.length = 0;
    server.answers = {
      getAvailableDimensions: () => Promise.resolve(CATALOG.dimensions),
      getAvailableMetrics: () => Promise.resolve(CATALOG.metrics),
      getSavedExplorations: () => Promise.resolve([saved(7)]),
      // warnings only: the page works without them
      getPeriodVisits: () => Promise.reject(new Error('none')),
      getRawDataCoverage: () => Promise.reject(new Error('none')),
      getSuggestedPeriod: () => Promise.resolve({}),
      getExploration: () => Promise.reject(new Error(REFUSED)),
      getArchivedExploration: () => Promise.resolve({
        source: 'archive', leftOut: [], notes: [],
        rows: [{ label: 'Firefox', nb_visits: 5, bounce_rate: 0.5 }, { label: 'Chrome', nb_visits: 3, bounce_rate: 0.2 }],
      }),
      getArchivedTrend: () => Promise.resolve(trendOf('Firefox')),
    };
  });

  afterEach(() => {
    page?.unmount();
    page = null;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the trend from the archive, never the live one', async () => {
    await open();
    expect(calls('getArchivedTrend').map((call) => [call.params.idSaved, call.params.sort, call.params.sortOrder]))
      .toEqual([['7', 'nb_visits', 'desc']]);
    expect(calls('getTrend')).toEqual([]);
    expect(chart()).toMatchObject({ trendLoading: false, trendUnit: 'week', trendMissing: 1 });
    expect(chart().trendRows).toHaveLength(2);
    expect(page?.text()).toContain('FeinwerkDataExploration_TrendMissingWeeks 1 2');
  });

  it('says above the setup where the result comes from, with the way to a shorter period', async () => {
    server.answers.getSuggestedPeriod = () => Promise.resolve({ date: '2025-06-01,2025-06-30', days: 30 });
    server.answers.getPeriodVisits = () => Promise.resolve({ visits: 500, maxVisits: 100, timeoutSeconds: 30 });
    await open();
    const line = page?.find('.fwde-setup__archived');
    expect(line?.text()).toContain('FeinwerkDataExploration_ArchivedResultShorter');
    await line?.find('button').trigger('click');
    expect(url.hashParsed.value).toMatchObject({ period: 'range', date: '2025-06-01,2025-06-30' });
  });

  it('ends no sentence with a colon when no shorter period is known', async () => {
    await open();
    expect(page?.find('.fwde-setup__archived').text()).not.toContain('ArchivedResultShorter');
  });

  it('loads the trend again when a change is taken back while it loads', async () => {
    let answered = 0;
    server.answers.getArchivedTrend = (params, abort) => new Promise((resolve, reject) => {
      answered += 1;
      if (answered > 1) {
        resolve(trendOf('Firefox'));
        return;
      }
      // the first one never finishes: the changed setup aborts it
      abort?.signal.addEventListener('abort', () => reject(new Error('aborted')));
    });
    await open();
    expect(chart().trendLoading).toBe(true);
    // without the metric the archive does not fit: the period is refused, then the saved setup again
    await change({ fwdeMetrics: 'nb_visits' });
    expect(chart().archived).toBeNull();
    await change({ fwdeMetrics: 'nb_visits,bounce_rate' });
    expect(chart().archived).not.toBeNull();
    expect(chart().trendLoading).toBe(false);
    expect(chart().trendRows).toHaveLength(2);
  });

  it('says why the trend is missing when the archive cannot answer it', async () => {
    server.answers.getArchivedTrend = () => Promise.reject(new Error('Not now'));
    await open();
    expect(chart()).toMatchObject({ trendLoading: false, trendError: 'Not now' });
    expect(calls('getArchivedTrend')).toHaveLength(1);
  });

  it('leaves the archived result when its exploration is deleted', async () => {
    await open();
    server.answers.getSavedExplorations = () => Promise.resolve([]);
    (page?.vm as unknown as { deleteCurrent: () => void }).deleteCurrent();
    await settle();
    expect(chart().archived).toBeNull();
    expect(page?.find('.fwde-archived-result').exists()).toBe(false);
    expect(calls('getTrend')).toEqual([]);
  });

  it('asks the archive of a new exploration saved from the archived result', async () => {
    await open();
    server.answers.addSavedExploration = () => Promise.resolve({ id: 8 });
    server.answers.getSavedExplorations = () => Promise.resolve([saved(7), saved(8)]);
    (page?.vm as unknown as { saveExploration: (event: Record<string, unknown>) => void }).saveExploration({
      name: 'Copy', shared: false, asNew: true, menu: '', description: '',
    });
    await settle();
    const asked = (method: string) => calls(method).map((call) => call.params.idSaved);
    expect(asked('getArchivedExploration')).toEqual(['7', '8']);
    expect(asked('getArchivedTrend')).toEqual(['7', '8']);
  });

  it('keeps the archived result when it is saved as a KPI card', async () => {
    await open({ fwdeChartType: 'bar' });
    const card = { ...saved(8), kind: 'kpi', archived: false, state: { ...state, fwdeKind: 'kpi', fwdeKpiMetric: 'nb_visits' } };
    server.answers.addSavedExploration = () => Promise.resolve({ id: 8 });
    server.answers.getSavedExplorations = () => Promise.resolve([saved(7), card]);
    (page?.vm as unknown as { saveExploration: (event: Record<string, unknown>) => void }).saveExploration({
      name: 'Card', shared: false, asNew: true, menu: '', description: '',
      card: {
        metric: 'nb_visits', compare: 'none', line: 0, change: 'percent',
      },
    });
    await settle();
    expect(url.hashParsed.value.fwdeSaved).toBe('8');
    expect(chart().archived).not.toBeNull();
    expect(page?.find('.fwde-table__table').exists()).toBe(true);
    // its trend and its export are those of the exploration it came from
    await change({ fwdeChartType: 'trend' });
    expect(calls('getArchivedTrend').map((call) => call.params.idSaved)).toEqual(['7']);
    expect(chart().trendRows).toHaveLength(2);
    expect((page?.vm as unknown as { archivedExport: (format: string) => string }).archivedExport('CSV')).toContain('?7');
  });

  it('asks the archive of an exploration chosen while another one\'s loads', async () => {
    server.answers.getSavedExplorations = () => Promise.resolve([saved(7), saved(9)]);
    let release: () => void = () => undefined;
    const first = server.answers.getArchivedExploration;
    server.answers.getArchivedExploration = (params, abort) => (params.idSaved === '7'
      ? new Promise((resolve) => { release = () => resolve(first(params, abort)); })
      : first(params, abort));
    await open();
    await change({ fwdeSaved: '9' });
    release();
    await settle();
    expect(calls('getArchivedExploration').map((call) => call.params.idSaved)).toEqual(['7', '9']);
    expect(chart().archived).not.toBeNull();
  });

  it('shows the archive of an exploration chosen for a setup that was refused', async () => {
    await open({ fwdeSaved: '' });
    expect(calls('getArchivedExploration')).toEqual([]);
    expect(chart().archived).toBeNull();
    await change({ fwdeSaved: '7' });
    expect(chart().archived).not.toBeNull();
    expect(calls('getArchivedExploration')).toHaveLength(1);
  });

  it('asks an archive that cannot answer once, not again and again', async () => {
    server.answers.getArchivedExploration = () => Promise.reject(new Error('Not now'));
    await open();
    expect(calls('getArchivedExploration')).toHaveLength(1);
    expect(chart().archived).toBeNull();
  });

  it('shows the archive of another exploration with the same setup', async () => {
    server.answers.getSavedExplorations = () => Promise.resolve([saved(7), saved(9)]);
    await open();
    await change({ fwdeSaved: '9' });
    expect(calls('getArchivedExploration').map((call) => call.params.idSaved)).toEqual(['7', '9']);
    expect(calls('getArchivedTrend').map((call) => call.params.idSaved)).toEqual(['7', '9']);
  });

  it('asks nothing for the old setup when a new exploration starts', async () => {
    await open();
    const before = calls('getExploration').length;
    url.updateHash({ fwdeDims: 'country', fwdeMetrics: 'nb_visits' });
    await settle();
    const asked = calls('getExploration').slice(before).map((call) => JSON.parse(call.params.definition).dimensions);
    expect(asked).toEqual([['country']]);
    expect(chart().archived).toBeNull();
  });
});
