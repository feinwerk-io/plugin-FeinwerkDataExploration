/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { MatomoUrl, NumberFormatter, translate } from 'CoreHome';
import { columnErrorTexts, columnMessage } from './comparison';
import { unknownError } from './failedRequest';
import {
  canRetry, isLargePeriod, isPeriodRefusal, isSlow, noSmallerPeriodKey,
} from './hints';
import { rangeFromDay, startsBefore } from './period';
import { PeriodVisits } from './api';
import { LeftOut } from './setupLimits';
import { PeriodPart } from './shorterPeriod';
import { ComparisonColumn } from './types';

/** Globals Matomo sets for the page. */
interface WindowWithPiwik {
  piwik?: { hasSuperUserAccess?: boolean|number };
}

/** The hints both exploration pages (free-form table, funnel) show around their result. */

/** Before exploring a period with many visits; '' when it is small enough. */
export function largePeriodHint(info: PeriodVisits|null): string {
  if (!info || info.visits === null || !isLargePeriod(info.visits, info.maxVisits)) {
    return '';
  }
  const visits = NumberFormatter.formatNumber(info.visits, 0, 0);
  return info.timeoutSeconds > 0
    ? translate('FeinwerkDataExploration_LargePeriodHint', visits, String(info.timeoutSeconds))
    : translate('FeinwerkDataExploration_LargePeriodHintNoLimit', visits);
}

/** After a slow result; '' otherwise. */
export function slowHint(
  elapsedMs: number|null,
  info: PeriodVisits|null,
  loading: boolean,
  error: string,
): string {
  const timeout = info ? info.timeoutSeconds : 0;
  if (loading || error || elapsedMs === null || !isSlow(elapsedMs, timeout)) {
    return '';
  }
  const seconds = NumberFormatter.formatNumber(elapsedMs / 1000, 0, 0);
  return timeout > 0
    ? translate('FeinwerkDataExploration_SlowQueryHint', seconds, String(timeout))
    : translate('FeinwerkDataExploration_SlowQueryHintNoLimit', seconds);
}

export function suggestedPeriodLabel(days: number): string {
  return days === 1
    ? translate('FeinwerkDataExploration_LoadLastDay')
    : translate('FeinwerkDataExploration_LoadLastDays', String(days));
}

/** The button that loads only the end of the period. */
export function shorterPartLabel(part: PeriodPart): string {
  if (part.unit === 'months') {
    return translate('FeinwerkDataExploration_ShorterMonths', String(part.count));
  }
  return part.count === 1
    ? translate('FeinwerkDataExploration_ShorterDay')
    : translate('FeinwerkDataExploration_ShorterDays', String(part.count));
}

/**
 * The fast data stopped at its time limit or had too little memory, for the table or for a column
 * (whose error names it first): a shorter period helps.
 */
export function fastDataTooSlow(error: string): boolean {
  const [timeout] = translate('FeinwerkDataExploration_ErrorFastTimeout', '\u0000').split('\u0000');
  return error.includes(timeout)
    || error.includes(translate('FeinwerkDataExploration_ErrorFastMemory'));
}

/** The server was busy or stopped the request at its time or memory limit. */
export function stoppedByServer(error: string): boolean {
  const start = (key: string) => {
    const message = translate(key, '\u0000');
    return message.includes('\u0000') ? message.slice(0, message.indexOf('\u0000')) : '';
  };
  return canRetry(
    error,
    translate('FeinwerkDataExploration_ErrorBusy'),
    // both role variants of the time limit message start with the same sentence
    start('FeinwerkDataExploration_ErrorTimeout'),
    start('FeinwerkDataExploration_ErrorFastTimeout'),
    translate('FeinwerkDataExploration_ErrorFastMemory'),
  );
}

/** A busy or timed-out request may be tried again, and one that failed on its way. */
export function retryAllowed(error: string): boolean {
  return stoppedByServer(error) || error === unknownError();
}

/** Matomo's words around the name of a compared column and its error. */
function columnTemplate(): string {
  return translate('FeinwerkDataExploration_ErrorComparisonColumn', '\u0000', '\u0000');
}

