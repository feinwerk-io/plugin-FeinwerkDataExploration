/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { flushPromises } from '@vue/test-utils';
import {
  addSaved, deleteSaved, menuLoaded, setSavedMenu, updateSaved,
} from '../src/api';

const { post, reload, fetchMenu } = vi.hoisted(() => ({
  post: vi.fn((): Promise<unknown> => Promise.resolve({ id: 3 })),
  reload: vi.fn((): Promise<unknown> => Promise.resolve([])),
  fetchMenu: vi.fn((): Promise<unknown> => Promise.resolve([])),
}));

vi.mock('CoreHome', () => ({
  AjaxHelper: { post },
  Matomo: {},
  ReportingMenuStore: { reloadMenuItems: reload, fetchMenuItems: fetchMenu },
}));

const fields = {
  name: 'Team view', state: { fwdeDims: 'browser' }, segment: '', shared: true,
};

// saved explorations have menu entries of their own, so Matomo's menu is
// read again after each change, as Goals does after a goal changes
describe('Matomo\'s menu after a change to a saved exploration', () => {
  beforeEach(() => {
    post.mockClear();
    reload.mockClear();
  });

  it('is reloaded after saving, placing and deleting', async () => {
    expect(await addSaved(fields)).toEqual({ id: 3 });
    await updateSaved(3, fields);
    await setSavedMenu(3, 'Goals_Goals');
    await deleteSaved(3);
    await flushPromises();
    expect(post).toHaveBeenCalledTimes(4);
    expect(reload).toHaveBeenCalledTimes(4);
  });

  it('is left alone when the change fails', async () => {
    post.mockImplementationOnce(() => Promise.reject(new Error('Not allowed')));
    await expect(deleteSaved(3)).rejects.toThrow('Not allowed');
    await flushPromises();
    expect(reload).not.toHaveBeenCalled();
  });

  it('never fails the change when the menu cannot be reloaded', async () => {
    reload.mockImplementationOnce(() => Promise.reject(new Error('offline')));
    await expect(setSavedMenu(3, '')).resolves.toEqual({ id: 3 });
    await flushPromises();
  });
});

// Matomo cancels every running request when the page changes: a page of the menu opened right
// after a change has to wait for the reloaded menu, or it waits forever for the cancelled reload
describe('opening a page of the reloaded menu', () => {
  it('waits until the menu has loaded', async () => {
    let loaded: () => void = () => undefined;
    fetchMenu.mockImplementationOnce(() => new Promise((resolve) => {
      loaded = () => resolve([]);
    }));
    let opened = false;
    const flow = setSavedMenu(3, 'FeinwerkDataExploration_Explorations')
      .then(() => menuLoaded())
      .then(() => {
        opened = true;
      });
    await flushPromises();
    expect(reload).toHaveBeenCalled();
    expect(opened).toBe(false);
    loaded();
    await flow;
    expect(opened).toBe(true);
  });

  it('goes on when the menu cannot be loaded', async () => {
    fetchMenu.mockImplementationOnce(() => Promise.reject(new Error('offline')));
    await expect(menuLoaded()).resolves.toBeUndefined();
  });
});
