/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { addDays, periodLastDay, periodStart } from './period';
import { asList } from './rawCoverage';

/** The last months or days of a period: what to load when the whole period took too long. */
export interface PeriodPart {
  unit: 'months'|'days';
  count: number;
}

const PARTS: PeriodPart[] = [
  ...[60, 36, 24, 12, 6, 3].map((count) => ({ unit: 'months' as const, count })),
  ...[31, 7, 1].map((count) => ({ unit: 'days' as const, count })),
];
/** half a year of 365 days has up to 184 days */
const ABOUT_HALF = 0.51;

function dayNumber(ymd: string): number {
  return Date.parse(`${ymd}T00:00:00Z`) / 86400000;
}

/** The same day some months later or earlier (the last one of a month that does not have it). */
function monthsOn(ymd: string, months: number): string {
  const [year, month, day] = ymd.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, daysInMonth)))
    .toISOString().slice(0, 10);
}

function monthNumber(ymd: string): number {
  return Number(ymd.slice(0, 4)) * 12 + Number(ymd.slice(5, 7));
}

/** The first day of the part that ends on the given day. */
function firstDayOf(part: PeriodPart, last: string): string {
  if (part.unit === 'days') {
    return addDays(last, 1 - part.count);
  }
  return monthsOn(addDays(last, 1), -part.count);
}

/** A period's last day with data: its own last one, or today. */
function lastDayUpTo(period: string, date: string, today: string): string|null {
  const last = periodLastDay(period, date, today);
  return last !== null && last > today ? today : last;
}

/**
 * The largest part that is about half of the period at most, null when the period has no shorter
 * one or cannot be read.
 *
 * @param firstData the website's first day with data ('' = not known): days before it cost nothing
 */
export function shorterPart(
  period: string,
  date: string,
  today: string,
  firstData = '',
): PeriodPart|null {
  const start = periodStart(period, date, today);
  const last = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || last === null) {
    return null;
  }
  const first = start < firstData ? firstData : start;
  const days = dayNumber(last) - dayNumber(first) + 1;
  return PARTS.find((part) => (
    dayNumber(last) - dayNumber(firstDayOf(part, last)) + 1 <= days * ABOUT_HALF
  )) || null;
}

/** The own period's start and the first and last day of its part. */
interface Cut {
  start: string;
  first: string;
  last: string;
}

function ownCut(period: string, date: string, part: PeriodPart, today: string): Cut|null {
  const start = periodStart(period, date, today);
  const last = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || last === null || firstDayOf(part, last) <= start) {
    return null;
  }
  return { start, first: firstDayOf(part, last), last };
}

/**
 * The part of a compared period at the same place: the same days of its months where both periods
 * begin on the same day of a month, else as far from its start as the own part is from the own one.
 */
function besideCut(period: string, date: string, cut: Cut, today: string) {
  const start = periodStart(period, date, today);
  const end = start === null ? null : lastDayUpTo(period, date, today);
  if (start === null || end === null) {
    return { period, date };
  }
  const beside = (day: string) => (start.slice(8) === cut.start.slice(8)
    ? monthsOn(day, monthNumber(start) - monthNumber(cut.start))
    : addDays(start, dayNumber(day) - dayNumber(cut.start)));
  const first = beside(cut.first);
  const last = beside(cut.last);
  // a period that is over before that place, or has not come that far yet, stays whole
  return first > end
    ? { period, date }
    : { period: 'range', date: `${first},${last > end ? end : last}` };
}

/**
 * Matomo's URL parameters with the last part of the own period, and the part at the same place of
 * every compared one: the last months of a running year stand beside the same months of the year
 * before.
 */
export function shorterHash(
  hash: Record<string, unknown>,
  part: PeriodPart,
  today: string,
): Record<string, unknown> {
  const cut = ownCut(String(hash.period || ''), String(hash.date || ''), part, today);
  if (!cut) {
    return { ...hash };
  }
  const next: Record<string, unknown> = {
    ...hash, period: 'range', date: `${cut.first},${cut.last}`,
  };
  const dates = asList(hash.compareDates);
  const compared = asList(hash.comparePeriods)
    .map((period, i) => besideCut(period, dates[i] || '', cut, today));
  if (compared.length) {
    next.comparePeriods = compared.map((entry) => entry.period);
    next.compareDates = compared.map((entry) => entry.date);
  }
  return next;
}
