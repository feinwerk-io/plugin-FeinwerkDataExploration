/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { rememberSetupFolded, setupFolded } from '../src/setupFold';

function memoryStorage(store: Map<string, string>): Storage {
  return {
    getItem: (key: string) => (store.has(key) ? store.get(key) as string : null),
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  } as unknown as Storage;
}

// wide screens: the setup column folds away for the result's width, and the page remembers it
describe('setup fold', () => {
  it('starts shown and remembers the choice per browser', () => {
    const store = new Map<string, string>();
    const storage = memoryStorage(store);
    expect(setupFolded(storage)).toBe(false);
    rememberSetupFolded(storage, true);
    expect(store.get('fwde.setupFolded')).toBe('1');
    expect(setupFolded(storage)).toBe(true);
    rememberSetupFolded(storage, false);
    expect(setupFolded(storage)).toBe(false);
  });

  it('starts folded where the setup would squeeze the result, until the user chose', () => {
    const store = new Map<string, string>();
    const storage = memoryStorage(store);
    expect(setupFolded(storage, true)).toBe(true);
    expect(store.size).toBe(0);
    // unfolded there: remembered, also for the next visit at that width
    rememberSetupFolded(storage, false);
    expect(setupFolded(storage, true)).toBe(false);
    rememberSetupFolded(storage, true);
    expect(setupFolded(storage, true)).toBe(true);
    expect(setupFolded(storage, false)).toBe(true);
    // nothing readable: the width decides
    expect(setupFolded(null, true)).toBe(true);
  });

  it('shows the setup where the browser keeps nothing', () => {
    expect(setupFolded(null)).toBe(false);
    expect(() => rememberSetupFolded(null, true)).not.toThrow();
    const refusing = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('full'); },
      removeItem: () => { throw new Error('denied'); },
    } as unknown as Storage;
    expect(setupFolded(refusing)).toBe(false);
    expect(() => rememberSetupFolded(refusing, true)).not.toThrow();
  });
});
