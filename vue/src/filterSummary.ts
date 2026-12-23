/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { Catalog, ExplorationState } from './types';
import { groupsOf } from './filterGroups';
import { isRate, isSeconds } from './metricMeta';
import { LABEL_COLUMNS } from './labels';
import { quoteText } from './format';
import { SHORT_LIST } from './lists';

/** the condition's text per operator (the filter editor's choices and the summary) */
export const OPERATOR_KEYS: Record<string, string> = {
  contains: 'FeinwerkDataExploration_OperatorContains',
  equals: 'FeinwerkDataExploration_OperatorEquals',
  notContains: 'FeinwerkDataExploration_OperatorNotContains',
  notEquals: 'FeinwerkDataExploration_OperatorNotEquals',
  startsWith: 'FeinwerkDataExploration_OperatorStartsWith',
  endsWith: 'FeinwerkDataExploration_OperatorEndsWith',
  notStartsWith: 'FeinwerkDataExploration_OperatorNotStartsWith',
  notEndsWith: 'FeinwerkDataExploration_OperatorNotEndsWith',
  matches: 'FeinwerkDataExploration_OperatorMatches',
  empty: 'FeinwerkDataExploration_OperatorEmpty',
  notEmpty: 'FeinwerkDataExploration_OperatorNotEmpty',
  gt: 'FeinwerkDataExploration_OperatorGt',
  gte: 'FeinwerkDataExploration_OperatorGte',
  lt: 'FeinwerkDataExploration_OperatorLt',
  lte: 'FeinwerkDataExploration_OperatorLte',
  in: 'FeinwerkDataExploration_OperatorIn',
  notIn: 'FeinwerkDataExploration_OperatorNotIn',
};

/** the codes a summary line names before "and N more" */
const CODES_NAMED = 5;

type Translate = (key: string, ...params: string[]) => string;

/** The first five names and how many more; a short list in full. */
export function namesInShort(names: string[], translate: Translate): string {
  return names.length > CODES_NAMED
    ? translate(
      'FeinwerkDataExploration_FilterCodesMore',
      names.slice(0, CODES_NAMED).join(', '),
      String(names.length - CODES_NAMED),
    )
    : names.join(', ');
}

/** Every value of a column's dimension by its code; null where the plugin does not know them all */
export function codesOf(
  target: string,
  state: ExplorationState,
  catalog: Catalog,
): Record<string, string>|null {
  const id = state.dimensions[LABEL_COLUMNS.indexOf(target)];
  const codes = catalog.dimensions.find((d) => d.id === id)?.codes;
  return codes && Object.keys(codes).length ? codes : null;
}

export function splitCodes(value: string): string[] {
  return value.split(',').filter((code) => code !== '');
}

/** weekdays, hours, channels: codes with an order of their own; the others go by name */
function isNumbered(codes: string[]): boolean {
  return codes.every((code) => /^\d+$/.test(code));
}

/**
 * Matomo calls a code without a name "Unknown", like a row without a value: the code tells them
 * apart.
 */
function codeName(codes: Record<string, string>, code: string, unknownName: string): string {
  return codes[code] === unknownName ? `${unknownName} (${code})` : codes[code] || code;
}

/**
 * The labels of a condition stored as codes, in the viewer's language (the catalog's codes of its
 * dimension) and in the order of the list they are ticked in; a code the catalog does not name
 * shows as itself.
 */
export function codeLabels(
  filter: { target: string, value: string },
  state: ExplorationState,
  catalog: Catalog,
  unknownName: string,
): string[] {
  const codes = codesOf(filter.target, state, catalog) || {};
  const chosen = splitCodes(filter.value);
  const labels = chosen.map((code) => codeName(codes, code, unknownName));
  return isNumbered(chosen) ? labels : labels.sort((a, b) => a.localeCompare(b));
}

/** dimensions where a row can have no value: the table calls it "Unknown" */
const OFTEN_EMPTY = ['country', 'continent', 'deviceType'];

export function hasUnknownRow(target: string, state: ExplorationState): boolean {
  return OFTEN_EMPTY.includes(state.dimensions[LABEL_COLUMNS.indexOf(target)]);
}

/**
 * The values to tick for a condition on codes: numbered ones in their own order, the others by
 * name, in a long list the ticked ones first. Codes without a name (Matomo calls them "Unknown",
 * like a row without a value, which they are not) are left out unless ticked. A chosen code the
 * dimension does not have stands at the end, so it can be taken out.
 */
export function codeChoices(
  filter: { target: string, value: string },
  state: ExplorationState,
  catalog: Catalog,
  unknownName: string,
): { key: string, label: string }[] {
  const codes = codesOf(filter.target, state, catalog) || {};
  const ticked = splitCodes(filter.value);
  const nameless = (key: string) => codes[key] === unknownName;
  const choices = Object.keys(codes)
    .filter((key) => !nameless(key) || ticked.includes(key))
    .map((key) => ({ key, label: codeName(codes, key, unknownName) }));
  if (!isNumbered(Object.keys(codes))) {
    choices.sort((a, b) => a.label.localeCompare(b.label));
  }
  if (choices.length > SHORT_LIST) {
    const first = (choice: { key: string }) => (ticked.includes(choice.key) ? 0 : 1);
    choices.sort((a, b) => first(a) - first(b));
  }
  const unknown = ticked.filter((code) => !codes[code]);
  return choices.concat(unknown.map((code) => ({ key: code, label: code })));
}

