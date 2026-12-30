/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { formatDate } from './format';
import { ComparisonColumn, RawCoverage } from './types';

type Translate = (key: string, ...args: string[]) => string;

/**
 * One request of the raw data check: a period and the table's comparison columns (1-based) it
 * stands for.
 */
export interface CoverageRequest {
  key: string;
  period: string;
  date: string;
  columns: number[];
}

/** A checked period as the warning names it. */
export interface CoverageEntry {
  /** the period's title as Matomo's comparison list names it */
  title: string;
  own: boolean;
  result: RawCoverage;
}

const KEY = 'FeinwerkDataExploration_';

/**
 * The periods to check: the own one first, then each distinct compared period. Segment
 * comparisons share the own period's answer, as deletions and imports hit every visit of a day.
 */
export function coverageRequests(
  own: { period: string, date: string },
  columns: ComparisonColumn[],
): CoverageRequest[] {
  const requests: CoverageRequest[] = [{
    key: 'own', period: own.period, date: own.date, columns: [],
  }];
  columns.forEach((column, i) => {
    const n = i + 1;
    const samePeriod = column.kind === 'own' || column.kind === 'segment'
      || (column.period === own.period && column.date === own.date);
    if (samePeriod) {
      requests[0].columns.push(n);
      return;
    }
    const key = `${column.period}|${column.date}`;
    const existing = requests.find((request) => request.key === key);
    if (existing) {
      existing.columns.push(n);
    } else {
      requests.push({
        key, period: column.period, date: column.date, columns: [n],
      });
    }
  });
  return requests;
}

/** days and runs of days; "; " between them, as a date in English holds a comma itself */
function dayList(ranges: [string, string][], language: string, translate: Translate): string {
  return ranges.map(([from, to]) => (from === to
    ? formatDate(from, language)
    : translate(`${KEY}RawCoverageRange`, formatDate(from, language), formatDate(to, language))
  )).join('; ');
}

/** The warning's line for one period, '' when it is complete. */
export function coverageLine(entry: CoverageEntry, language: string, translate: Translate): string {
  const { result } = entry;
  if (result.complete) {
    return '';
  }
  const label = translate(`${KEY}${entry.own ? 'RawCoverageThisPeriod' : 'RawCoverageComparedPeriod'}`, entry.title);
  if (result.noRawData) {
    return translate(`${KEY}RawCoverageNone`, label);
  }
  const incomplete = result.incompleteDays
    .map((day) => translate(`${KEY}RawCoverageIncomplete`, formatDate(day, language)))
    .join('; ');
  if (result.missingDays === 0) {
    return `${label}: ${incomplete}`;
  }
  const missing = translate(
    `${KEY}RawCoverageMissing`,
    label,
    String(result.missingDays),
    String(result.checkedDays),
    dayList(result.missingRanges, language, translate),
  );
  return incomplete === '' ? missing : `${missing}; ${incomplete}`;
}

function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function daysOf(first: string, last: string): number {
  return Math.round((Date.parse(`${last}T00:00:00Z`) - Date.parse(`${first}T00:00:00Z`)) / 86400000) + 1;
}

/**
 * Per comparison column (0: the first) the own period's days at whose place in a chart the
 * column's own day has no raw data: compared periods line up by position. None for a period that
 * is not checked yet.
 */
export function missingDaysByColumn(
  requests: CoverageRequest[],
  coverage: Record<string, RawCoverage|undefined>,
  columnCount: number,
): string[][] {
  const days: string[][] = Array.from({ length: columnCount }, () => []);
  const { own } = coverage;
  requests.forEach(({ key, columns }) => {
    const result = coverage[key];
    if (!own || !result) {
      return;
    }
    const shift = daysOf(result.first, own.first) - 1;
    const missing = result.missingRanges.flatMap(([from, to]) => Array.from(
      { length: daysOf(from, to) },
      (_, i) => addDays(from, i + shift),
    )).filter((day) => day <= own.last);
    columns.forEach((n) => {
      days[n - 1] = missing;
    });
  });
  return days;
}

/**
 * The sentence for the own period when nothing is compared: the affected days of all the
 * period's days (today and later ones count, as under a saved exploration's table).
 */
function coverageSentence(result: RawCoverage, language: string, translate: Translate): string {
  const parts = result.missingRanges.length
    ? [dayList(result.missingRanges, language, translate)]
    : [];
  result.incompleteDays.forEach((day) => {
    parts.push(translate(`${KEY}RawCoverageIncomplete`, formatDate(day, language)));
  });
  const affected = result.missingDays + result.incompleteDays.length;
  const days = daysOf(result.first, result.last);
  // "1 of the period's 1 days" reads oddly: when every day lacks raw data, the days are named only
  if (affected >= days) {
    return translate(`${KEY}RawCoverageReportNoteAll`, parts.join('; '));
  }
  return translate(`${KEY}RawCoverageReportNote`, String(affected), String(days), parts.join('; '));
}

/**
 * The warning's texts and the hint on the website's first day with data (the same day for every
 * period, named once). Without compared periods the own period gets one sentence (intro, no
 * lines); while comparing an intro and one line per period that is not complete.
 */
export function coverageLines(
  entries: CoverageEntry[],
  language: string,
  translate: Translate,
): { intro: string, lines: string[], beforeData: string|null } {
  const lines = entries.map((entry) => coverageLine(entry, language, translate)).filter((line) => line !== '');
  const from = entries.find((entry) => entry.result.dataFrom)?.result.dataFrom || null;
  const beforeData = from ? translate(`${KEY}RawCoverageBeforeData`, formatDate(from, language)) : null;
  if (entries.length === 1 && entries[0].own && lines.length === 1) {
    const intro = entries[0].result.noRawData
      ? translate(`${KEY}RawCoverageNoneNote`)
      : coverageSentence(entries[0].result, language, translate);
    return { intro, lines: [], beforeData };
  }
  let intro = '';
  if (lines.length === 1) {
    intro = translate(`${KEY}RawCoverageIntroOne`);
  } else if (lines.length > 1) {
    intro = translate(`${KEY}RawCoverageIntroMany`);
  }
  return { intro, lines, beforeData };
}

