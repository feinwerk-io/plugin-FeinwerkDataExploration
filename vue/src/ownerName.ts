/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { translate } from 'CoreHome';

/**
 * Who a saved exploration belongs to, as shown: its owner's login, or for a shared exploration
 * kept without an owner (its owner was deleted and no super user could take it) "a deleted user".
 */
export default function ownerName(owner: string): string {
  return owner || translate('FeinwerkDataExploration_OwnerDeleted');
}
