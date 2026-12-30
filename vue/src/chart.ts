/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  Catalog, ChartType, ChartView, ComparisonColumn, ExplorationState, OthersState,
} from './types';
import { changeKey, columnLabel, valueKey } from './comparison';
import { hasShare, isInteger, zeroForMissing as metricZeroForMissing } from './metricMeta';
import { addsUp, metricAddsUp } from './additivity';
import { ResultRow } from './api';
import { NUMBER_OPERATORS, tableLimit } from './state';
import { labelColumns, LABEL_COLUMNS, LABEL_JOIN } from './labels';
import { PivotValue } from './pivot';
import { ShownAs, shownValue } from './shownValue';

/** First dimensions shown as a line over time instead of bars. */
export const TIME_DIMENSIONS = ['date', 'hour', 'weekday'];

const NICE_STEPS = [1, 2, 2.5, 5, 10];

export interface ChartOptions {
  /** Matomo's weekday names, Monday first, as the API writes them */
  weekdayNames: string[];
  /** Matomo's 24 hour labels (0 to 23) as the API writes them */
  hourLabels?: string[];
  /** every day of the period (Y-m-d), null when unknown */
  periodDays?: string[]|null;
  /** days of the period (Y-m-d) whose figures are missing: without a row they are not zero */
  missingDays?: string[];
  /**
   * while comparing, per column (0: the own one): the period's days (Y-m-d) at whose place on the
   * axis the column's own day has no raw data
   */
  columnMissingDays?: string[][];
  /** false when the result was cut at the row limit */
  complete?: boolean;
  tickCount?: number;
  maxBars?: number;
  maxSeries?: number;
  /** the pivot's values: one bar or line per value */
  pivotValues?: PivotValue[];
  /** the metric's name: a line without another dimension is named by it */
  metricName?: string;
  /** how the bars are named: as the tables show the values */
  shownAs?: ShownAs;
}

export interface Scale {
  min: number;
  max: number;
  ticks: number[];
}

export interface ChartPoint {
  label: string;
  /** null: no value (a gap in a line) */
  value: number|null;
  /** the real date or hour of a compared period lined up by position (tooltip) */
  date?: string;
  /** the last day of a compared point of several days */
  until?: string;
  /** a week or month of which the figures lack days: cut by the period, or not over yet (trend) */
  partial?: boolean;
  /** counted the earlier way: an archived trend's days, weeks or months from before the change */
  earlier?: boolean;
  /** a compared period's change against the page's period, in percent (grouped bars' tooltip) */
  change?: number|null;
}

export interface ChartSeries {
  label: string;
  /** a compared period other than the page's (trend) */
  dashed?: boolean;
  /** a comparison column: coloured as Matomo colours its comparison series */
  comparison?: boolean;
  /** the trend's line (fwde_line): comparison line n is column n, also after a missing line */
  line?: number;
  /** one point per category, in the order of the categories */
  points: ChartPoint[];
}

export interface ChartModel {
  type: 'bar'|'line';
  categories: string[];
  series: ChartSeries[];
  /** rows (bars) or values of the second dimension (lines) not shown */
  omittedRows: number;
  omittedSeries: number;
  /** a line chart of a result cut at the row limit: points outside the result are gaps */
  incomplete: boolean;
  /** a complete line chart with points without a value (a rate without visits, a number filter) */
  gaps: boolean;
  /** a line chart that leaves out days whose figures are missing */
  missingDays?: boolean;
  scale: Scale;
}

/**
 * The title of the result: the names of its dimensions, e.g. "Channel type × Browser", and with a
 * text function those of the pivot's columns too, e.g. "Country, columns: Device type".
 */
export function resultTitle(
  state: ExplorationState,
  catalog: Catalog,
  text?: (key: string, ...values: string[]) => string,
): string {
  const nameOf = (id: string) => catalog.dimensions.find((d) => d.id === id)?.name || id;
  const rows = state.dimensions.map(nameOf).join(' × ');
  return text && state.pivot
    ? text('FeinwerkDataExploration_TitleWithPivot', rows, nameOf(state.pivot)) : rows;
}

/** Readable steps between axis labels: days, weeks, fortnights; hours in parts of a day. */
const LABEL_STEPS: Record<'day'|'hour', number[]> = {
  day: [1, 2, 7, 14, 28],
  hour: [1, 2, 3, 4, 6, 12],
};

