/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { translate } from 'CoreHome';

/** What AjaxHelper makes of a request that failed on its way, in English whatever the language. */
const FAILED_REQUEST = ['Something went wrong', 'Request was possibly aborted'];

/** Matomo's words for a failure the server says nothing about; they ask to try again. */
export function unknownError(): string {
  return translate('General_ErrorRequest', ['', '']);
}

/** An error's own words, or the general ones where it has none. */
export function wordsOf(message: string): string {
  return message && !FAILED_REQUEST.includes(message) ? message : unknownError();
}
