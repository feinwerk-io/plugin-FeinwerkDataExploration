/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

function toDate(ymd: string): Date {
  return new Date(`${ymd}T00:00:00Z`);
}

function toYmd(date: Date): string {
  return date.toISOString().substring(0, 10);
}

export function addDays(ymd: string, days: number): string {
  const date = toDate(ymd);
  date.setUTCDate(date.getUTCDate() + days);
  return toYmd(date);
}

function resolveDay(date: string, today: string): string|null {
  if (date === 'today' || date === 'now') {
    return today;
  }
  if (date === 'yesterday') {
    return addDays(today, -1);
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
}

/**
 * The first day (Y-m-d) of a Matomo period, or null when it cannot be told.
 */
export function periodStart(period: string, date: string, today: string): string|null {
  if (period === 'range') {
    const last = /^(last|previous)(\d+)$/.exec(date);
    if (last) {
      const count = Number(last[2]);
      return addDays(today, last[1] === 'last' ? 1 - count : -count);
    }
    return resolveDay(date.split(',')[0], today);
  }
  const day = resolveDay(date, today);
  if (day === null) {
    return null;
  }
  if (period === 'day') {
    return day;
  }
  if (period === 'week') {
    const weekday = (toDate(day).getUTCDay() + 6) % 7; // Monday = 0
    return addDays(day, -weekday);
  }
  if (period === 'month') {
    return `${day.substring(0, 8)}01`;
  }
  if (period === 'year') {
    return `${day.substring(0, 4)}-01-01`;
  }
  return null;
}

function lastDayOfMonth(day: string): string {
  const date = toDate(`${day.substring(0, 8)}01`);
  date.setUTCMonth(date.getUTCMonth() + 1);
  date.setUTCDate(0);
  return toYmd(date);
}

function periodEnd(period: string, date: string, start: string, today: string): string|null {
  if (period === 'range') {
    const last = /^(last|previous)(\d+)$/.exec(date);
    if (last) {
      return last[1] === 'last' ? today : addDays(today, -1);
    }
    return resolveDay(date.split(',')[1] || '', today);
  }
  if (period === 'day') {
    return start;
  }
  if (period === 'week') {
    return addDays(start, 6);
  }
  if (period === 'year') {
    return `${start.substring(0, 4)}-12-31`;
  }
  return period === 'month' ? lastDayOfMonth(start) : null;
}

/** The last day (Y-m-d) of a Matomo period, also after today; null when it cannot be told. */
export function periodLastDay(period: string, date: string, today: string): string|null {
  const start = periodStart(period, date, today);
  return start === null ? null : periodEnd(period, date, start, today);
}

/** the most days a chart lists one by one: ten years */
const MOST_DAYS = 3660;

/**
 * Every day (Y-m-d) of a Matomo period up to today, or null when it cannot be told (or is longer
 * than ten years).
 */
export function periodDays(period: string, date: string, today: string): string[]|null {
  const start = periodStart(period, date, today);
  const end = start === null ? null : periodEnd(period, date, start, today);
  if (start === null || end === null) {
    return null;
  }
  const last = end < today ? end : today;
  const days: string[] = [];
  for (let day = start; day <= last; day = addDays(day, 1)) {
    if (days.length >= MOST_DAYS) {
      return null;
    }
    days.push(day);
  }
  return days;
}

/** a chart of more days begins with the website's first data, as the trend does on the server */
const MOST_WHOLE_DAYS = 31;

/** The days a chart lists: those of a new website before its first data would be a line at 0. */
export function daysWithData(days: string[]|null, dataFrom: string|null): string[]|null {
  if (!days || !dataFrom || days.length <= MOST_WHOLE_DAYS) {
    return days;
  }
  const rest = days.filter((day) => day >= dataFrom);
  return rest.length ? rest : days;
}

/**
 * A date range from the given day to the end of the period (for "show from the first complete
 * day"), or null when the period cannot be read or ends before that day.
 */
export function rangeFromDay(
  period: string,
  date: string,
  day: string,
  today: string,
): string|null {
  const start = periodStart(period, date, today);
  const end = start === null ? null : periodEnd(period, date, start, today);
  if (start === null || end === null) {
    return null;
  }
  const last = end < today ? end : today;
  return last < day ? null : `${day},${last}`;
}

/** Whether the period starts before the earliest complete day of raw data. */
export function startsBefore(
  period: string,
  date: string,
  earliest: string|null,
  today: string,
): boolean {
  const start = periodStart(period, date, today);
  return earliest !== null && start !== null && start < earliest;
}

/** Whether a range ("from,to") begins with the period or before it, so it leaves out no day. */
export function coversStart(
  range: string|undefined,
  period: string,
  date: string,
  today: string,
): boolean {
  const start = periodStart(period, date, today);
  return !!range && start !== null && range.split(',')[0] <= start;
}
