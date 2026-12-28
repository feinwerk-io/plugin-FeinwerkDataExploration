/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { ResultRow } from './api';
import { LABEL_COLUMNS } from './labels';
import { emptyLabels } from './rows';

/**
 * Dimensions whose values are URLs as Matomo keeps them: pages without their protocol
 * ("shop.example/basket"), downloads and outlinks with it. Where every value of one of them starts
 * with the same host, the tables show the paths and name the host once in the heading, as Matomo's
 * own Pages report does; titles, filters, segments and exports keep the whole URL.
 */
export const URL_DIMENSIONS = ['pageUrl', 'entryPageUrl', 'exitPageUrl', 'downloadUrl', 'outlinkUrl'];

/**
 * The columns whose long values a phone's table shortens at their end. A URL keeps its end there;
 * titles and names start with what tells them apart, and titles often end with the website's name.
 */
export function cutAtEnd(narrow: boolean, dimensionIds: string[]): string[] {
  return narrow
    ? LABEL_COLUMNS.filter((_, i) => i < dimensionIds.length
      && !URL_DIMENSIONS.includes(dimensionIds[i]))
    : [];
}

const HOST = /^((?:https?:\/\/)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?)(?=[/?#]|$)/i;

/**
 * the host a value starts with, with the protocol where the value has one (the same path over http
 * and https are two rows, which would look alike); null for any other value ("mailto:", no dot,
 * "… not defined")
 */
function hostOf(value: unknown): string|null {
  if (typeof value !== 'string') {
    return null;
  }
  const match = HOST.exec(value);
  return match ? match[1] : null;
}

/**
 * For each label column of a URL dimension (by the row dimensions' ids, in order): the host all
 * its values start with. Columns whose values differ in their host, or are no such URL, are left
 * out; the total row and values the API marks as not defined do not count.
 */
export function sharedHosts(rows: ResultRow[], dimensions: string[]): Record<string, string> {
  const hosts: Record<string, string> = {};
  dimensions.forEach((id, i) => {
    const column = LABEL_COLUMNS[i];
    if (!column || !URL_DIMENSIONS.includes(id)) {
      return;
    }
    const found = new Set(rows
      .filter((row) => !row.fwde_total && !emptyLabels(row).includes(column))
      .map((row) => hostOf(row[column])));
    const [host] = [...found];
    if (found.size === 1 && host) {
      hosts[column] = host;
    }
  });
  return hosts;
}

/** the value without the host every row shares ("/" for the host alone); others as they are */
export function withoutHost(value: unknown, host: string|undefined): unknown {
  if (!host || typeof value !== 'string' || hostOf(value) !== host) {
    return value;
  }
  return value.slice(host.length) || '/';
}

/**
 * The rows as their cells show them: the values of a URL column without the host it shares.
 * Widths, cuts and taps judge these; titles, filters, segments and exports keep reading the rows
 * themselves.
 */
export function shownRows<T extends Record<string, unknown>>(
  rows: T[],
  hosts: Record<string, string>,
): T[] {
  const keys = Object.keys(hosts);
  if (keys.length === 0) {
    return rows;
  }
  return rows.map((row) => {
    const shown: Record<string, unknown> = { ...row };
    keys.forEach((key) => {
      shown[key] = withoutHost(row[key], hosts[key]);
    });
    return shown as T;
  });
}

/**
 * A host in parts with a chance to break after each "." and "-" (shown with <wbr>), never inside
 * a word
 */
export function hostParts(host: string): string[] {
  return host.match(/^https?:\/\/|[^.-]+[.-]?|[.-]/g) || [host];
}

/**
 * The hosts a joined heading can name (keys: the label columns in order): the first dimension's
 * under its own line, the others' under the second line, where they must be one host. Two would
 * not say which is whose, so those URLs stay whole.
 */
export function joinedHosts(hosts: Record<string, string>, keys: string[]): Record<string, string> {
  const rest = keys.slice(1).filter((key) => hosts[key]);
  if (new Set(rest.map((key) => hosts[key])).size <= 1) {
    return hosts;
  }
  return hosts[keys[0]] ? { [keys[0]]: hosts[keys[0]] } : {};
}

/**
 * the host under each line of a joined heading: the first dimension's, then the others' one host
 */
export function headingHosts(hosts: Record<string, string>, keys: string[]): [string, string] {
  const rest = [...new Set(keys.slice(1).map((key) => hosts[key]).filter(Boolean))];
  return [hosts[keys[0]] || '', rest.length === 1 ? rest[0] : ''];
}
