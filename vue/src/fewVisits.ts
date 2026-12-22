/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { hasShare, isRate } from './metricMeta';

/** a rate or a change of fewer visits says little: one visit more moves it by several percent */
export const FEW_VISITS = 30;

type Row = Record<string, unknown>;

function few(value: unknown, visits: unknown): number|null {
  if (value === null || value === undefined || value === ''
    || visits === null || visits === undefined || visits === '') {
    return null;
  }
  return Number(visits) < FEW_VISITS ? Number(visits) : null;
}

/**
 * The visits behind a rate when they are few, else null; suffix names its column ('' the row's own,
 * '__c1' a comparison column, '__p1' a pivot value). A result from the archive carries no count of
 * its own: there the visits the row shows decide.
 */
export function rateFewVisits(row: Row, metric: string, suffix = ''): number|null {
  return isRate(metric)
    ? few(row[metric + suffix], row[`fwde_visits${suffix}`] ?? row[`nb_visits${suffix}`])
    : null;
}

/**
 * The visits behind the change in a comparison column when they are few. A count or sum is measured
 * against what it was: from 5 visits any percentage is chance, while from 5,000 to 5 is as clear as
 * a change can be. A rate or an average moves by chance when either side has few.
 */
export function changeFewVisits(row: Row, metric: string, n: number): number|null {
  const change = `__c${n}__change`;
  return few(row[metric + change], row[`fwde_visits${hasShare(metric) ? `__c${n}` : change}`]);
}

/** Whether a table marks a value: any rate in these columns or any change in a compared one. */
export function hasFewVisits(rows: Row[], metrics: string[], suffixes: string[]): boolean {
  return rows.some((row) => suffixes.some((suffix) => metrics.some((metric) => (
    rateFewVisits(row, metric, suffix) !== null
    || (suffix.startsWith('__c') && changeFewVisits(row, metric, Number(suffix.substring(3))) !== null)
  ))));
}

/** The marked value's attributes: grey, the reason on hover; none for every other value. */
export function fewVisitsMark(
  visits: number|null,
  translate: (key: string, ...params: string[]) => string,
): { class?: string, title?: string } {
  return visits === null ? {} : {
    class: 'fwde-few', title: translate('FeinwerkDataExploration_FewVisits', String(visits)),
  };
}
