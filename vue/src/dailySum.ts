/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { LIVE_LIMITS } from './setupLimits';

const UNIQUE = 'nb_uniq_visitors';
const DAILY_SUM = 'sum_daily_nb_uniq_visitors';

/** The daily sum offered next to unique visitors: both names, for the save panel's line. */
export interface DailySumOffer {
  name: string;
  replaces: string;
}

/** A metric as the catalogue names it, with its name under an action dimension where it has one. */
interface NamedMetric {
  id: string;
  name: string;
  nameInActionScope?: string|null;
}

/**
 * Unique visitors cannot be added up across days, so a saved report leaves them out of long
 * periods; "Unique visitors (daily sum)" adds up. Offered while unique visitors are chosen without
 * the daily sum, the catalogue has it, one more metric fits and the page would not refuse it
 * (`reasons`, as the metric picker has them); null otherwise. Named as the table names them
 * (`actionScope`: an action dimension or metric is chosen).
 */
export function dailySumOffer(
  metricIds: string[],
  catalog: NamedMetric[],
  options: {
    actionScope?: boolean, reasons?: Record<string, string|null>, maxMetrics?: number,
  } = {},
): DailySumOffer|null {
  if (!metricIds.includes(UNIQUE) || metricIds.includes(DAILY_SUM)
    || metricIds.length >= (options.maxMetrics || LIVE_LIMITS.metrics)
    || (options.reasons && options.reasons[DAILY_SUM])) {
    return null;
  }
  const shown = (metric: NamedMetric) => (
    options.actionScope && metric.nameInActionScope ? metric.nameInActionScope : metric.name
  );
  const unique = catalog.find((m) => m.id === UNIQUE);
  const daily = catalog.find((m) => m.id === DAILY_SUM);
  return unique && daily ? { name: shown(daily), replaces: shown(unique) } : null;
}

/** The metrics with the daily sum right after unique visitors (unchanged when it is there). */
export function withDailySum(metricIds: string[]): string[] {
  if (metricIds.includes(DAILY_SUM)) {
    return metricIds;
  }
  const at = metricIds.indexOf(UNIQUE);
  return at < 0
    ? [...metricIds, DAILY_SUM]
    : [...metricIds.slice(0, at + 1), DAILY_SUM, ...metricIds.slice(at + 1)];
}
