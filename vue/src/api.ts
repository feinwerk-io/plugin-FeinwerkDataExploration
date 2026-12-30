/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  AjaxHelper, Matomo, MatomoUrl, ReportingMenuStore,
} from 'CoreHome';
import {
  Catalog, ComparisonColumn, DimensionInfo, ExplorationState, FunnelRow, FunnelStepState,
  MetricInfo, RawCoverage,
} from './types';
import { toDefinition } from './state';
import { toFunnelDefinition } from './funnelState';
import { KpiCardData } from './kpi';
import { FastDataInfo } from './setupLimits';
import { Question, questionParams } from './fastData';
import { wordsOf } from './failedRequest';

export interface Goal {
  id: number;
  name: string;
}

export type ResultRow = Record<string, string|number>;

/** A row of getTrend: one line (fwde_line) at one day or hour (time); rates may be null. */
export type TrendRow = Record<string, string|number|boolean|null> & {
  time: string;
  /** the last day of a week or month */
  until?: string;
  /** the week or month lacks days: cut by the period, or not over yet */
  fwde_partial?: boolean;
  /** counted the earlier way (only from the archive) */
  fwde_earlier?: boolean;
  fwde_line: number;
  fwde_kind?: string;
};

const OPTIONS = { createErrorNotification: false };

/** What to show for an error, never nothing. The API HTML-escapes exception messages. */
export function errorText(error: unknown): string {
  const message = typeof error === 'string' ? error : (error as Error|null|undefined)?.message;
  return Matomo.helper.htmlDecode(wordsOf(message || ''));
}

/** the answered catalogs per website and language, for the life of the browser page */
const catalogs: Record<string, Catalog> = {};

/**
 * The dimensions and metrics of the website. Matomo creates the page anew for every period,
 * segment or comparison change, while the catalog depends only on website and language: asked
 * once per browser page. Only an answer is kept, never the request itself: Matomo aborts the
 * running requests when the page changes, and an aborted request never settles.
 */
export function loadCatalog(): Promise<Catalog> {
  const key = `${String(MatomoUrl.parsed.value.idSite || '')}|${Matomo.language}`;
  if (catalogs[key]) {
    return Promise.resolve(catalogs[key]);
  }
  return Promise.all([
    AjaxHelper.fetch<DimensionInfo[]>({
      method: 'FeinwerkDataExploration.getAvailableDimensions', filter_limit: -1,
    }, OPTIONS),
    AjaxHelper.fetch<MetricInfo[]>({
      method: 'FeinwerkDataExploration.getAvailableMetrics', filter_limit: -1,
    }, OPTIONS),
  ]).then(([dimensions, metrics]) => {
    catalogs[key] = { dimensions, metrics };
    return catalogs[key];
  });
}

export interface PeriodVisits {
  /** counted only up to one above maxVisits; null when fast */
  visits: number|null;
  maxVisits: number;
  timeoutSeconds: number;
  /** the website's fast data has the period: no limit of its length or visits applies */
  fast: boolean;
}

/** Whether the website has fast data and what an exploration may hold now. */
export function loadFastData(): Promise<FastDataInfo> {
  return AjaxHelper.fetch<FastDataInfo>({
    method: 'FeinwerkDataExploration.getFastData',
  }, OPTIONS);
}

/** The visits of the period in the URL, with the limits that apply (for the warnings). */
export function loadPeriodVisits(): Promise<PeriodVisits> {
  return AjaxHelper.fetch<PeriodVisits>({
    method: 'FeinwerkDataExploration.getPeriodVisits',
  }, OPTIONS);
}

export interface SuggestedPeriod {
  /** "YYYY-MM-DD,YYYY-MM-DD" */
  date?: string;
  days?: number;
}

/** The most recent days of the period in the URL that an exploration may read; empty when none. */
export function loadSuggestedPeriod(): Promise<SuggestedPeriod> {
  return AjaxHelper.fetch<SuggestedPeriod>({
    method: 'FeinwerkDataExploration.getSuggestedPeriod',
  }, OPTIONS);
}

/**
 * The raw data check of one period: missing and incomplete days, the website's first day with
 * data; with a saved exploration also whether its report has more of the days (reportHasMore).
 */
export function loadRawCoverage(
  period: string,
  date: string,
  abortController: AbortController,
  idSaved = 0,
): Promise<RawCoverage> {
  return AjaxHelper.post<RawCoverage>(
    { method: 'FeinwerkDataExploration.getRawDataCoverage', format: 'json' },
    { period, date, ...(idSaved ? { idSaved: String(idSaved) } : {}) },
    { ...OPTIONS, abortController },
  );
}

