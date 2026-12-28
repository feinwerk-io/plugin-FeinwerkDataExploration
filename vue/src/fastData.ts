/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import type { TrendUnit } from './format';
import { periodLastDay } from './period';

/**
 * Where a question may be answered: by the website's fast data first ('') or by Matomo's own tables
 * alone ('live'), and the place its answer is shown at: a new question of the same place ends the
 * one before it on the server.
 */
export interface Question {
  source: ''|'live';
  place: string;
}

/** one browser page: Matomo creates the page's component anew for every period or segment */
const browserPage = Math.random().toString(36).slice(2, 12).padEnd(10, '0');

/** The place of one kind of question (table, trend, total ...) on this browser page. */
export function placeOf(kind: string): string {
  return `${browserPage}-${kind}`;
}

/** What a request says about its source: nothing on a Matomo that has no fast data (null). */
export function questionParams(question: Question|null): Record<string, string> {
  if (!question) {
    return {};
  }
  return {
    place: question.place,
    ...(question.source ? { dataSource: question.source } : {}),
  };
}

/** Until when the fast data went that answered these rows (UTC); '' for any other source. */
export function asOfRows(rows: Record<string, unknown>[]|null): string {
  return rows && rows.length ? String(rows[0].fwde_as_of || '') : '';
}

/** The points of a trend's rows: the first one names them when they are weeks or months. */
export function trendUnitOf(rows: Record<string, unknown>[]): TrendUnit {
  const unit = rows.length ? rows[0].fwde_unit : '';
  return unit === 'week' || unit === 'month' ? unit : 'day';
}

/** What follows a table asks the table's source, so that a view never mixes two. */
export function followingSource(tableAsOf: string): ''|'live' {
  return tableAsOf ? '' : 'live';
}

/** The website's day now (YYYY-MM-DD). */
export function websiteDay(offsetSeconds: number, now = Date.now()): string {
  return new Date(now + offsetSeconds * 1000).toISOString().slice(0, 10);
}

interface ClockOptions {
  /** the website's time zone against UTC */
  offsetSeconds: number;
  language: string;
  /** Matomo's hours as the user's clock writes them ("1 PM" or "13") */
  hourLabels: string[];
}

function clockText(
  asOf: string,
  { offsetSeconds, language, hourLabels }: ClockOptions,
  options: Intl.DateTimeFormatOptions,
): string {
  const hour12 = /[ap]\.?\s?m/i.test(hourLabels[0] || '');
  const time = new Date(Date.parse(asOf) + offsetSeconds * 1000);
  const clock: Intl.DateTimeFormatOptions = {
    ...options,
    hour: hour12 ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: hour12 ? 'h12' : 'h23',
    timeZone: 'UTC',
  };
  try {
    return new Intl.DateTimeFormat(language || 'en', clock).format(time);
  } catch (e) {
    return new Intl.DateTimeFormat('en', clock).format(time);
  }
}

/**
 * The chip of a result from the website's fast data, null for any other: until when, in the
 * website's time, where the period goes on after that; its title says it always.
 *
 * @param today the website's day
 */
export function fastChip(
  asOf: string,
  shown: { period: string, date: string, today: string },
  clock: ClockOptions,
  translate: (key: string, ...values: string[]) => string,
): { text: string, title: string }|null {
  if (!asOf || !Number.isFinite(Date.parse(asOf))) {
    return null;
  }
  const day = websiteDay(clock.offsetSeconds, Date.parse(asOf));
  const last = periodLastDay(shown.period, shown.date, shown.today);
  const goesOn = last === null || last >= day;
  const isToday = day === shown.today;
  return {
    text: goesOn
      ? translate(
        'FeinwerkDataExploration_FastDataChipAsOf',
        clockText(asOf, clock, isToday ? {} : { month: 'short', day: 'numeric' }),
      )
      : translate('FeinwerkDataExploration_FastDataChip'),
    title: translate(
      'FeinwerkDataExploration_FastDataChipTitle',
      clockText(asOf, clock, { year: 'numeric', month: 'short', day: 'numeric' }),
    ),
  };
}

/**
 * Whether the link that opened the page asks for the archived result of this saved exploration
 * (fwdeArchived: its id and the period), while the page still shows that period.
 */
export function opensArchive(params: Record<string, unknown>, idSaved: number): boolean {
  return idSaved > 0 && String(params.fwdeArchived || '')
    === `${idSaved},${String(params.period || '')},${String(params.date || '')}`;
}
