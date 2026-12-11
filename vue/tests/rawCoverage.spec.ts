/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  coverageLines, coverageRequests, cutButton, cutDays, shiftStart,
} from '../src/rawCoverage';
import { ComparisonColumn, RawCoverage } from '../src/types';

const TEXTS: Record<string, string> = {
  FeinwerkDataExploration_RawCoverageIntroOne: 'Raw data is missing for part of the period, so the figures are too low:',
  FeinwerkDataExploration_RawCoverageIntroMany: 'Raw data is missing for part of these periods, so their figures are too low:',
  FeinwerkDataExploration_RawCoverageThisPeriod: 'This period (%s)',
  FeinwerkDataExploration_RawCoverageComparedPeriod: 'Compared period (%s)',
  FeinwerkDataExploration_RawCoverageMissing: '%1$s: %2$s of %3$s days missing (%4$s)',
  FeinwerkDataExploration_RawCoverageNone: '%s: no raw data',
  FeinwerkDataExploration_RawCoverageIncomplete: '%s incomplete',
  FeinwerkDataExploration_RawCoverageRange: '%1$s to %2$s',
  FeinwerkDataExploration_RawCoverageBeforeData: 'Matomo has no data for this website before %s.',
  FeinwerkDataExploration_RawCoverageReportNote: 'Raw data is missing for %1$s of the period\'s %2$s days (%3$s), so the figures are too low.',
  FeinwerkDataExploration_RawCoverageNoneNote: 'There is no raw data for this period, so the table is empty.',
  FeinwerkDataExploration_RawCoverageReportNoteAll: 'Raw data is missing for this period (%s), so the figures are too low.',
  FeinwerkDataExploration_RawCoverageShowFrom: 'Show from %s',
  FeinwerkDataExploration_RawCoverageCutOne: 'Leave out the first day of each period',
  FeinwerkDataExploration_RawCoverageCutMany: 'Leave out the first %s days of each period',
};

/** Matomo's translate(): numbered and plain placeholders */
const translate = (key: string, ...args: string[]): string => {
  let text = TEXTS[key] || key;
  args.forEach((arg, i) => {
    text = text.split(`%${i + 1}$s`).join(arg);
  });
  args.forEach((arg) => {
    text = text.replace('%s', arg);
  });
  return text;
};

function result(over: Partial<RawCoverage>): RawCoverage {
  return {
    first: '2026-11-01',
    last: '2026-11-30',
    checkedDays: 30,
    complete: true,
    missingDays: 0,
    missingRanges: [],
    incompleteDays: [],
    dataFrom: null,
    leadingGapDays: 0,
    noRawData: false,
    ...over,
  };
}

function column(kind: ComparisonColumn['kind'], period: string, date: string): ComparisonColumn {
  return {
    segment: kind === 'segment' || kind === 'both' ? 'browserCode==FF' : '', period, date, title: kind, kind,
  };
}

describe('coverageRequests', () => {
  const own = { period: 'month', date: '2026-11-01' };

  it('asks only the own period without comparisons', () => {
    expect(coverageRequests(own, [])).toEqual([
      {
        key: 'own', period: 'month', date: '2026-11-01', columns: [],
      },
    ]);
  });

  it('adds nothing for a segment comparison: its column shares the own period', () => {
    expect(coverageRequests(own, [
      column('own', 'month', '2026-11-01'),
      column('segment', 'month', '2026-11-01'),
    ])).toEqual([
      {
        key: 'own', period: 'month', date: '2026-11-01', columns: [1, 2],
      },
    ]);
  });

  it('asks each distinct compared period once', () => {
    const requests = coverageRequests(own, [
      column('own', 'month', '2026-11-01'),
      column('period', 'month', '2025-11-01'),
      column('both', 'month', '2025-11-01'),
      column('period', 'range', '2026-10-01,2026-10-31'),
    ]);

    expect(requests.map((r) => [r.period, r.date, r.columns])).toEqual([
      ['month', '2026-11-01', [1]],
      ['month', '2025-11-01', [2, 3]],
      ['range', '2026-10-01,2026-10-31', [4]],
    ]);
    expect(new Set(requests.map((r) => r.key)).size).toBe(3);
  });
});