/**
 * A saved table's history as a Matomo report: archived (from its first day once queued), being
 * built, or not archived: over the limit per website (limit: that number), metrics that cannot be
 * added up across days or archiving switched off (limit: the most days its report covers).
 */
export interface SavedHistory {
  state: 'archived'|'building'|'cap'|'live'|'fast'|'off';
  from: string|null;
  limit: number|null;
}

/** A saved exploration as the API lists it (own ones and those shared by others). */
export interface SavedExploration {
  id: number;
  name: string;
  shared: boolean;
  owner: string;
  canEdit: boolean;
  /** the owner, super users, and admins of the website for a shared one */
  canDelete: boolean;
  kind: 'table'|'funnel'|'kpi';
  /** last change, UTC (YYYY-MM-DD HH:MM:SS) */
  updated: string;
  /** the page's state parameters (fwdeDims, fwdeMetrics, ...) */
  state: Record<string, string>;
  segment: string;
  /** its own menu entry's section as a Matomo report, null when not in the menu */
  menu?: string|null;
  /** whether the user may change the menu place (as canDelete) */
  canPlace?: boolean;
  /** archived by Matomo, its report covers any period */
  archived?: boolean;
  /** chosen to be archived for the website's pre-processed segments too */
  archiveSegments?: boolean;
  /** how far back its report reaches (tables only; null for KPI cards and funnels) */
  history?: SavedHistory|null;
}

/** A section of Matomo's reporting menu a saved exploration can be placed in. */
export interface MenuSection {
  id: string;
  name: string;
}

/** Archiving explorations for the website's pre-processed segments (Archive/SegmentChoice). */
export interface SegmentChoice {
  /** the instance leaves it to each exploration */
  offered: boolean;
  /** the user is an admin of the website */
  canChoose: boolean;
  /** the website's pre-processed segments, and the first names the user can see */
  count: number;
  names: string[];
}

export function loadSaved(): Promise<SavedExploration[]> {
  return AjaxHelper.fetch<SavedExploration[]>({
    method: 'FeinwerkDataExploration.getSavedExplorations', filter_limit: -1,
  }, OPTIONS).then((list) => (Array.isArray(list) ? list : []));
}

/**
 * The save panel's choice to archive an exploration for the website's pre-processed segments, with
 * the segments: asked once when the page opens, only where the widget says the choice is offered to
 * the user (the widget is configured for every menu, so it does not ask Matomo for the segments).
 */
export function loadSegmentChoice(): Promise<SegmentChoice> {
  return AjaxHelper.fetch<SegmentChoice>({
    method: 'FeinwerkDataExploration.getSegmentChoice',
  }, OPTIONS);
}

/** What a save sends: the stored segment goes as segmentDefinition (Matomo fills "segment"). */
interface SaveFields {
  name: string;
  state: Record<string, string>;
  segment: string;
  shared: boolean;
}

function saveBody(fields: SaveFields): Record<string, string> {
  return {
    name: fields.name,
    state: JSON.stringify(fields.state),
    segmentDefinition: fields.segment,
    shared: fields.shared ? '1' : '0',
  };
}

/**
 * Saved explorations can have menu entries of their own (saved reports), so Matomo's menu is read
 * again after a change succeeded, as Goals does after a goal changed. A menu
 * that cannot be reloaded never fails the change.
 */
function withMenuReload<T>(change: Promise<T>): Promise<T> {
  return change.then((result) => {
    try {
      ReportingMenuStore.reloadMenuItems().catch(() => undefined);
    } catch (e) {
      // no reporting menu on this page: nothing to reload
    }
    return result;
  });
}

/**
 * Resolves once Matomo's menu has loaded, including a reload a change has just started. Matomo
 * cancels every running request when the page changes, so a page of the menu opened right after
 * a change waits for this first (else the page waits for the cancelled reload). Never rejects: a
 * menu that cannot be loaded leaves the page to Matomo.
 */
export function menuLoaded(): Promise<void> {
  try {
    return ReportingMenuStore.fetchMenuItems().then(() => undefined, () => undefined);
  } catch (e) {
    return Promise.resolve();
  }
}

export function addSaved(fields: SaveFields): Promise<{ id: number }> {
  return withMenuReload(AjaxHelper.post<{ id: number }>(
    { method: 'FeinwerkDataExploration.addSavedExploration' },
    saveBody(fields),
    OPTIONS,
  ));
}

export function updateSaved(id: number, fields: SaveFields): Promise<unknown> {
  return withMenuReload(AjaxHelper.post(
    { method: 'FeinwerkDataExploration.updateSavedExploration' },
    { ...saveBody(fields), idSaved: String(id) },
    OPTIONS,
  ));
}