/**
 * Every how many categories the time axis is labelled: the smallest readable step whose labels
 * do not overlap (days weekly as in Matomo's graphs, always on the first day's weekday). When even
 * the largest step does not fit, the first and the last category, or only the first.
 *
 * @param plotWidth the width from the first to the last category, in pixels
 * @param labelWidth the width one label needs, gap included
 */
export function axisLabelStep(
  count: number,
  plotWidth: number,
  labelWidth: number,
  kind: 'day'|'hour'|'other',
): number {
  if (count <= 1) {
    return 1;
  }
  const spacing = plotWidth / (count - 1);
  const steps = kind === 'other'
    ? Array.from({ length: count - 1 }, (_, i) => i + 1)
    : LABEL_STEPS[kind].filter((step) => step < count);
  const fitting = steps.find((step) => step * spacing >= labelWidth);
  if (fitting !== undefined) {
    return fitting;
  }
  return plotWidth >= labelWidth ? count - 1 : count;
}

/** Readable steps between months, counted from a January where two labels or more come of it. */
const MONTH_STEPS = [1, 2, 3, 6, 12, 24, 60];

/** The categories (days or months, YYYY-MM-DD) at which a month starts, as many as have room. */
function monthTicks(
  categories: string[],
  plotWidth: number,
  labelWidth: number,
  kind: 'day'|'month',
): number[] {
  const spacing = (plotWidth / Math.max(1, categories.length - 1)) * (kind === 'month' ? 1 : 28);
  const step = MONTH_STEPS.find((months) => months * spacing >= labelWidth);
  if (step === undefined) {
    return [];
  }
  const starts = categories.map((_, index) => index)
    .filter((index) => kind === 'month' || categories[index].endsWith('-01'));
  const fromJanuary = starts.filter((index) => {
    const [year, month] = categories[index].split('-').map(Number);
    return (year * 12 + month - 1) % step === 0;
  });
  return fromJanuary.length > 1 ? fromJanuary : starts.filter((_, month) => month % step === 0);
}

/**
 * Which categories the time axis labels. Days and hours as axisLabelStep() says; the days of a
 * long period, and months, by the months that start there (`months`: the labels name the month).
 *
 * @param plotWidth the width from the first to the last category, in pixels
 * @param labelWidth the width one label of a category needs, gap included
 * @param monthWidth the width the label of a month needs, gap included
 */
export function axisTicks(
  categories: string[],
  plotWidth: number,
  labelWidth: number,
  monthWidth: number,
  kind: 'day'|'hour'|'month'|'other',
): { ticks: number[], months: boolean } {
  const step = axisLabelStep(
    categories.length,
    plotWidth,
    labelWidth,
    kind === 'month' ? 'other' : kind,
  );
  if (kind === 'month' || (kind === 'day' && !LABEL_STEPS.day.includes(step))) {
    const ticks = monthTicks(categories, plotWidth, monthWidth, kind);
    if (ticks.length > 1) {
      return { ticks, months: true };
    }
  }
  return {
    ticks: categories.map((_, index) => index).filter((index) => index % step === 0),
    months: false,
  };
}

/**
 * Where a time axis label of 11 pixels stands: centred below its point, or ending with the chart
 * where half of it would pass the right edge (a cut "Sun, Dec 20" reads as another day).
 */
export function axisLabelPlace(x: number, label: string, width: number): {
  x: number, anchor: 'middle'|'end',
} {
  return x + (label.length * 6.5) / 2 > width ? { x: width, anchor: 'end' } : { x, anchor: 'middle' };
}

/** A trend is possible without a time dimension (with one, the chart has a time axis already). */
export function canTrend(state: ExplorationState): boolean {
  return !state.dimensions.some((id) => TIME_DIMENSIONS.includes(id));
}

/** Two rows or more; one row when its trend can be shown (with the state). */
export function canChart(rowCount: number, state?: ExplorationState): boolean {
  return rowCount >= 2
    || (rowCount === 1 && state !== undefined && canTrend(state));
}

/**
 * Both where a chart makes sense, the table otherwise; a chosen view only while it is possible.
 * One row (its trend) shows the table unless a chart view was chosen.
 */
export function effectiveView(state: ExplorationState, rowCount: number): ChartView {
  if (rowCount >= 2) {
    return state.view || 'both';
  }
  return canChart(rowCount, state) ? state.view || 'table' : 'table';
}