describe('coverageLines', () => {
  it('says nothing about complete periods', () => {
    expect(coverageLines([
      { title: 'November 2026', own: true, result: result({}) },
    ], 'en', translate)).toEqual({ intro: '', lines: [], beforeData: null });
  });

  it('names the missing days of the own period in one sentence without comparisons', () => {
    const { intro, lines } = coverageLines([{
      title: 'November 2026',
      own: true,
      result: result({
        complete: false, missingDays: 3, missingRanges: [['2026-11-01', '2026-11-03']], leadingGapDays: 3,
      }),
    }], 'en', translate);

    expect(intro).toBe('Raw data is missing for 3 of the period\'s 30 days '
      + '(November 1, 2026 to November 3, 2026), so the figures are too low.');
    expect(lines).toEqual([]);
  });

  it('counts the period\'s every day in the sentence, also today and later ones', () => {
    const { intro } = coverageLines([{
      title: 'December 2026',
      own: true,
      result: result({
        first: '2026-12-01', last: '2026-12-31', checkedDays: 7, complete: false, missingDays: 2, missingRanges: [['2026-12-01', '2026-12-02']], leadingGapDays: 2,
      }),
    }], 'en', translate);

    expect(intro).toContain('2 of the period\'s 31 days');
  });

  it('names the days without counting them when every day of the period lacks raw data', () => {
    const { intro } = coverageLines([{
      title: 'November 13, 2025',
      own: true,
      result: result({
        first: '2025-11-13', last: '2025-11-13', checkedDays: 1, complete: false, incompleteDays: ['2025-11-13'], leadingGapDays: null,
      }),
    }], 'en', translate);

    expect(intro).toBe('Raw data is missing for this period (November 13, 2025 incomplete), so the figures are too low.');
  });

  it('keeps one line per period while comparing, also when only one lacks days', () => {
    const { intro, lines } = coverageLines([
      { title: 'November 2026', own: true, result: result({}) },
      {
        title: 'November 2025',
        own: false,
        result: result({
          first: '2025-11-01', last: '2025-11-30', complete: false, missingDays: 3, missingRanges: [['2025-11-01', '2025-11-03']], leadingGapDays: 3,
        }),
      },
    ], 'en', translate);

    expect(intro).toBe('Raw data is missing for part of the period, so the figures are too low:');
    expect(lines).toEqual([
      'Compared period (November 2025): 3 of 30 days missing (November 1, 2025 to November 3, 2025)',
    ]);
  });

  it('writes a single missing day once, not as a range', () => {
    const { intro } = coverageLines([{
      title: 'November 2026',
      own: true,
      result: result({
        complete: false, missingDays: 2, missingRanges: [['2026-11-05', '2026-11-05'], ['2026-11-09', '2026-11-09']], leadingGapDays: null,
      }),
    }], 'en', translate);

    expect(intro).toContain('2 of the period\'s 30 days (November 5, 2026; November 9, 2026)');
  });

  it('says in one sentence when the own period has no raw data at all', () => {
    const { intro, lines } = coverageLines([{
      title: 'November 2025',
      own: true,
      result: result({
        first: '2025-11-01', last: '2025-11-30', complete: false, noRawData: true, missingDays: 22, missingRanges: [['2025-11-01', '2025-11-30']], leadingGapDays: 30,
      }),
    }], 'en', translate);

    expect(intro).toBe('There is no raw data for this period, so the table is empty.');
    expect(lines).toEqual([]);
  });

  it('says so when a compared period has no raw data at all', () => {
    const { intro, lines } = coverageLines([
      {
        title: 'November 2026',
        own: true,
        result: result({
          complete: false, missingDays: 3, missingRanges: [['2026-11-01', '2026-11-03']], leadingGapDays: 3,
        }),
      },
      {
        title: 'November 2025',
        own: false,
        result: result({
          // quiet days without visits are not missing, so the count stays below the days
          first: '2025-11-01', last: '2025-11-30', complete: false, noRawData: true, missingDays: 22, missingRanges: [['2025-11-01', '2025-11-30']], leadingGapDays: 30,
        }),
      },
    ], 'en', translate);

    expect(intro).toBe('Raw data is missing for part of these periods, so their figures are too low:');
    expect(lines[1]).toBe('Compared period (November 2025): no raw data');
  });

  it('adds the incomplete day after the missing ones, or alone', () => {
    const missingAndCut = coverageLines([{
      title: 'November 2025',
      own: false,
      result: result({
        first: '2025-11-01',
        last: '2025-11-30',
        complete: false,
        missingDays: 12,
        missingRanges: [['2025-11-01', '2025-11-12']],
        incompleteDays: ['2025-11-13'],
        leadingGapDays: 13,
      }),
    }], 'en', translate);
    expect(missingAndCut.lines).toEqual([
      'Compared period (November 2025): 12 of 30 days missing (November 1, 2025 to November 12, 2025); November 13, 2025 incomplete',
    ]);

    const cutOnly = coverageLines([{
      title: 'November 2025',
      own: true,
      result: result({ complete: false, incompleteDays: ['2025-11-13'], leadingGapDays: null }),
    }], 'en', translate);
    expect(cutOnly.intro).toBe('Raw data is missing for 1 of the period\'s 30 days '
      + '(November 13, 2025 incomplete), so the figures are too low.');
    expect(cutOnly.lines).toEqual([]);
  });

  it('names the website\'s first day with data once, also for complete periods', () => {
    const { lines, beforeData } = coverageLines([
      { title: 'March 2026', own: true, result: result({ dataFrom: '2026-03-03', leadingGapDays: 2 }) },
      { title: 'February 2026', own: false, result: result({ dataFrom: '2026-03-03', leadingGapDays: 28 }) },
    ], 'en', translate);

    expect(lines).toEqual([]);
    expect(beforeData).toBe('Matomo has no data for this website before March 3, 2026.');
  });

  it('writes dates in the user\'s language', () => {
    const { intro } = coverageLines([{
      title: 'November 2026',
      own: true,
      result: result({ complete: false, missingDays: 1, missingRanges: [['2026-11-01', '2026-11-01']], leadingGapDays: 1 }),
    }], 'de', translate);

    expect(intro).toContain('1. November 2026');
  });
});