/** Changes the menu place of a saved exploration (owner, super user, admin for a shared one). */
export function setSavedMenu(id: number, menu: string): Promise<unknown> {
  return withMenuReload(AjaxHelper.post(
    { method: 'FeinwerkDataExploration.setSavedExplorationMenu' },
    { idSaved: String(id), menu },
    OPTIONS,
  ));
}

/** Archives a saved exploration for the website's pre-processed segments too, or no longer. */
export function setSavedSegments(id: number, archive: boolean): Promise<unknown> {
  return AjaxHelper.post(
    { method: 'FeinwerkDataExploration.setSavedExplorationSegments' },
    { idSaved: String(id), archiveSegments: archive ? '1' : '0' },
    OPTIONS,
  );
}

export function deleteSaved(id: number): Promise<unknown> {
  return withMenuReload(AjaxHelper.post(
    { method: 'FeinwerkDataExploration.deleteSavedExploration' },
    { idSaved: String(id) },
    OPTIONS,
  ));
}

/** The site's goals; an empty list when they cannot be read. */
export function loadGoals(): Promise<Goal[]> {
  return AjaxHelper.fetch<{ idgoal: string|number, name: string }[]>({
    method: 'Goals.getGoals', filter_limit: -1,
  }, OPTIONS)
    .then((goals) => (goals || []).map((g) => ({ id: Number(g.idgoal), name: g.name })))
    .catch(() => []);
}

/**
 * Runs the exploration for the period and segment in the URL. The definition goes into the POST
 * body; idSite, period, date and segment are added by AjaxHelper.
 *
 * @param question its source and place, null on a Matomo without fast data (as below)
 */
export function runExploration(
  state: ExplorationState,
  abortController: AbortController,
  question: Question|null,
): Promise<ResultRow[]> {
  return AjaxHelper.post<ResultRow[]>(
    { method: 'FeinwerkDataExploration.getExploration', format: 'json', filter_limit: -1 },
    { definition: JSON.stringify(toDefinition(state)), ...questionParams(question) },
    { ...OPTIONS, abortController },
  );
}

/** a period a note leads to: what the link says, first and last day */
export interface NoteLink {
  text: string;
  days: [string, string];
}

/** a piece of a note's text: the days it names are a link */
export interface NotePart {
  text: string;
  days?: [string, string];
}

/** a note of the saved exploration's report (type as the server names it, text as it reads) */
export interface ArchivedNote {
  type: string;
  text: string;
  /** other periods it leads to */
  links?: NoteLink[];
  /** the text in pieces, where it names the days of a link */
  parts?: NotePart[];
  /** the days the figures cover, null when that is the whole period or more parts of it than one */
  covers?: [string, string]|null;
  /** beside figures counted the earlier way: how many days counted like Matomo they leave out */
  newDays?: number;
  /** how many of the period's days with visits the figures have, and how many there are */
  covered?: number;
  needed?: number;
  /** first and last day of each run of days that are missing */
  missing?: [string, string][];
  /** how many of the days left out are counted the earlier way */
  earlierDays?: number;
  /** how many more days the figures lack: archived, but not added up to the period's figures */
  behindDays?: number;
}

/**
 * A saved exploration's archived result for a period the page refuses: its report's rows in the
 * table's shape, the metrics the archive leaves out and the report's notes. The exploration as
 * saved, with its own segment (the server ignores the page's).
 */
export interface ArchivedResult {
  source: string;
  rows: ResultRow[];
  leftOut: string[];
  notes: ArchivedNote[];
}

export function loadArchivedExploration(
  idSaved: number,
  shown: { sort: string, order: string, limit: number },
  abortController: AbortController,
): Promise<ArchivedResult> {
  return AjaxHelper.fetch<ArchivedResult>(
    {
      method: 'FeinwerkDataExploration.getArchivedExploration',
      idSaved: String(idSaved),
      sort: shown.sort,
      sortOrder: shown.order,
      limit: String(shown.limit),
      filter_limit: -1,
    },
    { ...OPTIONS, abortController },
  );
}

/**
 * The first rows of that archived result over time: one entry per row and point (its first day in
 * time, its last one in until), each from Matomo's archive of its day, week or month.
 */
export interface ArchivedTrend {
  unit: 'day'|'week'|'month';
  points: number;
  /** points without a value because the archive lacks days in them */
  missing: number;
  /** points where a row is not among those the archive keeps: no value either */
  cut: number;
  /** the first day counted the new way when points before it are counted the earlier way */
  changed: string|null;
  rows: TrendRow[];
}

