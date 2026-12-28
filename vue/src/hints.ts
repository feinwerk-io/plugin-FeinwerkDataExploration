/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** A changed exploration runs after this pause, so a few quick clicks start one request. */
export const RUN_DELAY_MS = 400;

/**
 * Whether to warn before exploring: the period has more than a quarter of the visits an
 * exploration may read. Above the threshold the exploration refuses with its own message.
 */
export function isLargePeriod(visits: number, maxVisits: number): boolean {
  return maxVisits > 0 && visits > maxVisits / 4 && visits <= maxVisits;
}

/**
 * Whether to offer the most recent days that fit: the period has more visits than an exploration
 * reads, or it could not be counted (e.g. longer than an exploration covers).
 */
export function needsSmallerPeriod(
  info: { visits: number|null, maxVisits: number }|null,
  countFailed: boolean,
): boolean {
  // not counted: the website's fast data has the period, whatever its size
  return info ? info.visits !== null && info.visits > info.maxVisits : countFailed;
}

/**
 * Whether "try again" can help: only when the instance was busy or the time limit stopped the
 * query; any other error would come back the same way.
 *
 * @param busy the translated busy message
 * @param timeoutStarts the translated time limit messages up to their number of seconds
 */
export function canRetry(message: string, busy: string, ...timeoutStarts: string[]): boolean {
  return message !== '' && (message === busy
    || timeoutStarts.some((start) => start !== '' && message.startsWith(start)));
}

/**
 * Whether a message is one of the refusals for the period's length or size, by its translated
 * templates (\u0000 where a number goes), also with a sentence after it (why the website's fast
 * data did not answer): such a period is not explored at all.
 */
export function isPeriodRefusal(message: string, templates: string[]): boolean {
  return message !== '' && templates.some((template) => {
    const pattern = template.split('\u0000')
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('[0-9.,\\s\u00a0\u202f\']+');
    return new RegExp(`^${pattern}(?: \\S.*)?$`).test(message);
  });
}

/**
 * The text when even the most recent day is above the visit threshold. A segment does not help (the
 * threshold counts all visits of the period); only the threshold setting does.
 */
export function noSmallerPeriodKey(isSuperUser: boolean): string {
  return isSuperUser
    ? 'FeinwerkDataExploration_SmallerPeriodNoneSuperUser'
    : 'FeinwerkDataExploration_SmallerPeriodNone';
}

/**
 * Whether a finished request was slow enough to say how to make it faster: at least 40 % of the
 * time limit and at least 3 seconds; 10 seconds when there is no limit.
 */
export function isSlow(elapsedMs: number, timeoutSeconds: number): boolean {
  if (timeoutSeconds <= 0) {
    return elapsedMs >= 10000;
  }
  return elapsedMs >= 3000 && elapsedMs >= timeoutSeconds * 400;
}

/**
 * The days "Open in exploration" opened of a report's longer period (fwdeShortened: the range it
 * opened), while the page still shows that range; 0 otherwise, so the note goes once another
 * period is chosen.
 */
export function shortenedDays(params: Record<string, unknown>): number {
  const range = String(params.fwdeShortened || '');
  if (params.period !== 'range' || String(params.date || '') !== range) {
    return 0;
  }
  const [first, last] = range.split(',').map((day) => Date.parse(`${day}T00:00:00Z`));
  if (!Number.isFinite(first) || !Number.isFinite(last) || last < first) {
    return 0;
  }
  return Math.round((last - first) / 86400000) + 1;
}

/** How the page shows a refusal and the offer of a shorter period (refusalBox). */
export interface RefusalBox {
  /** the error's box: calm for a period the page cannot explore, red for anything else */
  severity: 'info'|'danger';
  /** inside the error's box: the shorter period ('offer'), the sentence that none fits ('none') */
  shorter: ''|'offer'|'none';
  /** inside the error's box: how an archived exploration covers longer periods (its menu place) */
  place: boolean;
  /** the offer in a box of its own (before a run, or next to another error) */
  separate: boolean;
}

/**
 * A period too long or too large for the page is no failure: the refusal stands in one calm box
 * together with the way out (the most recent days that fit). Other errors stay red.
 *
 * @param refused the error is a refusal for the period
 * @param suggested the shorter period asked for ({} when none fits, null until it is known)
 * @param archivedHint the archived report's hint of the saved exploration ('place': no menu place)
 * @param needsFast the error says that only fast data answers this setup: no failure either, and
 *        no shorter period helps
 */
export function refusalBox(
  refused: boolean,
  suggested: { date?: string }|null,
  archivedHint: string,
  needsFast = false,
): RefusalBox {
  if (needsFast) {
    return {
      severity: 'info', shorter: '', place: false, separate: false,
    };
  }
  if (!refused) {
    return {
      severity: 'danger', shorter: '', place: false, separate: suggested !== null,
    };
  }
  let shorter: RefusalBox['shorter'] = '';
  if (suggested) {
    shorter = suggested.date ? 'offer' : 'none';
  }
  return {
    severity: 'info', shorter, place: archivedHint === 'place', separate: false,
  };
}
