/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/**
 * Wide screens: the setup column can fold away so the result gets the whole width (the narrow
 * screens' Setup button folds it there). The choice is kept per browser; without storage the
 * setup stays shown.
 */
const KEY = 'fwde.setupFolded';

export function browserStorage(): Storage|null {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}

export function setupFolded(storage: Storage|null): boolean {
  try {
    return !!storage && storage.getItem(KEY) === '1';
  } catch (e) {
    return false;
  }
}

export function rememberSetupFolded(storage: Storage|null, folded: boolean): void {
  try {
    if (!storage) {
      return;
    }
    if (folded) {
      storage.setItem(KEY, '1');
    } else {
      storage.removeItem(KEY);
    }
  } catch (e) {
    // private mode or a full storage: the choice lasts for this page only
  }
}