export function loadArchivedTrend(
  idSaved: number,
  shown: { sort: string, order: string },
  abortController: AbortController,
): Promise<ArchivedTrend> {
  return AjaxHelper.fetch<ArchivedTrend>(
    {
      method: 'FeinwerkDataExploration.getArchivedTrend',
      idSaved: String(idSaved),
      sort: shown.sort,
      sortOrder: shown.order,
      filter_limit: -1,
    },
    { ...OPTIONS, abortController },
  );
}

/** A KPI card for the dashboard's period and segment (idSite, period, date, segment: the URL's). */
export function loadKpiCard(idSaved: number): Promise<KpiCardData> {
  return AjaxHelper.fetch<KpiCardData>({
    method: 'FeinwerkDataExploration.getKpiCard', idSaved: String(idSaved),
  }, OPTIONS);
}

/** One row of figures beside the table, and until when the fast data went that answered it. */
export interface Figures {
  figures: Record<string, number|null>|null;
  /** '' for any other source */
  asOf: string;
}

/**
 * The exact rest of the cut table ("Others"), asked on demand: null when nothing
 * was cut. Period, date and segment from the URL as for runExploration.
 */
export function runOthers(state: ExplorationState, question: Question|null): Promise<Figures> {
  return AjaxHelper.post<{
    others: Record<string, number|null>|null, visits?: number|null, asOf?: string,
  }>(
    { method: 'FeinwerkDataExploration.getOthers', format: 'json' },
    // the rest of the rows needs no pivot columns
    { definition: JSON.stringify(toDefinition(state, true)), ...questionParams(question) },
    OPTIONS,
  ).then((result) => ({
    figures: result && result.others
      ? { ...result.others, fwde_visits: result.visits ?? null }
      : null,
    asOf: (result && result.asOf) || '',
  }));
}

/**
 * The total row of the table: every metric over everything it covers, whatever rows it shows.
 * Period, date and segment from the URL as for runExploration. With unlessSlow null after a table
 * that took long, unless the server has the total already.
 */
export function runTotals(
  state: ExplorationState,
  unlessSlow: boolean,
  abortController: AbortController,
  question: Question|null,
): Promise<Figures> {
  return AjaxHelper.post<{
    totals: Record<string, number|null>|null, visits?: number, asOf?: string,
  }>(
    { method: 'FeinwerkDataExploration.getTotals', format: 'json', unlessSlow: unlessSlow ? '1' : '0' },
    { definition: JSON.stringify(toDefinition(state, true)), ...questionParams(question) },
    { ...OPTIONS, abortController },
  ).then((result) => ({
    figures: result.totals ? { ...result.totals, fwde_visits: result.visits ?? null } : null,
    asOf: result.asOf || '',
  }));
}

/**
 * Runs the funnel for the period and segment in the URL (POST body as runExploration).
 */
export function runFunnel(
  steps: FunnelStepState[],
  abortController: AbortController,
): Promise<FunnelRow[]> {
  return AjaxHelper.post<FunnelRow[]>(
    { method: 'FeinwerkDataExploration.getFunnel', format: 'json', filter_limit: -1 },
    { definition: JSON.stringify(toFunnelDefinition(steps)) },
    { ...OPTIONS, abortController },
  );
}

/**
 * The exploration with one comparison column (…__c1) and, with it, the total row and the own
 * view's shares; the page asks for each column separately.
 */
export function runComparison(
  state: ExplorationState,
  column: ComparisonColumn,
  abortController: AbortController,
  question: Question|null,
): Promise<ResultRow[]> {
  return AjaxHelper.post<ResultRow[]>(
    { method: 'FeinwerkDataExploration.getExploration', format: 'json', filter_limit: -1 },
    {
      // pivot and comparison are exclusive: the comparison wins
      definition: JSON.stringify(toDefinition(state, true)),
      comparisons: JSON.stringify([
        { segment: column.segment, period: column.period, date: column.date },
      ]),
      ...questionParams(question),
    },
    { ...OPTIONS, abortController },
  );
}

/**
 * The trend: without a column the first rows of the table per day, hour or month; with a
 * comparison column the own total (line 0) and that column's total (line 1).
 */
export function runTrend(
  state: ExplorationState,
  column: ComparisonColumn|null,
  abortController: AbortController,
  question: Question|null,
): Promise<TrendRow[]> {
  return AjaxHelper.post<TrendRow[]>(
    { method: 'FeinwerkDataExploration.getTrend', format: 'json', filter_limit: -1 },
    {
      // the trend follows the rows, never the pivot
      definition: JSON.stringify(toDefinition(state, true)),
      comparisons: column === null ? '' : JSON.stringify([
        { segment: column.segment, period: column.period, date: column.date },
      ]),
      ...questionParams(question),
    },
    { ...OPTIONS, abortController },
  );
}
