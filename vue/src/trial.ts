/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * The free trial in a note on a paid plugin, '' without one. Only a super user can start it, in
 * Matomo: a note that leads to the store page instead (an admin) says that the super user can.
 */
export function trialText(
  days: string|undefined,
  external: boolean,
  translate: (key: string, value: string) => string,
): string {
  if (!days) {
    return '';
  }
  return external
    ? translate('FeinwerkDataExploration_PremiumTrialAdmin', days)
    : translate('FeinwerkDataExploration_PremiumTrial', days);
}