/** What a compared column failed with, without its name: the box names it. */
export function columnFailure(error: string, column: ComparisonColumn): string {
  const template = columnTemplate();
  return columnErrorTexts(error, template).find(retryAllowed)
    || columnMessage(error, template, column);
}

/** more names of one kind are counted instead: the link stays one a reader takes in at a glance */
const NAMED = 3;

/** what goes, each as it stands after "without" */
function leftOutNames(left: LeftOut, nameOf: (id: string) => string): string[] {
  const names = left.dimensions.map(nameOf);
  if (left.metrics.length > NAMED) {
    names.push(translate('FeinwerkDataExploration_LeftOutLastMetrics', String(left.metrics.length)));
  } else {
    names.push(...left.metrics.map(nameOf));
  }
  // "the last condition" would point at another one where those on a dimension go too
  if (left.conditionsOn.length > NAMED || (left.last && left.conditionsOn.length)) {
    names.push(translate('FeinwerkDataExploration_LeftOutConditions', String(left.conditions)));
    return names;
  }
  left.conditionsOn.forEach(([id, count]) => names.push(count > 1
    ? translate('FeinwerkDataExploration_LeftOutConditionsOn', nameOf(id))
    : translate('FeinwerkDataExploration_LeftOutConditionOn', nameOf(id))));
  if (left.last) {
    names.push(left.last > 1
      ? translate('FeinwerkDataExploration_LeftOutLastConditions', String(left.last))
      : translate('FeinwerkDataExploration_LeftOutLastCondition'));
  }
  return names;
}

/** The link to the table without what only fast data answers: it names everything that goes. */
export function withoutLabel(left: LeftOut, nameOf: (id: string) => string): string {
  const names = leftOutNames(left, nameOf);
  const last = names[names.length - 1];
  return names.length > 1
    ? translate(
      'FeinwerkDataExploration_ShowWithoutDimensions',
      names.slice(0, -1).join(', '),
      last,
    )
    : translate('FeinwerkDataExploration_ShowWithoutDimension', last);
}

/** The exploration was refused for its period: too long, or too many visits. */
export function periodRefused(error: string): boolean {
  const marker = '\u0000';
  const keys = [
    'ErrorPeriodTooLong', 'ErrorPeriodTooLongSuperUser', 'ErrorTooManyVisits', 'ErrorTooManyVisitsSuperUser',
    'ErrorLongPeriodTooManyVisits', 'ErrorLongPeriodTooManyVisitsSuperUser',
  ];
  return isPeriodRefusal(
    error,
    keys.map((key) => translate(`FeinwerkDataExploration_${key}`, marker, marker)),
  );
}

/** The setup asks more than Matomo's tables answer, and the fast data did not answer it. */
export function fastDataMissed(error: string): boolean {
  return error.includes(translate('FeinwerkDataExploration_ErrorNeedsFastData', '').trim());
}

/**
 * The archived result of a saved exploration answers in place of a live run that was refused for
 * its period, stopped at the time limit or found the server busy (as its report does).
 */
export function archiveAnswers(error: string): boolean {
  return periodRefused(error) || stoppedByServer(error);
}

export function noSmallerPeriodKeyForUser(): string {
  const { piwik } = window as unknown as WindowWithPiwik;
  return noSmallerPeriodKey(!!(piwik && piwik.hasSuperUserAccess));
}

function today(): string {
  return new Date().toISOString().substring(0, 10);
}

/** The part of the period that still has raw data, null when all of it has. */
export function rawDataRange(rawDataFrom: string|null): string|null {
  if (!rawDataFrom) {
    return null;
  }
  const parsed = MatomoUrl.parsed.value;
  return rangeFromDay(String(parsed.period), String(parsed.date), rawDataFrom, today());
}

/** The period starts before the first day with complete raw data. */
export function showsRawDataWarning(rawDataFrom: string|null): boolean {
  const parsed = MatomoUrl.parsed.value;
  return startsBefore(String(parsed.period), String(parsed.date), rawDataFrom, today());
}
