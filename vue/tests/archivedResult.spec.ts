/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { loadArchivedExploration, loadArchivedTrend } from '../src/api';
import { archivedExportUrl } from '../src/exportLink';

const { fetch } = vi.hoisted(() => ({
  fetch: vi.fn((): Promise<unknown> => Promise.resolve({ source: 'archive', rows: [], leftOut: [], notes: [] })),
}));

vi.mock('CoreHome', () => ({
  AjaxHelper: { fetch },
  Matomo: { language: 'en', token_auth: 'anonymous' },
  MatomoUrl: {
    parsed: { value: { idSite: '1', period: 'year', date: '2025-06-01', segment: 'browserCode==FF' } },
    stringify: (params: Record<string, unknown>) => new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    ).toString(),
  },
  ReportingMenuStore: {},
}));

// a period the page refuses, answered by the saved exploration's archive
describe('the archived result of a saved exploration', () => {
  it('asks the archive sorted and cut as the page shows it', async () => {
    const abort = new AbortController();
    await loadArchivedExploration(7, { sort: 'label', order: 'asc', limit: 25 }, abort);
    expect(fetch).toHaveBeenCalledWith(
      {
        method: 'FeinwerkDataExploration.getArchivedExploration',
        idSaved: '7',
        sort: 'label',
        sortOrder: 'asc',
        limit: '25',
        filter_limit: -1,
      },
      expect.objectContaining({ abortController: abort, createErrorNotification: false }),
    );
  });

  it('asks its trend for the rows the page shows first', async () => {
    const abort = new AbortController();
    await loadArchivedTrend(7, { sort: 'nb_visits', order: 'desc' }, abort);
    expect(fetch).toHaveBeenCalledWith(
      {
        method: 'FeinwerkDataExploration.getArchivedTrend',
        idSaved: '7',
        sort: 'nb_visits',
        sortOrder: 'desc',
        filter_limit: -1,
      },
      expect.objectContaining({ abortController: abort, createErrorNotification: false }),
    );
  });

  it('exports the saved report for the period, never the page\'s live exploration', () => {
    const url = new URL(archivedExportUrl(7, 'CSV'));
    expect(url.searchParams.get('method')).toBe('FeinwerkDataExploration.getSavedReport');
    expect(url.searchParams.get('idSaved')).toBe('7');
    expect(url.searchParams.get('period')).toBe('year');
    expect(url.searchParams.get('date')).toBe('2025-06-01');
    expect(url.searchParams.get('flat')).toBe('1');
    expect(url.searchParams.get('format')).toBe('CSV');
    // the report applies its own segment
    expect(url.searchParams.has('segment')).toBe(false);
    expect(url.searchParams.has('definition')).toBe(false);
  });
});
