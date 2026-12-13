/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  archivable, archiveShape, archivedReportHint, archivedResultFits, historyLostFrom, reportPageHash, stillShowing,
} from '../src/archiveShape';
import { SavedExploration } from '../src/api';

const saved = (fields: Partial<SavedExploration>): SavedExploration => ({
  id: 4,
  name: 'Pages',
  shared: true,
  owner: 'anna',
  canEdit: true,
  canDelete: true,
  kind: 'table',
  updated: '2026-11-19 08:30:00',
  state: {},
  segment: '',
  ...fields,
});

// archived saved explorations: what shapes the archived data, mirroring the server's version
describe('whether Matomo archives an exploration', () => {
  const filter = (target: string) => ({ target, operator: 'gt', value: '1' });

  it('needs a metric that adds up across days', () => {
    expect(archivable(['nb_visits', 'nb_uniq_visitors'], [])).toBe(true);
    expect(archivable(['nb_uniq_pageviews'], [])).toBe(true);
    expect(archivable(['sum_daily_nb_uniq_visitors'], [])).toBe(true);
    expect(archivable(['nb_uniq_visitors'], [])).toBe(false);
  });

  it('cannot apply a condition on unique visitors to a period', () => {
    expect(archivable(['nb_visits'], [filter('nb_visits'), filter('label')])).toBe(true);
    expect(archivable(['nb_visits'], [filter('nb_uniq_visitors')])).toBe(false);
  });
});

describe('the archived shape of an exploration', () => {
  const base = { fwdeDims: 'browser', fwdeMetrics: 'nb_visits' };

  it('stays for how it is shown', () => {
    const shape = archiveShape(base, '');
    [{ fwdeSort: 'nb_visits' }, { fwdeOrder: 'asc' }, { fwdeLimit: '10' }, { fwdeView: 'chart' },
      { fwdeChartType: 'donut' }, { fwdeMenu: 'Goals_Goals' }, { fwdePivotLimit: '10' }].forEach((change) => {
      expect(archiveShape({ ...base, ...change }, '')).toBe(shape);
    });
  });

  it('changes with the data', () => {
    const shape = archiveShape(base, '');
    [{ fwdeDims: 'deviceType' }, { fwdeMetrics: 'nb_visits,nb_actions' }, { fwdeFilters: 'label~contains~Fire' },
      { fwdePivot: 'deviceType' }].forEach((change) => {
      expect(archiveShape({ ...base, ...change }, '')).not.toBe(shape);
    });
    expect(archiveShape(base, 'browserCode==FF')).not.toBe(shape);
  });

  it('offers the report of an archived exploration for longer periods', () => {
    expect(archivedReportHint(null)).toBe('');
    expect(archivedReportHint(saved({ archived: false, menu: 'Goals_Goals' }))).toBe('');
    expect(archivedReportHint(saved({ archived: true, menu: 'Goals_Goals' }))).toBe('open');
    expect(archivedReportHint(saved({ archived: true, menu: null }))).toBe('place');
    // who may change its menu place gets one click: placed under Explorations and opened
    expect(archivedReportHint(saved({ archived: true, menu: null, canPlace: true }))).toBe('show');
    expect(archivedReportHint(saved({ archived: true, menu: null, canPlace: false }))).toBe('place');
    expect(archivedReportHint(saved({ archived: true, menu: 'Goals_Goals', canPlace: true }))).toBe('open');
    expect(archivedReportHint(saved({ archived: true, kind: 'kpi', menu: null }))).toBe('');
  });

  it('opens the placed report only while the page still shows that exploration', () => {
    expect(stillShowing(7, { fwdeSaved: '7' }, false)).toBe(true);
    expect(stillShowing(7, { fwdeSaved: 7 }, false)).toBe(true);
    // the user went to another page, opened another exploration or a new one meanwhile
    expect(stillShowing(7, { fwdeSaved: '7' }, true)).toBe(false);
    expect(stillShowing(7, { fwdeSaved: '8' }, false)).toBe(false);
    expect(stillShowing(7, {}, false)).toBe(false);
  });

  it('opens the report without the segment the exploration carries itself', () => {
    const own = saved({ id: 7, segment: 'browserCode==FF' });
    const hash = { category: 'General_Visitors', subcategory: 'FeinwerkDataExploration_Explorations', fwdeSaved: '7',
      segment: 'browserCode==FF', period: 'year', date: '2025-06-01' };
    // the report applies its own segment: the page's, the same one, would count twice and refuse long periods
    expect(reportPageHash(hash, own, 'Goals_Goals')).toEqual({ ...hash, category: 'Goals_Goals',
      subcategory: 'fwdeSaved7', segment: '' });
    // another segment of the page narrows the report further, as on the report page
    expect(reportPageHash({ ...hash, segment: 'deviceType==smartphone' }, own, 'Goals_Goals').segment)
      .toBe('deviceType==smartphone');
    expect(reportPageHash({ ...hash, segment: '' }, saved({ id: 7 }), 'Goals_Goals').segment).toBe('');
  });

  it('shows the archived result of an archived table whose setup keeps its archive', () => {
    const table = saved({ archived: true, state: { fwdeDims: 'browser', fwdeMetrics: 'nb_visits' } });
    expect(archivedResultFits(table, false, false)).toBe(true);
    // a change of what shapes the archive, a comparison, a pivot, a card, an exploration not archived: no
    expect(archivedResultFits(table, true, false)).toBe(false);
    expect(archivedResultFits(table, false, true)).toBe(false);
    expect(archivedResultFits(saved({ archived: true, state: { fwdeDims: 'browser', fwdePivot: 'deviceType' } }), false, false))
      .toBe(false);
    expect(archivedResultFits(saved({ archived: true, kind: 'kpi' }), false, false)).toBe(false);
    expect(archivedResultFits(saved({ archived: false }), false, false)).toBe(false);
    expect(archivedResultFits(null, false, false)).toBe(false);
  });

  it('offers no report while the page shows a changed setup, which the report does not hold', () => {
    const placed = saved({ archived: true, menu: 'Goals_Goals', canPlace: true });
    expect(archivedReportHint(placed, true)).toBe('');
    expect(archivedReportHint(saved({ archived: true, menu: null, canPlace: true }), true)).toBe('');
    expect(archivedReportHint(placed, false)).toBe('open');
  });

  // every change of the shape loses the days before the rebuild's first day
  it('warns about the history a change loses', () => {
    const archived = saved({ archived: true, state: base });
    expect(historyLostFrom(archived, { ...base, fwdeSort: 'nb_visits' }, '', '2026-05-26')).toBe('');
    expect(historyLostFrom(archived, { ...base, fwdeDims: 'deviceType' }, '', '2026-05-26')).toBe('2026-05-26');
    expect(historyLostFrom(archived, base, 'browserCode==FF', '2026-05-26')).toBe('2026-05-26');
    // nothing lost: a young website, archiving off, or an exploration that is not archived
    expect(historyLostFrom(archived, { ...base, fwdeDims: 'deviceType' }, '', null)).toBe('');
    expect(historyLostFrom(saved({ archived: false, state: base }), { fwdeDims: 'deviceType' }, '', '2026-05-26')).toBe('');
    expect(historyLostFrom(null, base, '', '2026-05-26')).toBe('');
  });
});