/** The chosen chart metric, else the sorted metric, else the first metric. */
export function chartMetricFor(state: ExplorationState): string {
  if (state.chartMetric && state.metrics.includes(state.chartMetric)) {
    return state.chartMetric;
  }
  return state.metrics.includes(state.sort) ? state.sort : state.metrics[0];
}

function finite(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

/** Rounds to the precision of the step, so ticks print as 0.3 and not 0.30000000000000004. */
function round(value: number, step: number): number {
  const decimals = Math.min(20, Math.max(0, -Math.floor(Math.log10(step)) + 2));
  return Number(value.toFixed(decimals));
}

const UNIT_SCALE: Scale = { min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] };

/**
 * An axis from zero (or the smallest negative value) to a round maximum with about `tickCount`
 * steps; whole-number steps for counts.
 */
export function niceScale(
  minValue: number,
  maxValue: number,
  tickCount = 5,
  integer = false,
): Scale {
  const low = Math.min(finite(minValue), 0);
  const high = Math.max(finite(maxValue), 0);
  const span = high - low;
  if (span < 1e-9) {
    return UNIT_SCALE;
  }
  if (!Number.isFinite(span) || Math.max(-low, high) > 1e300) {
    // too large for round steps (e.g. an event value near the largest number)
    return { min: low, max: high, ticks: [low, high] };
  }
  const raw = span / Math.max(1, tickCount);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const candidates = NICE_STEPS
    .map((s) => s * magnitude)
    .filter((s) => !integer || Number.isInteger(s));
  const fallback = integer ? Math.max(1, Math.ceil(raw)) : 10 * magnitude;
  const step = candidates.find((s) => s >= raw) || fallback;
  const min = round(Math.floor(low / step) * step, step);
  const max = round(Math.ceil(high / step) * step, step);
  const count = Math.min(50, Math.round((max - min) / step));
  const ticks = Array.from({ length: count + 1 }, (_, i) => round(min + i * step, step));
  return { min, max, ticks };
}

/** a cell's number, or null for a missing or empty one (never NaN) */
function numberOrNull(value: unknown): number|null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function valueOf(row: ResultRow, metric: string): number {
  const value = Number(row[metric]);
  return Number.isFinite(value) ? value : 0;
}

/** Position on the time axis: dates as they are, hours and weekdays as Matomo orders them. */
export function timeOrder(
  dimension: string,
  weekdayNames: string[],
  hourLabels: string[],
): (label: string) => number|string {
  if (dimension === 'hour') {
    return (label) => {
      const index = hourLabels.indexOf(label);
      return index < 0 ? parseInt(label, 10) : index;
    };
  }
  if (dimension === 'weekday') {
    return (label) => {
      const index = weekdayNames.indexOf(label);
      return index < 0 ? weekdayNames.length : index;
    };
  }
  return (label) => label;
}

export function compareKeys(a: number|string, b: number|string): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return (Number.isNaN(a) ? Infinity : a) - (Number.isNaN(b) ? Infinity : b);
  }
  return String(a).localeCompare(String(b));
}

/**
 * a bar's label: the row's dimension values joined, as the tables show them (a URL by its path
 * where all share one host)
 */
export function rowLabel(row: ResultRow, shownAs: ShownAs = {}): string {
  return LABEL_COLUMNS.filter((column) => row[column] !== undefined)
    .map((column) => String(shownValue(row, column, shownAs))).join(LABEL_JOIN);
}

/** the name of a point: every value whole, but days in the same words as in its label */
function wholeLabel(row: ResultRow, shownAs: ShownAs): string {
  return rowLabel(row, { days: shownAs.days, language: shownAs.language });
}