/** The codes with one ticked or taken out, in the order of the dimension's own list. */
export function toggledCodes(value: string, code: string, domain: string[]): string {
  const chosen = splitCodes(value);
  const next = chosen.includes(code) ? chosen.filter((c) => c !== code) : chosen.concat([code]);
  return domain.filter((c) => next.includes(c)).join(',');
}

/**
 * The columns a filter can test, by the names the table shows: the dimensions ("label",
 * "secondary_label", "tertiary_label"), then the metrics (next to an action dimension by their
 * "with this action" name).
 */
export function filterTargets(
  state: ExplorationState,
  catalog: Catalog,
  actionScope: boolean,
): { key: string, label: string }[] {
  const name = (id: string) => catalog.dimensions.find((d) => d.id === id)?.name || id;
  const targets = state.dimensions.map((id, i) => ({
    key: LABEL_COLUMNS[i],
    label: name(id),
  }));
  state.metrics.forEach((id) => {
    const metric = catalog.metrics.find((m) => m.id === id);
    const label = metric && actionScope && metric.nameInActionScope
      ? metric.nameInActionScope
      : metric?.name || id;
    targets.push({ key: id, label });
  });
  return targets;
}

/**
 * One line per applied filter for the left column: column, condition and value, a text
 * in the quotation marks of the user's language, a rate with "%" and the visit duration with
 * "s" as they are entered.
 */
export function filterSummary(
  state: ExplorationState,
  catalog: Catalog,
  actionScope: boolean,
  translate: Translate,
  language = 'en',
): string[] {
  const labels = Object.fromEntries(
    filterTargets(state, catalog, actionScope).map((t) => [t.key, t.label]),
  );
  return state.filters.map((filter) => {
    const named = filter.operator === 'in' || filter.operator === 'notIn'
      ? codeLabels(filter, state, catalog, translate('General_Unknown'))
        .map((label) => quoteText(label, language))
      : [];
    // one code reads as the condition it came from ("is", "is not")
    const single = named.length === 1 && { in: 'equals', notIn: 'notEquals' }[filter.operator as string];
    const condition = translate(OPERATOR_KEYS[single || filter.operator] || filter.operator);
    if (filter.operator === 'empty' || filter.operator === 'notEmpty') {
      return `${labels[filter.target] || filter.target} ${condition}`;
    }
    if (filter.operator === 'in' || filter.operator === 'notIn') {
      const shown = namesInShort(named, translate);
      return `${labels[filter.target] || filter.target} ${condition} ${shown}`;
    }
    const isMetric = state.metrics.includes(filter.target);
    let value = isMetric ? String(filter.value) : quoteText(filter.value, language);
    if (isRate(filter.target)) {
      value += ' %';
    } else if (isSeconds(filter.target)) {
      value += ' s';
    }
    return `${labels[filter.target] || filter.target} ${condition} ${value}`;
  });
}

/** A line of the left column's filter summary; join lines are the "and" / "or" between groups. */
export interface SummaryLine {
  text: string;
  join: boolean;
}

/**
 * The applied filters for the left column: one group reads as before
 * (a line per condition, "Match any" below from two on); from two groups on one line per group,
 * its conditions joined by "and" or "or", and a line "and" / "or" between the groups.
 */
export function filterSummaryLines(
  state: ExplorationState,
  catalog: Catalog,
  actionScope: boolean,
  translate: Translate,
  language = 'en',
): SummaryLine[] {
  const texts = filterSummary(state, catalog, actionScope, translate, language);
  const groups = groupsOf(state.filters, state.groupMatch);
  const join = (match: string) => translate(match === 'any'
    ? 'FeinwerkDataExploration_FilterJoinOr'
    : 'FeinwerkDataExploration_FilterJoinAnd');
  if (groups.length < 2) {
    const lines = texts.map((text) => ({ text, join: false }));
    if (groups.length === 1 && groups[0].match === 'any' && texts.length > 1) {
      lines.push({ text: translate('FeinwerkDataExploration_FilterMatchAny'), join: true });
    }
    return lines;
  }
  const lines: SummaryLine[] = [];
  groups.forEach((group, i) => {
    if (i > 0) {
      lines.push({ text: join(state.match), join: true });
    }
    const conditionTexts = group.filters.map((filter) => texts[state.filters.indexOf(filter)]);
    lines.push({ text: conditionTexts.join(` ${join(group.match)} `), join: false });
  });
  return lines;
}

/**
 * The chip in the result header that says the table is filtered ("2 filters",
 * every summary line in its title), for narrow screens, where the setup with
 * the summary starts closed; null without filters.
 */
export function filterChip(
  state: ExplorationState,
  catalog: Catalog,
  actionScope: boolean,
  translate: (key: string, ...args: string[]) => string,
  language = 'en',
): { text: string, title: string } | null {
  const count = filterSummary(state, catalog, actionScope, translate, language).length;
  if (!count) {
    return null;
  }
  return {
    text: count === 1
      ? translate('FeinwerkDataExploration_FilterChipOne')
      : translate('FeinwerkDataExploration_FilterChipMany', String(count)),
    title: filterSummaryLines(state, catalog, actionScope, translate, language)
      .map((line) => line.text).join('\n'),
  };
}
