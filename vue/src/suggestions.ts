/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { AjaxHelper } from 'CoreHome';

/**
 * Suggestions for a filter's value where they help, from Matomo's reports: the server asks the
 * dimension's archived Matomo
 * report (FeinwerkDataExploration.getFilterSuggestions), never the raw data. Here: after a typing
 * pause, from two characters on (the fixed lists from the first, also for an empty field), one
 * request at a time (an outdated one is cancelled), each answer cached for the page. A failing
 * request suggests nothing; the field works as before. In its own module: it needs CoreHome's
 * AjaxHelper only (Matomo 5's spec runner knows no more of CoreHome).
 */

/** the dimensions whose every value the plugin knows (LabelFilterResolver::STATIC_DOMAINS) */
export const FIXED_DIMENSIONS = ['weekday', 'hour', 'visitorType', 'visitConverted', 'channelType'];
/** characters typed before a dimension with a Matomo report is asked */
export const MIN_CHARS = 2;
/** the typing pause in milliseconds */
export const DELAY = 250;

/** the conditions that compare a text: "matches" takes a pattern, "is (not) empty" no value */
const SUGGESTING = [
  'contains', 'notContains', 'equals', 'notEquals', 'startsWith', 'notStartsWith', 'endsWith',
  'notEndsWith',
];

export function suggestsFor(operator: string): boolean {
  return SUGGESTING.includes(operator);
}

export type SuggestionLoader = (
  dimension: string,
  text: string,
  abort: AbortController,
) => Promise<string[]>;

export function loadSuggestions(
  dimension: string,
  text: string,
  abort: AbortController,
): Promise<string[]> {
  return AjaxHelper.fetch<string[]>({
    method: 'FeinwerkDataExploration.getFilterSuggestions',
    dimension,
    text,
  }, { createErrorNotification: false, abortController: abort });
}

function cacheKey(dimension: string, typed: string): string {
  return `${dimension}\u0001${typed.toLowerCase()}`;
}

export class SuggestionSource {
  private cache = new Map<string, string[]>();

  private timer = 0;

  private pending: AbortController|null = null;

  /** the request of an open list, which the text fields beside it leave alone */
  private listed: AbortController|null = null;

  private readonly load: SuggestionLoader;

  private readonly delay: number;

  constructor(load: SuggestionLoader = loadSuggestions, delay: number = DELAY) {
    this.load = load;
    this.delay = delay;
  }

  /**
   * stops a waiting or running request for a typed text: its answer never comes (another column,
   * condition)
   */
  cancel(): void {
    window.clearTimeout(this.timer);
    if (this.pending) {
      this.pending.abort();
      this.pending = null;
    }
  }

  /** nobody waits for any answer any more */
  stop(): void {
    this.cancel();
    if (this.listed) {
      this.listed.abort();
      this.listed = null;
    }
  }

  /** answers with the suggestions for the typed text: from the cache at once, else after a pause */
  ask(dimension: string, text: string, answer: (values: string[]) => void): void {
    const typed = text.trim();
    this.cancel();
    if (!FIXED_DIMENSIONS.includes(dimension) && typed.length < MIN_CHARS) {
      answer([]);
      return;
    }
    const cached = this.cache.get(cacheKey(dimension, typed));
    if (cached) {
      answer(cached);
      return;
    }
    this.timer = window.setTimeout(() => {
      this.pending = new AbortController();
      this.request(dimension, typed, this.pending, answer);
    }, this.delay);
  }

  /**
   * Answers with a dimension's most visited values in the period, most visited first: without a
   * typed text and at once, for a list that starts with them. A list asked for before gets no
   * answer any more.
   */
  mostVisited(dimension: string, answer: (values: string[]) => void): void {
    if (this.listed) {
      this.listed.abort();
      this.listed = null;
    }
    const cached = this.cache.get(cacheKey(dimension, ''));
    if (cached) {
      answer(cached);
      return;
    }
    this.listed = new AbortController();
    this.request(dimension, '', this.listed, answer);
  }

  private request(
    dimension: string,
    typed: string,
    abort: AbortController,
    answer: (values: string[]) => void,
  ): void {
    let request: Promise<string[]>;
    try {
      request = this.load(dimension, typed, abort);
    } catch (e) {
      // a loader that throws at once counts as a failed request
      request = Promise.reject(e);
    }
    request.then((values) => {
      if (abort.signal.aborted) {
        return;
      }
      const list = Array.isArray(values) ? values.map(String) : [];
      this.cache.set(cacheKey(dimension, typed), list);
      answer(list);
    }).catch(() => {
      if (!abort.signal.aborted) {
        answer([]);
      }
    });
  }
}