function barModel(
  rows: ResultRow[],
  metric: string,
  maxBars: number,
  tickCount: number,
  shownAs: ShownAs,
): ChartModel {
  const top = [...rows]
    .sort((a, b) => valueOf(b, metric) - valueOf(a, metric))
    .slice(0, maxBars);
  const values = top.map((row) => valueOf(row, metric));
  return {
    type: 'bar',
    categories: top.map((row) => rowLabel(row, shownAs)),
    series: [{
      label: metric,
      points: top.map((row) => ({ label: wholeLabel(row, shownAs), value: valueOf(row, metric) })),
    }],
    omittedRows: Math.max(0, rows.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(
      Math.min(...values),
      Math.max(...values),
      tickCount,
      isInteger(metric),
    ),
  };
}

function lineModel(
  rows: ResultRow[],
  metric: string,
  order: (label: string) => number|string,
  /** every value of the time axis when missing values are real zeros, else null */
  allCategories: string[]|null,
  zeroForMissing: boolean,
  complete: boolean,
  maxSeries: number,
  tickCount: number,
  metricName: string,
  missingDays: Set<string>,
): ChartModel {
  const present = rows.map((row) => String(row.label));
  const categories = [...new Set([...(allCategories || []), ...present])]
    .sort((a, b) => compareKeys(order(a), order(b)));
  const hasSecond = rows.some((row) => row.secondary_label !== undefined);
  const groups = new Map<string, ResultRow[]>();
  rows.forEach((row) => {
    const key = hasSecond ? String(row.secondary_label) : metricName;
    groups.set(key, [...(groups.get(key) || []), row]);
  });
  // the largest values of the second dimension by their total, ties by name
  const ranked = [...groups.entries()]
    .map(([label, groupRows]) => ({
      label,
      groupRows,
      total: groupRows.reduce((sum, row) => sum + valueOf(row, metric), 0),
    }))
    .sort((a, b) => b.total - a.total || a.label.localeCompare(b.label));
  const kept = ranked.slice(0, maxSeries);
  const known = new Set(present);
  // no line has a value there
  const isMissing = (category: string) => missingDays.has(category) && !known.has(category);
  const zero = zeroForMissing ? 0 : null;
  const series = kept.map(({ label, groupRows }) => {
    const byLabel = new Map(groupRows.map((row) => [String(row.label), row]));
    return {
      label,
      points: categories.map((category) => {
        const row = byLabel.get(category);
        const none = isMissing(category) ? null : zero;
        return { label: category, value: row ? valueOf(row, metric) : none };
      }),
    };
  });
  const values = series
    .flatMap((s) => s.points.map((p) => p.value))
    .filter((value): value is number => value !== null);
  return {
    type: 'line',
    categories,
    series,
    omittedRows: 0,
    omittedSeries: ranked.length - kept.length,
    incomplete: !complete,
    gaps: complete && series.some((s) => s.points
      .some((p) => p.value === null && !isMissing(p.label))),
    missingDays: complete && categories.some(isMissing),
    scale: niceScale(
      Math.min(0, ...values),
      Math.max(0, ...values),
      tickCount,
      isInteger(metric),
    ),
  };
}

/**
 * The bar chart of a pivot: the largest rows by the metric's total,
 * one bar per pivot value (no bars for Others and Total).
 */
function pivotBarModel(
  rows: ResultRow[],
  values: PivotValue[],
  metric: string,
  maxBars: number,
  tickCount: number,
  shownAs: ShownAs,
): ChartModel {
  const top = [...rows]
    .sort((a, b) => (numberOrNull(b[metric]) ?? 0) - (numberOrNull(a[metric]) ?? 0))
    .slice(0, maxBars);
  const series: ChartSeries[] = values.map((value, n) => ({
    label: value.label,
    points: top.map((row) => ({
      label: wholeLabel(row, shownAs),
      value: numberOrNull(row[`${metric}__p${n + 1}`]),
    })),
  }));
  const numbers = series.flatMap((s) => s.points.map((p) => p.value))
    .filter((value): value is number => value !== null);
  return {
    type: 'bar',
    categories: top.map((row) => rowLabel(row, shownAs)),
    series,
    omittedRows: Math.max(0, rows.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(
      Math.min(0, ...numbers),
      Math.max(0, ...numbers),
      tickCount,
      isInteger(metric),
    ),
  };
}

/**
 * The bar chart while comparing: the largest rows of the own view by the metric, one series per
 * comparison column (own view first), coloured as Matomo's comparison series; a compared period
 * carries its change for the tooltip.
 */
export function compareBarModel(
  rows: ResultRow[],
  columns: ComparisonColumn[],
  metric: string,
  options: { maxBars?: number, tickCount?: number, shownAs?: ShownAs },
): ChartModel {
  const { maxBars = 10, tickCount = 5, shownAs = {} } = options;
  const data = rows.filter((row) => !row.fwde_total);
  const top = [...data]
    .sort((a, b) => (numberOrNull(b[metric]) ?? 0) - (numberOrNull(a[metric]) ?? 0))
    .slice(0, maxBars);
  const series: ChartSeries[] = columns.map((column, n) => ({
    label: columnLabel(column),
    comparison: true,
    points: top.map((row) => {
      const point: ChartPoint = {
        label: wholeLabel(row, shownAs),
        value: numberOrNull(row[valueKey(metric, n)]),
      };
      if (column.kind === 'period' || column.kind === 'both') {
        point.change = numberOrNull(row[changeKey(metric, n)]);
      }
      return point;
    }),
  }));
  const values = series.flatMap((s) => s.points.map((p) => p.value))
    .filter((value): value is number => value !== null);
  return {
    type: 'bar',
    categories: top.map((row) => rowLabel(row, shownAs)),
    series,
    omittedRows: Math.max(0, data.length - maxBars),
    omittedSeries: 0,
    incomplete: false,
    gaps: false,
    scale: niceScale(
      Math.min(0, ...values),
      Math.max(0, ...values),
      tickCount,
      isInteger(metric),
    ),
  };
}

/**
 * The hint above a compared chart (translation key, '' for none): grouped bars show every column
 * themselves; the lines of a time dimension and the trend show column totals; a time dimension in
 * second place shows the own view.
 */
export function compareChartHint(
  state: ExplorationState,
  chartType: ChartType,
  columnCount: number,
): string {
  const [first, second] = state.dimensions;
  const singleTime = TIME_DIMENSIONS.includes(first) && second === undefined;
  if (chartType === 'trend' || (singleTime && columnCount > 1)) {
    return 'FeinwerkDataExploration_CompareTrendHint';
  }
  if (state.dimensions.some((id) => TIME_DIMENSIONS.includes(id))) {
    return 'FeinwerkDataExploration_CompareChartHint';
  }
  return columnCount > 1 ? '' : 'FeinwerkDataExploration_CompareChartHint';
}

/**
 * The chart of a result: a line over time when a dimension is a time dimension (the first one when
 * both are; one line per value of the other dimension), otherwise one bar per row. Values are never
 * added up, so every metric works.
 *
 * A missing point is zero only when the result is complete (not cut at the row limit), no metric
 * filter removed rows and the metric is a count or a sum; then every hour, weekday and day of the
 * period is on the axis. Otherwise it is a gap, as is a day whose figures are missing.
 */
export function chartModel(
  rows: ResultRow[],
  state: ExplorationState,
  metric: string,
  options: ChartOptions,
): ChartModel {
  const {
    weekdayNames, hourLabels = [], periodDays = null, complete = true,
    tickCount = 5, maxBars = 20, pivotValues = [], shownAs = {}, missingDays = [],
  } = options;
  let { maxSeries = 5 } = options;
  const own = rows.filter((row) => !row.fwde_total);
  // the first time dimension is the axis, one line per value of the others ("Browser x Date": one
  // line per browser)
  const axis = state.dimensions.findIndex((id) => TIME_DIMENSIONS.includes(id));
  if (pivotValues.length && (axis < 0 || state.dimensions.length > 1)) {
    return pivotBarModel(own, pivotValues, metric, Math.min(maxBars, 10), tickCount, shownAs);
  }
  if (axis < 0) {
    return barModel(own, metric, maxBars, tickCount, shownAs);
  }
  const dimension = state.dimensions[axis];
  const columns = labelColumns(state.dimensions.length);
  let data = own;
  if (pivotValues.length) {
    // a single time dimension with a pivot: one line per pivot value
    maxSeries = pivotValues.length;
    data = own.flatMap((row) => pivotValues.map((value, n) => ({
      label: row.label,
      secondary_label: value.label,
      [metric]: row[`${metric}__p${n + 1}`],
    })));
  } else if (columns.length > 1) {
    data = own.map((row) => ({
      ...row,
      label: row[columns[axis]],
      secondary_label: columns.filter((_, i) => i !== axis)
        .map((c) => String(shownValue(row, c, { days: shownAs.days, language: shownAs.language })))
        .join(' · '),
    }));
  }
  const metricFilter = state.filters.some((f) => NUMBER_OPERATORS.includes(f.operator));
  const zeroForMissing = complete && !metricFilter && metricZeroForMissing(metric);
  let allCategories: string[]|null = null;
  const lacksDays = complete && !metricFilter && dimension === 'date' && missingDays.length > 0;
  if (lacksDays) {
    // the days that are missing have their place on the axis, whatever the metric
    allCategories = periodDays;
  } else if (zeroForMissing) {
    if (dimension === 'hour' && hourLabels.length === 24) {
      allCategories = hourLabels;
    } else if (dimension === 'weekday' && weekdayNames.length === 7) {
      allCategories = weekdayNames;
    } else if (dimension === 'date') {
      allCategories = periodDays;
    }
  }
  return lineModel(
    data,
    metric,
    timeOrder(dimension, weekdayNames, hourLabels),
    allCategories,
    zeroForMissing,
    complete,
    maxSeries,
    tickCount,
    options.metricName || metric,
    new Set(lacksDays ? missingDays : []),
  );
}

function coordinate(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** SVG path through the values; a null value ends the line, the next value starts a new one. */
export function linePath(
  values: (number|null)[],
  x: (index: number) => number,
  y: (value: number) => number,
): string {
  const parts: string[] = [];
  let drawing = false;
  values.forEach((value, index) => {
    if (value === null) {
      drawing = false;
      return;
    }
    parts.push(`${drawing ? 'L' : 'M'}${coordinate(x(index))},${coordinate(y(value))}`);
    drawing = true;
  });
  return parts.join(' ');
}

/**
 * A line in two paths: the way between whole points, and the way to and from a point that lacks
 * days of its week or month, which is drawn in another pattern (it would look like a fall).
 */
export function linePaths(
  points: ChartPoint[],
  x: (index: number) => number,
  y: (value: number) => number,
): { whole: string, partial: string } {
  const ways: string[] = [];
  let drawing = false;
  points.forEach((point, index) => {
    const before = points[index - 1];
    const isWay = !!before && before.value !== null && point.value !== null
      && !!(before.partial || point.partial);
    if (isWay) {
      const [from, to] = [before.value as number, point.value as number];
      const start = `M${coordinate(x(index - 1))},${coordinate(y(from))} `;
      ways.push(`${drawing ? '' : start}L${coordinate(x(index))},${coordinate(y(to))}`);
    }
    drawing = isWay;
  });
  return {
    whole: linePath(points.map((point) => (point.partial ? null : point.value)), x, y),
    partial: ways.join(' '),
  };
}

/** the fewest characters a dimension keeps when a label is cut per dimension */
const MIN_PART_CHARS = 6;
/** the fewest characters a cut takes from a dimension: the ellipsis costs one of them */
const MIN_CUT = 3;

/** text cut to a number of characters with an ellipsis in the middle */
function cutMiddle(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }
  const keep = Math.max(0, maxChars - 1);
  const tail = Math.floor(keep / 2);
  return `${text.slice(0, keep - tail)}…${tail > 0 ? text.slice(-tail) : ''}`;
}

/**
 * How many characters each dimension may show, so that dimensions of these lengths fit into room:
 * characters come from the longest dimension first (from one already cut when two are equal), a
 * dimension's first cut takes at least MIN_CUT and none goes below MIN_PART_CHARS.
 */
function dimensionBudgets(lengths: number[], room: number): number[] {
  const budgets = [...lengths];
  let excess = budgets.reduce((sum, n) => sum + n, 0) - room;
  while (excess > 0) {
    let pick = -1;
    budgets.forEach((budget, index) => {
      if (budget <= MIN_PART_CHARS) {
        return;
      }
      const cut = budget < lengths[index];
      const best = pick < 0 ? -1 : budgets[pick];
      const pickUncut = pick >= 0 && budgets[pick] === lengths[pick];
      if (budget > best || (budget === best && cut && pickUncut)) {
        pick = index;
      }
    });
    if (pick < 0) {
      break;
    }
    const step = budgets[pick] === lengths[pick] ? MIN_CUT : 1;
    const taken = Math.min(step, budgets[pick] - MIN_PART_CHARS);
    budgets[pick] -= taken;
    excess -= taken;
  }
  return budgets;
}

/** a dimension's value within its budget: one just over it loses MIN_CUT characters all the same */
function cutPart(part: string, budget: number): string {
  if (part.length <= budget) {
    return part;
  }
  return cutMiddle(part, Math.min(budget, Math.max(MIN_PART_CHARS, part.length - MIN_CUT)));
}

/**
 * The labels of a chart, each cut to a number of characters with an ellipsis in the middle, so
 * labels that start alike (URLs) keep their different ends. Labels of several dimensions are cut
 * per dimension, with one room per dimension for all labels: a value reads the same in every row,
 * each dimension keeps its start and end (rows that differ only in a middle one stay apart), and a
 * dimension whose values fit stays whole and leaves the room to the longer ones. Where there is no
 * room for a readable piece of every dimension, or a label splits into another number of parts than
 * dimensions (a value that holds the join itself), that label is cut on its own. Labels that all
 * fit stay whole, though the longest values of the dimensions may sit in different rows.
 */
export function truncateLabels(labels: string[], maxChars: number, dimensions?: number): string[] {
  if (labels.every((label) => label.length <= maxChars)) {
    return labels;
  }
  const split = labels.map((label) => label.split(LABEL_JOIN));
  const counts = split.map((parts) => parts.length);
  const count = dimensions ?? Math.max(0, ...counts);
  const room = maxChars - LABEL_JOIN.length * (count - 1);
  const shared = count > 1 && room >= count * MIN_PART_CHARS;
  const lengths = Array.from({ length: count }, (_, index) => Math.max(0, ...split
    .filter((parts) => parts.length === count).map((parts) => parts[index].length)));
  const budgets = shared ? dimensionBudgets(lengths, room) : [];
  return labels.map((label, index) => {
    if (label.length <= maxChars && !(shared && counts[index] === count)) {
      return label;
    }
    if (shared && counts[index] === count) {
      return split[index].map((part, p) => cutPart(part, budgets[p])).join(LABEL_JOIN);
    }
    const parts = split[index];
    const ownRoom = maxChars - LABEL_JOIN.length * (parts.length - 1);
    if (parts.length < 2 || ownRoom < parts.length * MIN_PART_CHARS) {
      return cutPart(label, maxChars);
    }
    const own = dimensionBudgets(parts.map((part) => part.length), ownRoom);
    return parts.map((part, p) => cutPart(part, own[p])).join(LABEL_JOIN);
  });
}

/**
 * How many dimensions of these labels stand on the first of two lines, the others on the second:
 * the split that cuts the least, the first dimension alone when that cuts nothing more. 0 when
 * every label fits on one line.
 */
export function firstLineDimensions(
  labels: string[],
  maxChars: number,
  dimensions: number,
): number {
  if (dimensions < 2 || labels.every((label) => label.length <= maxChars)) {
    return 0;
  }
  const split = labels.map((label) => label.split(LABEL_JOIN))
    .filter((parts) => parts.length === dimensions);
  const lengths = Array.from({ length: dimensions }, (_, index) => (
    Math.max(0, ...split.map((parts) => parts[index].length))));
  const cut = (line: number[]) => Math.max(0, line.reduce((sum, n) => sum + n, 0)
    + LABEL_JOIN.length * (line.length - 1) - maxChars);
  let best = 1;
  let least = Infinity;
  for (let first = 1; first < dimensions; first += 1) {
    const both = cut(lengths.slice(0, first)) + cut(lengths.slice(first));
    if (both < least) {
      best = first;
      least = both;
    }
  }
  return best;
}

/** one label cut as truncateLabels cuts it among others of its kind */
export function truncateLabel(label: string, maxChars: number): string {
  return truncateLabels([label], maxChars)[0];
}

/** A slice of the donut; "Others" carries Matomo's key as its label. */
export interface DonutSlice {
  label: string;
  value: number;
  share: number;
  others?: boolean;
}

export interface DonutModel {
  slices: DonutSlice[];
  total: number;
}

// "All other rows": the table's own "Others" row starts after its row limit, the donut's rest
// after its slices, so the two never share a name with different numbers
export const DONUT_OTHERS_LABEL = 'FeinwerkDataExploration_DonutRest';

/**
 * The donut of one count or sum: the largest rows (at most maxSlices) and "Others" for the rest
 * of the shown rows plus the exact rest of a cut table (others, null when not calculated).
 */
export function donutModel(
  rows: ResultRow[],
  metric: string,
  others: number|null,
  maxSlices = 9,
): DonutModel {
  const values = rows
    .map((row) => ({ label: rowLabel(row), value: Number(row[metric]) || 0 }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
  const top = values.slice(0, maxSlices);
  const rest = values.slice(maxSlices).reduce((sum, entry) => sum + entry.value, 0)
    + (others !== null && others > 0 ? others : 0);
  const parts = rest > 0
    ? [...top, { label: DONUT_OTHERS_LABEL, value: rest, others: true }]
    : top;
  const total = parts.reduce((sum, entry) => sum + entry.value, 0);
  return {
    slices: parts.map((entry) => ({ ...entry, share: total > 0 ? entry.value / total : 0 })),
    total,
  };
}

/**
 * Why the donut cannot show the chart metric (a lang key), null when it can: only counts and
 * sums, only rows that add up to the total, not while comparing. A cut table's rest is calculated
 * for all its metrics at once, so there every one of them has to add up.
 */
export function donutBlocker(
  state: ExplorationState,
  catalog: Catalog,
  metric: string,
  comparing: boolean,
  cut = false,
): string|null {
  if (comparing) {
    return 'FeinwerkDataExploration_DonutNotWhileComparing';
  }
  if (state.pivot) {
    // with a pivot the chart offers bars only
    return 'FeinwerkDataExploration_ReasonNotWithPivot';
  }
  if (!hasShare(metric)) {
    return 'FeinwerkDataExploration_DonutNeedsCount';
  }
  if (cut ? !addsUp(state, catalog) : !metricAddsUp(state, catalog, metric)) {
    return 'FeinwerkDataExploration_DonutNeedsSum';
  }
  return null;
}

/**
 * The chart that shows: the chosen donut while it qualifies (donutReason null) and there are two
 * rows or more, else the trend or the bars as chartTypeFor decides.
 */
export function effectiveChartType(
  state: ExplorationState,
  rowCount: number,
  donutReason: string|null,
  pivoting = false,
): ChartType {
  // a time dimension draws a line over time and offers no switch, so no donut there either
  if (state.chartType === 'donut' && rowCount >= 2 && donutReason === null && canTrend(state)) {
    return 'donut';
  }
  // with a pivot the chart offers bars only
  if (!canTrend(state) || pivoting) {
    return 'bar';
  }
  return rowCount === 1 || state.chartType === 'trend' ? 'trend' : 'bar';
}

/**
 * The SVG path of one ring segment from startShare to startShare + share of the circle (0 at the
 * top, clockwise); a share of the whole circle as two half rings.
 */
export function donutArc(
  startShare: number,
  share: number,
  outer: number,
  inner: number,
  centre: number,
): string {
  if (share >= 0.9999) {
    return `${donutArc(0, 0.5, outer, inner, centre)} ${donutArc(0.5, 0.5, outer, inner, centre)}`;
  }
  const point = (radius: number, at: number) => {
    const angle = at * 2 * Math.PI - Math.PI / 2;
    const x = centre + radius * Math.cos(angle);
    const y = centre + radius * Math.sin(angle);
    return `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`;
  };
  const end = startShare + share;
  const large = share > 0.5 ? 1 : 0;
  return `M ${point(outer, startShare)} A ${outer} ${outer} 0 ${large} 1 ${point(outer, end)} `
    + `L ${point(inner, end)} A ${inner} ${inner} 0 ${large} 0 ${point(inner, startShare)} Z`;
}

/**
 * Whether the page asks for the exact rest because of the donut (on demand):
 * only while a donut of a cut table is on screen (not in the table view) and nothing runs.
 */
export function donutNeedsOthers(page: {
  chartType: ChartType,
  view: ChartView,
  cut: boolean,
  othersState: OthersState,
  loading: boolean,
}): boolean {
  return page.chartType === 'donut' && page.view !== 'table' && page.cut
    && page.othersState === 'idle' && !page.loading;
}

/**
 * The page's rest after the server answered: final either way. "No rest" (the server found the
 * table not cut) is an answer too, so the donut never asks again for the same table.
 */
export function othersAnswered(
  answer: Record<string, number|null>|null,
): { others: Record<string, number|null>|null, othersState: OthersState } {
  return { others: answer, othersState: 'done' };
}

/**
 * Whether the lines of a time dimension need the exploration's every row, which the chart then
 * fetches separately with every day: the table reached its row limit, which is below the largest
 * one; not while comparing (the lines show column totals).
 */
export function needsFullTimeRows(
  state: ExplorationState,
  rowCount: number,
  maxRows: number,
  comparing: boolean,
  pivoting = false,
): boolean {
  // a pivot draws bars of the table's rows, lines only over a single time dimension
  return !comparing
    && !(pivoting && state.dimensions.length > 1)
    && state.dimensions.some((id) => TIME_DIMENSIONS.includes(id))
    && rowCount >= tableLimit(state)
    && state.limit < maxRows;
}
