/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Wide screens: the setup column can fold away so the result gets the whole width (the narrow
 * screens' Setup button folds it there). The choice is kept per browser. Until the user chose, it
 * starts folded only where it would squeeze the result into the phone layout (MID_PAGE_QUERY).
 */
const KEY = 'fwde.setupFolded';

export function browserStorage(): Storage|null {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}

/** @param squeezed the setup beside the result would leave it too narrow (MID_PAGE_QUERY) */
export function setupFolded(storage: Storage|null, squeezed = false): boolean {
  try {
    const choice = storage ? storage.getItem(KEY) : null;
    return choice === null ? squeezed : choice === '1';
  } catch (e) {
    return squeezed;
  }
}

export function rememberSetupFolded(storage: Storage|null, folded: boolean): void {
  try {
    if (!storage) {
      return;
    }
    storage.setItem(KEY, folded ? '1' : '0');
  } catch (e) {
    // private mode or a full storage: the choice lasts for this page only
  }
}
