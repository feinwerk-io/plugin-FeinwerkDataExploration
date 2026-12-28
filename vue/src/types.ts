/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

export interface DimensionInfo {
  id: string;
  name: string;
  group: string;
  scope: 'visit'|'action';
  /** Kinds of action rows that can have a value (pageview, event, download, outlink, search). */
  kinds: string[];
  /**
   * every code of a dimension whose labels are translated, with its label in the viewer's
   * language: conditions on it are stored as codes ("in", "notIn")
   */
  codes?: Record<string, string>;
}

export interface MetricInfo {
  id: string;
  scope: 'visit'|'goal'|'action';
  name: string;
  nameInActionScope: string|null;
  /** Kind of action rows an action metric counts, null for visit and goal metrics. */
  kind: string|null;
  /** what the metric counts (Matomo's description), for the tooltip */
  description?: string;
  /** the metric list's heading; from scope when missing */
  group?: 'visits'|'goals'|'ecommerce'|'actions';
  /** the goal of a per-goal metric */
  idGoal?: number|null;
  unit?: string;
  aggregation?: string;
}

export interface Catalog {
  dimensions: DimensionInfo[];
  metrics: MetricInfo[];
}

export type FilterOperator = 'contains'|'equals'|'notContains'|'notEquals'|'startsWith'|'endsWith'
  |'notStartsWith'|'notEndsWith'|'matches'|'empty'|'notEmpty'|'gt'|'gte'|'lt'|'lte'|'in'|'notIn';

export interface RowFilter {
  /**
   * the label column of a dimension in the table ('label', 'secondary_label', ...), a selected
   * metric id, or the id of a dimension the table does not show
   */
  target: string;
  operator: FilterOperator;
  value: string;
  /** the index of its group */
  group: number;
}

/** Result as a table, a chart or both (null: the default for the result). */
export type ChartView = 'table'|'chart'|'both';

/** Bars of the rows, or the trend of the first rows over the days or hours. */
export type ChartType = 'bar'|'trend'|'donut';

/** The exact rest of a cut table ("Others", on demand): not asked, running, failed, calculated. */
export type OthersState = 'idle'|'loading'|'failed'|'done';

/** How conditions or groups combine: "all" with AND, "any" with OR. */
export type FilterMatch = 'all'|'any';

export interface ExplorationState {
  dimensions: string[];
  metrics: string[];
  sort: string;
  sortOrder: 'asc'|'desc';
  limit: number;
  filters: RowFilter[];
  view: ChartView|null;
  /** the metric of the chart, null: the default (chartMetricFor) */
  chartMetric: string|null;
  /** bars or the trend, null: bars */
  chartType: ChartType|null;
  /** how the filter groups combine (before filter groups: how the filters combine) */
  match: FilterMatch;
  /** how the conditions of each group combine, by group index */
  groupMatch: FilterMatch[];
  /** the pivot dimension, null: none */
  pivot: string|null;
  /** how many of the pivot's values become columns: 3, 5 or 10 */
  pivotLimit: number;
  /**
   * long dimension values in full instead of shortened in the middle; a
   * display choice, never part of the request
   */
  fullValues: boolean;
}

/** Kinds of funnel steps (FunnelStep::TYPES in PHP). */
export type StepType = 'pageUrl'|'pageTitle'|'eventCategory'|'eventAction'|'eventName'|'siteSearch'
  |'download'|'outlink'|'goal'|'anyGoal';

/** '' for goal steps */
export type StepOperator = 'contains'|'equals'|'startsWith'|'';

export interface FunnelStepState {
  type: StepType;
  operator: StepOperator;
  /** the text as typed (trimmed only for the request) */
  value: string;
  /** goal steps: the goal, null until one is chosen */
  idGoal: number|null;
}

/** One row of FeinwerkDataExploration.getFunnel. */
export interface FunnelRow {
  label: string;
  step: number;
  nb_visits: number;
  /** percent */
  share_of_start: number;
  /** percent */
  share_of_previous: number;
  nb_dropoffs: number;
}

/** A column of the comparison table: the own view or one of Matomo's comparisons. */
export interface ComparisonColumn {
  segment: string;
  period: string;
  date: string;
  title: string;
  /** the segment's title, the first line of the column title */
  segmentTitle?: string;
  /** the period's title, the second line ('' when only segments are compared) */
  periodTitle?: string;
  /** own: the page's segment and period; period/both: changes against the page's period */
  kind: 'own'|'segment'|'period'|'both';
}

/** The raw data check of one period (API getRawDataCoverage). */
export interface RawCoverage {
  /** the period's first and last day, YYYY-MM-DD in the website's time zone */
  first: string;
  last: string;
  /** the days checked, up to yesterday */
  checkedDays: number;
  /** no day missing or incomplete */
  complete: boolean;
  /**
   * Matomo counted visits for checked days, but no day of the period (today included) has a raw
   * visit
   */
  noRawData: boolean;
  /** days Matomo counted visits for that have no raw visit left */
  missingDays: number;
  /**
   * first and last day of each run of missing days; days without visits between two missing days
   * join the run
   */
  missingRanges: [string, string][];
  /** the day the raw data starts when it lacks visits (at most one) */
  incompleteDays: string[];
  /**
   * asked for a saved exploration: its report, read from the archive, has more of the period's days
   * than the raw data
   */
  reportHasMore?: boolean;
  /** the website's first day with data when it lies after the period's first day */
  dataFrom: string|null;
  /**
   * checked days before the first complete day with visits when every gap lies there (all checked
   * days without such a day, 0 without a gap); null when a gap follows a complete day
   */
  leadingGapDays: number|null;
}
