/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { isMoney, isRate, isSeconds } from './metricMeta';

export interface Formatters {
  number(v: number): string;
  /** v in percent, e.g. 34 for 34 % */
  percent(v: number): string;
  currency(v: number): string;
  duration(seconds: number): string;
}

/**
 * An hour as a time of day: Matomo's hour labels are bare numbers in some languages ("14" in
 * English with a 24-hour clock), which do not read as a time; those become "14:00". Labels such
 * as "2 PM" or "14 Uhr" stay.
 */
export function formatHour(label: string): string {
  return /^\d{1,2}$/.test(label) ? `${label.padStart(2, '0')}:00` : label;
}

/** one per language and form: a table writes hundreds of days, and making one takes the longest */
const dateFormats: Record<string, Intl.DateTimeFormat> = {};

/** a date (YYYY-MM-DD) in the user's language; as given where the browser cannot write it */
function dateText(value: string, language: string, options: Intl.DateTimeFormatOptions): string {
  try {
    const key = JSON.stringify([language, options]);
    dateFormats[key] = dateFormats[key] || new Intl.DateTimeFormat(language || 'en', options);
    return dateFormats[key].format(new Date(`${value}T00:00:00Z`));
  } catch (e) {
    return value;
  }
}

/**
 * A day (YYYY-MM-DD) in words with its month and year, in the user's language ("Dec 10, 2026",
 * "10. Dez. 2026"), as the server's texts write it (Engine/DayText.php); anything else stays.
 */
export function formatDate(value: string, language: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return dateText(value, language, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

/**
 * A text in the quotation marks of the language (Matomo's language code): German „…“, French
 * « … » with no-break spaces inside, Spanish and Italian «…», every other language "…".
 */
export function quoteText(text: string, language: string): string {
  const lang = (language || '').slice(0, 2).toLowerCase();
  if (lang === 'de') {
    return `„${text}“`;
  }
  if (lang === 'fr') {
    return `«\u00a0${text}\u00a0»`;
  }
  if (lang === 'es' || lang === 'it') {
    return `«${text}»`;
  }
  return `"${text}"`;
}

/**
 * The day (YYYY-MM-DD) in the user's time zone of a time the API gives in UTC
 * ("YYYY-MM-DD HH:MM:SS", e.g. a saved exploration's last change); anything else stays.
 *
 * @param offsetMinutes the time zone as Date.getTimezoneOffset() gives it (default: the browser's)
 */
export function localDay(utc: string, offsetMinutes?: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(utc);
  if (!match) {
    return utc;
  }
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  const instant = Date.UTC(year, month - 1, day, hour, minute, second);
  const offset = offsetMinutes ?? new Date(instant).getTimezoneOffset();
  return new Date(instant - offset * 60000).toISOString().slice(0, 10);
}

/**
 * A day (YYYY-MM-DD) as Matomo's graphs write it, in the user's language: on the axis short
 * ("Tue, Sep 15"), in the tooltip in full ("Tuesday, September 15, 2026"); anything else stays.
 */
export function formatDay(value: string, language: string, full = false): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const options: Intl.DateTimeFormatOptions = full
    ? {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
    }
    : {
      weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC',
    };
  return dateText(value, language, options);
}

/** The same in a table, with the year ("Tue, Sep 15, 2026"): there no axis says which one. */
export function formatTableDay(value: string, language: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return dateText(value, language, {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

/** what a point of an archived result's trend stands for */
export type TrendUnit = 'day'|'week'|'month';

/**
 * The first day of a week or month of a trend with its year ("Jan 5, 2026", "Jan 2026"), in the
 * user's language; for a day as formatDay writes it.
 */
export function formatTrendPoint(value: string, unit: TrendUnit, language: string): string {
  if (unit === 'day' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return formatDay(value, language);
  }
  return dateText(value, language, unit === 'month'
    ? { year: 'numeric', month: 'short', timeZone: 'UTC' }
    : {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
    });
}

/**
 * A trend's week or month in full, for the tooltip: a whole month by its name ("January 2026"),
 * anything else as its first and last day (null where it is one day: formatDay).
 */
export function trendPointSpan(
  first: string,
  last: string,
  unit: TrendUnit,
  language: string,
): string|[string, string]|null {
  if (unit === 'day' || first === last) {
    return null;
  }
  const [year, month] = first.split('-').map(Number);
  const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  if (unit === 'month' && first.endsWith('-01') && last === monthEnd) {
    return dateText(first, language, { year: 'numeric', month: 'long', timeZone: 'UTC' });
  }
  return [formatTrendPoint(first, 'week', language), formatTrendPoint(last, 'week', language)];
}

/** By the metric's unit: rates in percent, money in the website's currency, seconds as time. */
export function formatMetric(metricId: string, value: number, f: Formatters): string {
  if (isRate(metricId)) {
    return f.percent(Math.round(value * 10000) / 100);
  }
  if (isMoney(metricId)) {
    return f.currency(value);
  }
  if (isSeconds(metricId)) {
    return f.duration(value);
  }
  return f.number(value);
}

/** M:SS below one hour, H:MM:SS from one hour. */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`;
}

/** The text of the table footer: "1 row", otherwise "%s rows". */
export function rowCountKey(count: number): string {
  return count === 1 ? 'FeinwerkDataExploration_RowCountOne' : 'FeinwerkDataExploration_RowCount';
}