/**
 * The days to cut from the start of every period so all are complete and equally long: the
 * largest gap at a period's start. null when a period is not complete for any other reason, when
 * nothing is missing, or when a period would keep no checked day (today and later days are not
 * checked, so a cut must leave one of the days before them).
 */
export function cutDays(results: RawCoverage[]): number|null {
  if (!results.some((result) => !result.complete)) {
    return null;
  }
  if (results.some((result) => result.leadingGapDays === null)) {
    return null;
  }
  const n = Math.max(...results.map((result) => result.leadingGapDays as number));
  if (n <= 0 || results.some((result) => result.checkedDays <= n)) {
    return null;
  }
  return n;
}

/**
 * The label of the button that cuts n days, and as its title the new periods: without compared
 * periods the new first day ("Show from 5 November"), with them the days left out of each period,
 * so the cost shows before the click (a complete period loses those days too).
 * results: the own period first, then each distinct compared period.
 */
export function cutButton(
  results: RawCoverage[],
  n: number,
  language: string,
  translate: Translate,
): { label: string, title: string } {
  if (results.length <= 1) {
    return {
      label: translate(`${KEY}RawCoverageShowFrom`, formatDate(addDays(results[0].first, n), language)),
      title: '',
    };
  }
  return {
    label: n === 1
      ? translate(`${KEY}RawCoverageCutOne`)
      : translate(`${KEY}RawCoverageCutMany`, String(n)),
    title: results.map((result) => translate(
      `${KEY}RawCoverageRange`,
      formatDate(addDays(result.first, n), language),
      formatDate(result.last, language),
    )).join('; '),
  };
}

/** The period from n days later to its last day, as Matomo's date of a range. */
export function shiftStart(first: string, last: string, n: number): string {
  return `${addDays(first, n)},${last}`;
}

type LoadCoverage = (
  period: string,
  date: string,
  abortController: AbortController,
) => Promise<RawCoverage>;

/**
 * Loads the raw data check for each period once and keeps the answers while the page lives, so
 * a change of dimensions or metrics asks nothing again. A failed check leaves its period out: the
 * page then shows no warning for it.
 */
export function createCoverageLoader(
  load: LoadCoverage,
  onChange: (results: Record<string, RawCoverage>) => void,
): { update(requests: CoverageRequest[]): void, stop(): void } {
  const known: Record<string, RawCoverage> = {};
  const pending: Record<string, AbortController> = {};
  let current: CoverageRequest[] = [];
  const periodKey = (request: CoverageRequest) => `${request.period}|${request.date}`;
  const publish = () => {
    const results: Record<string, RawCoverage> = {};
    current.forEach((request) => {
      const found = known[periodKey(request)];
      if (found) {
        results[request.key] = found;
      }
    });
    onChange(results);
  };
  return {
    update(requests: CoverageRequest[]) {
      current = requests;
      const wanted = requests.map(periodKey);
      Object.keys(pending).forEach((key) => {
        if (!wanted.includes(key)) {
          pending[key].abort();
          delete pending[key];
        }
      });
      requests.forEach((request) => {
        const key = periodKey(request);
        if (known[key] || pending[key]) {
          return;
        }
        const abortController = new AbortController();
        pending[key] = abortController;
        load(request.period, request.date, abortController).then((answer) => {
          if (!abortController.signal.aborted) {
            known[key] = answer;
            publish();
          }
        }).catch(() => undefined).finally(() => {
          if (pending[key] === abortController) {
            delete pending[key];
          }
        });
      });
      publish();
    },
    stop() {
      Object.keys(pending).forEach((key) => {
        pending[key].abort();
        delete pending[key];
      });
    },
  };
}

export function asList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  return value === undefined || value === null || value === '' ? [] : [String(value)];
}

/**
 * Matomo's URL parameters with the own period and every compared period moved n days later, as
 * ranges up to their last day; a compared period without an answer stays as it is.
 */
export function cutHash(
  hash: Record<string, unknown>,
  own: RawCoverage,
  compared: Record<string, RawCoverage>,
  n: number,
): Record<string, unknown> {
  const next: Record<string, unknown> = {
    ...hash, period: 'range', date: shiftStart(own.first, own.last, n),
  };
  const periods = asList(hash.comparePeriods);
  const dates = asList(hash.compareDates);
  if (periods.length) {
    const moved = periods.map((period, i) => {
      const answer = compared[`${period}|${dates[i]}`];
      return answer
        ? { period: 'range', date: shiftStart(answer.first, answer.last, n) }
        : { period, date: dates[i] };
    });
    next.comparePeriods = moved.map((entry) => entry.period);
    next.compareDates = moved.map((entry) => entry.date);
  }
  return next;
}

/**
 * The warning line of each affected period on its table columns, by column index (0 = the own
 * column), for the mark in the column header.
 */
export function columnWarnings(
  requests: CoverageRequest[],
  lineByKey: Record<string, string>,
): Record<number, string> {
  const marks: Record<number, string> = {};
  requests.forEach((request) => {
    const line = lineByKey[request.key];
    if (line) {
      request.columns.forEach((n) => {
        marks[n - 1] = line;
      });
    }
  });
  return marks;
}
