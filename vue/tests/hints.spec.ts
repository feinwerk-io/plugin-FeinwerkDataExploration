/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  canRetry, isLargePeriod, isPeriodRefusal, isSlow, needsSmallerPeriod, noSmallerPeriodKey,
  refusalBox, RUN_DELAY_MS, shortenedDays,
} from '../src/hints';

// a period too long or too large for the page is no failure: one calm box with the way out
describe('refusalBox', () => {
  it('keeps a refusal for the period calm, with the shorter period in the same box', () => {
    expect(refusalBox(true, { date: '2026-10-08,2026-10-14' }, ''))
      .toEqual({ severity: 'info', shorter: 'offer', place: false, separate: false });
    expect(refusalBox(true, {}, '')).toEqual({ severity: 'info', shorter: 'none', place: false, separate: false });
    expect(refusalBox(true, null, '')).toEqual({ severity: 'info', shorter: '', place: false, separate: false });
    expect(refusalBox(true, { date: 'x' }, 'place').place).toBe(true);
  });

  it('leaves other errors red and the offer before a run in a box of its own', () => {
    expect(refusalBox(false, { date: '2026-10-08,2026-10-14' }, 'place'))
      .toEqual({ severity: 'danger', shorter: '', place: false, separate: true });
    expect(refusalBox(false, null, '').separate).toBe(false);
  });
});

// "Open in exploration" shortened a report's long period: the page names the days while it shows that range
describe('shortenedDays', () => {
  it('counts the days of the range the link opened', () => {
    expect(shortenedDays({ period: 'range', date: '2025-12-01,2025-12-31', fwdeShortened: '2025-12-01,2025-12-31' }))
      .toBe(31);
    expect(shortenedDays({ period: 'range', date: '2026-02-01,2026-03-02', fwdeShortened: '2026-02-01,2026-03-02' }))
      .toBe(30);
  });

  it('is 0 once another period is chosen, or without the key', () => {
    expect(shortenedDays({ period: 'range', date: '2025-11-01,2025-11-30', fwdeShortened: '2025-12-01,2025-12-31' }))
      .toBe(0);
    expect(shortenedDays({ period: 'month', date: '2025-12-01,2025-12-31', fwdeShortened: '2025-12-01,2025-12-31' }))
      .toBe(0);
    expect(shortenedDays({ period: 'range', date: '2025-12-01,2025-12-31' })).toBe(0);
    expect(shortenedDays({ period: 'range', date: 'x,y', fwdeShortened: 'x,y' })).toBe(0);
  });
});

describe('isLargePeriod', () => {
  it('warns above a quarter of the visit threshold, not above the threshold', () => {
    expect(isLargePeriod(500000, 2000000)).toBe(false);
    expect(isLargePeriod(500001, 2000000)).toBe(true);
    expect(isLargePeriod(2000000, 2000000)).toBe(true);
    // above the threshold the exploration itself refuses with its own message
    expect(isLargePeriod(2000001, 2000000)).toBe(false);
    expect(isLargePeriod(0, 0)).toBe(false);
  });
});

describe('isSlow', () => {
  it('flags a request that took at least 40 % of the time limit and at least 3 seconds', () => {
    expect(isSlow(11999, 30)).toBe(false);
    expect(isSlow(12000, 30)).toBe(true);
    expect(isSlow(2999, 5)).toBe(false);
    expect(isSlow(3000, 5)).toBe(true);
  });

  it('uses 10 seconds without a time limit', () => {
    expect(isSlow(9999, 0)).toBe(false);
    expect(isSlow(10000, 0)).toBe(true);
  });

  it('waits a moment before a request', () => {
    expect(RUN_DELAY_MS).toBe(400);
  });
});

describe('needsSmallerPeriod', () => {
  it('asks for a smaller period above the threshold or when the period could not be counted', () => {
    expect(needsSmallerPeriod({ visits: 2000001, maxVisits: 2000000 }, false)).toBe(true);
    expect(needsSmallerPeriod({ visits: 10, maxVisits: 2000000 }, false)).toBe(false);
    // a period longer than an exploration covers cannot be counted
    expect(needsSmallerPeriod(null, true)).toBe(true);
    expect(needsSmallerPeriod(null, false)).toBe(false);
  });
});

describe('noSmallerPeriodKey', () => {
  it('points super users to the setting and everyone else to the administrator', () => {
    // a segment does not help: the visit threshold counts all visits of the period
    expect(noSmallerPeriodKey(true)).toBe('FeinwerkDataExploration_SmallerPeriodNoneSuperUser');
    expect(noSmallerPeriodKey(false)).toBe('FeinwerkDataExploration_SmallerPeriodNone');
  });
});

describe('canRetry', () => {
  const busy = 'Other explorations are running right now. Please try again in a moment.';
  const timeoutStart = 'The exploration took longer than ';
  it('offers "try again" for a busy instance and the time limit only', () => {
    expect(canRetry(busy, busy, timeoutStart)).toBe(true);
    expect(canRetry(`${timeoutStart}30 seconds and was stopped.`, busy, timeoutStart)).toBe(true);
    // the same request would fail the same way
    expect(canRetry('An exploration covers at most 31 days.', busy, timeoutStart)).toBe(false);
    expect(canRetry('', busy, timeoutStart)).toBe(false);
  });
});

describe('isPeriodRefusal', () => {
  // the translated refusals with \u0000 where the numbers go
  const templates = [
    'An exploration covers at most \u0000 days. Please choose a shorter period.',
    'Periods over \u0000 days are explored when they have at most \u0000 visits, and this one has more.',
  ];
  it('recognises a refusal for the period by its translated text', () => {
    expect(isPeriodRefusal('An exploration covers at most 366 days. Please choose a shorter period.', templates))
      .toBe(true);
    expect(isPeriodRefusal(
      'Periods over 31 days are explored when they have at most 200,000 visits, and this one has more.',
      templates,
    )).toBe(true);
  });
  it('recognises nothing else', () => {
    expect(isPeriodRefusal('Other explorations are running right now.', templates)).toBe(false);
    expect(isPeriodRefusal('', templates)).toBe(false);
    // a number goes where the placeholder was, not text around a refusal
    expect(isPeriodRefusal('Note: An exploration covers at most 366 days. Please choose a shorter period.', templates))
      .toBe(false);
    // characters of a regular expression in a translation stay literal
    expect(isPeriodRefusal('At most 3 days (x)', ['At most \u0000 days (x)'])).toBe(true);
    expect(isPeriodRefusal('At most 3 days x', ['At most \u0000 days (x)'])).toBe(false);
  });
});