describe('cutDays', () => {
  const gap = (n: number|null, over: Partial<RawCoverage> = {}) => result({
    complete: n === 0, missingDays: n || 0, leadingGapDays: n, ...over,
  });

  it('cuts all periods by the largest gap at their start', () => {
    expect(cutDays([gap(0), gap(12)])).toBe(12);
    expect(cutDays([gap(3), gap(12)])).toBe(12);
  });

  it('offers no cut when a gap sits after a complete day', () => {
    expect(cutDays([gap(null, { complete: false }), gap(3)])).toBeNull();
  });

  it('offers no cut when nothing is missing', () => {
    expect(cutDays([gap(0), gap(0)])).toBeNull();
    // days before the website's first data alone are no warning (they get their own line)
    expect(cutDays([result({ dataFrom: '2026-11-05', leadingGapDays: 4 })])).toBeNull();
  });

  it('offers no cut that would leave a period without days', () => {
    expect(cutDays([gap(30)])).toBeNull();
    expect(cutDays([gap(2), gap(30, { first: '2025-11-01', last: '2025-11-30' })])).toBeNull();
  });

  it('offers no cut that would leave a period only today and later days', () => {
    // December 2026 seen on 8 December against December 2025 with its first 8 days deleted
    const own = result({
      first: '2026-12-01', last: '2026-12-31', checkedDays: 7, leadingGapDays: 0,
    });
    const compared = gap(8, { first: '2025-12-01', last: '2025-12-31', checkedDays: 31 });
    expect(cutDays([own, compared])).toBeNull();
    // a period that starts today has no checked day to keep
    const fresh = result({
      first: '2026-12-08', last: '2026-12-31', checkedDays: 0, leadingGapDays: 0,
    });
    expect(cutDays([fresh, gap(1, { checkedDays: 31 })])).toBeNull();
    // a shorter cut keeps checked days in both periods
    expect(cutDays([own, gap(6, { checkedDays: 31 })])).toBe(6);
  });

  it('offers no cut without results', () => {
    expect(cutDays([])).toBeNull();
  });
});

describe('shiftStart', () => {
  it('moves the first day and keeps the last', () => {
    expect(shiftStart('2025-11-01', '2025-11-30', 12)).toBe('2025-11-13,2025-11-30');
    expect(shiftStart('2026-02-20', '2026-03-10', 9)).toBe('2026-03-01,2026-03-10');
  });
});

describe('cutButton', () => {
  it('names the new first day when only the own period is shown', () => {
    const own = result({ complete: false, missingDays: 4, leadingGapDays: 4 });

    expect(cutButton([own], 4, 'en', translate)).toEqual({ label: 'Show from November 5, 2026', title: '' });
  });

  it('names the days it leaves out of each period while comparing periods, and the new ranges as its title', () => {
    const own = result({ complete: true });
    const compared = result({
      first: '2025-11-01', last: '2025-11-30', complete: false, missingDays: 12, leadingGapDays: 12,
    });

    const button = cutButton([own, compared], 12, 'en', translate);

    expect(button.label).toBe('Leave out the first 12 days of each period');
    expect(button.title).toBe('November 13, 2026 to November 30, 2026; November 13, 2025 to November 30, 2025');
  });

  it('says "the first day" for a cut of one day', () => {
    const own = result({ complete: false, missingDays: 1, leadingGapDays: 1 });
    const compared = result({ first: '2025-11-01', last: '2025-11-30' });

    expect(cutButton([own, compared], 1, 'en', translate).label).toBe('Leave out the first day of each period');
  });
});
