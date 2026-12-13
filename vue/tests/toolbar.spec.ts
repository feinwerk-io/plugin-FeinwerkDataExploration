/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import ExplorationToolbar from '../src/ExplorationToolbar.vue';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string) => key,
  Matomo: {},
  MatomoUrl: { parsed: { value: {} }, stringify: () => '' },
}), { virtual: true });
// Matomo 5's CoreHome declarations for Jest lack `Matomo` (the build has it): the export links are not under test here
jest.mock('../src/exportLink', () => ({ exportUrl: () => '', funnelExportUrl: () => '' }));

describe('full values', () => {
  it('is no control of the report header: the switch sits at the foot of the table', () => {
    const toolbar = mount(ExplorationToolbar, {
      props: { state: { limit: 100, fullValues: false }, view: 'table' },
    });
    expect(toolbar.find('.fwde-toolbar__full').exists()).toBe(false);
  });
});

// a calmer header: the row limit sits at the foot of the table, "Copy link" in the ⋮ menu
describe('header', () => {
  it('has no row limit', () => {
    const toolbar = mount(ExplorationToolbar, { props: { state: { limit: 100 }, view: 'table' } });
    expect(toolbar.find('.fwde-toolbar__limit').exists()).toBe(false);
    expect(toolbar.find('select').exists()).toBe(false);
  });

  it('places the page\'s own actions (Save) before the ⋮ menu, both last in one group', () => {
    const toolbar = mount(ExplorationToolbar, {
      props: { state: { limit: 100 }, view: 'table' },
      slots: { default: '<button class="probe-save">Save</button>' },
    });
    const items = [...(toolbar.element as HTMLElement).children];
    const group = items[items.length - 1];
    // one group, so Save and ⋮ wrap together and never part on a narrow header
    expect(group.classList.contains('fwde-toolbar__end')).toBe(true);
    const inGroup = [...group.children];
    const save = inGroup.findIndex((el) => el.classList.contains('probe-save'));
    const more = inGroup.findIndex((el) => !!el.querySelector('.fwde-toolbar__more'));
    expect(save).toBe(0);
    expect(more).toBe(inGroup.length - 1);
    expect(save).toBe(more - 1);
  });

  it('keeps "Copy link" in the ⋮ menu', async () => {
    const toolbar = mount(ExplorationToolbar, { props: { state: { limit: 100 }, view: 'table' } });
    const more = toolbar.find('.fwde-toolbar__more');
    expect(more.attributes('aria-label')).toBe('General_More');
    expect(more.attributes('aria-expanded')).toBe('false');
    expect(toolbar.find('.fwde-toolbar__copy').exists()).toBe(false);
    await more.trigger('click');
    expect(more.attributes('aria-expanded')).toBe('true');
    expect(toolbar.find('.fwde-toolbar__copy').text()).toBe('FeinwerkDataExploration_CopyLink');
  });
});

// phones: one header line less, Export moves into the ⋮ menu
describe('Export on a phone', () => {
  const original = window.matchMedia;
  const screen = (matches: boolean) => {
    let listener: ((event: { matches: boolean }) => void)|null = null;
    const removed: unknown[] = [];
    window.matchMedia = ((query: string) => ({
      matches: matches && query === '(max-width: 600px)',
      addEventListener: (name: string, fn: (event: { matches: boolean }) => void) => { listener = fn; },
      removeEventListener: (name: string, fn: unknown) => { removed.push(fn); },
    })) as unknown as typeof window.matchMedia;
    return {
      change: (next: boolean) => listener && listener({ matches: next }),
      removed,
    };
  };
  afterEach(() => { window.matchMedia = original; });
  const exportUrlFor = (format: string) => `export-${format}`;

  it('lists CSV and TSV above "Copy link" in the ⋮ menu instead of a button of its own', async () => {
    screen(true);
    const toolbar = mount(ExplorationToolbar, { props: { state: { limit: 100 }, view: 'table', exportUrlFor } });
    await toolbar.vm.$nextTick();
    expect(toolbar.find('.fwde-button .icon-export').exists()).toBe(false);
    await toolbar.find('.fwde-toolbar__more').trigger('click');
    const items = toolbar.findAll('.fwde-copybox .fwde-menu__item');
    expect(items.map((i) => i.attributes('href'))).toEqual(['export-CSV', 'export-TSV', undefined]);
    expect(items[2].text()).toBe('FeinwerkDataExploration_CopyLink');
    await items[0].trigger('click');
    expect(toolbar.find('.fwde-copybox .fwde-menu__item').exists()).toBe(false);
  });

  it('keeps the Export button on wider screens and follows a turned screen', async () => {
    const turned = screen(false);
    const toolbar = mount(ExplorationToolbar, { props: { state: { limit: 100 }, view: 'table', exportUrlFor } });
    await toolbar.vm.$nextTick();
    expect(toolbar.find('.fwde-button .icon-export').exists()).toBe(true);
    await toolbar.find('.fwde-toolbar__more').trigger('click');
    expect(toolbar.findAll('.fwde-copybox .fwde-menu__item')).toHaveLength(1);
    turned.change(true);
    await toolbar.vm.$nextTick();
    expect(toolbar.find('.fwde-button .icon-export').exists()).toBe(false);
    toolbar.unmount();
    expect(turned.removed).toHaveLength(1);
  });
});

describe('toolbar of a page without table state (funnel)', () => {
  it('offers export only with an export link, i.e. once the funnel can run', () => {
    expect(mount(ExplorationToolbar).find('.fwde-menu').exists()).toBe(false);
    const ready = mount(ExplorationToolbar, { props: { exportUrlFor: () => 'https://example.org/x' } });
    expect(ready.find('.fwde-menu').exists()).toBe(true);
    expect(ready.find('.fwde-toolbar__more').exists()).toBe(true);
    expect(ready.find('.fwde-segmented').exists()).toBe(false);
  });
});

describe('"Copy link" never fails silently', () => {
  const flush = () => new Promise((resolve) => { setTimeout(resolve, 0); });
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const setClipboard = (value: unknown) => {
    Object.defineProperty(navigator, 'clipboard', { value, configurable: true });
  };
  const setCopyCommand = (result: boolean) => {
    const command = jest.fn(() => result);
    Object.defineProperty(document, 'execCommand', { value: command, configurable: true });
    return command;
  };
  const toolbar = () => mount(ExplorationToolbar, {
    props: { exportUrlFor: () => 'https://example.org/x' },
    attachTo: document.body,
  });
  const copy = async (wrapper: ReturnType<typeof toolbar>) => {
    await wrapper.find('.fwde-toolbar__more').trigger('click');
    await wrapper.find('.fwde-toolbar__copy').trigger('click');
  };

  afterEach(() => {
    if (original) {
      Object.defineProperty(navigator, 'clipboard', original);
    } else {
      setClipboard(undefined);
    }
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it('copies with the clipboard and says so', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    setClipboard({ writeText });
    const wrapper = toolbar();
    await copy(wrapper);
    await flush();
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    // the menu closes, its button says so
    expect(wrapper.find('.fwde-toolbar__copy').exists()).toBe(false);
    expect(wrapper.find('.fwde-toolbar__more').attributes('aria-label')).toBe('FeinwerkDataExploration_LinkCopied');
    expect(wrapper.find('.fwde-copylink').exists()).toBe(false);
  });

  it('without the clipboard (Matomo over http) it uses the browser\'s copy command', async () => {
    setClipboard(undefined);
    const command = setCopyCommand(true);
    const wrapper = toolbar();
    await copy(wrapper);
    await flush();
    expect(command).toHaveBeenCalledWith('copy');
    expect(wrapper.find('.fwde-toolbar__more').attributes('aria-label')).toBe('FeinwerkDataExploration_LinkCopied');
    expect(document.querySelectorAll('textarea')).toHaveLength(0);
  });

  // in a browser the menu (with the clicked button) is gone before the click reaches the document's listener: the
  // click's path still runs through the copy box, so the field for copying by hand stays
  it('a click inside the menu whose button is gone by the time it reaches the document keeps the field', async () => {
    setClipboard(undefined);
    setCopyCommand(false);
    const wrapper = toolbar();
    await wrapper.find('.fwde-toolbar__more').trigger('click');
    const button = wrapper.find('.fwde-toolbar__copy').element;
    const box = wrapper.find('.fwde-copybox').element;
    await wrapper.find('.fwde-toolbar__copy').trigger('click');
    await flush();
    await wrapper.vm.$nextTick();
    expect(document.body.contains(button)).toBe(false);
    const late = { target: button, composedPath: () => [button, box, document.body, document] } as unknown as MouseEvent;
    (wrapper.vm as unknown as { onDocumentClick: (event: MouseEvent) => void }).onDocumentClick(late);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.fwde-copylink input').exists()).toBe(true);
  });

  it('when the browser refuses both, it shows the link selected for copying by hand', async () => {
    setClipboard({ writeText: () => Promise.reject(new Error('denied')) });
    setCopyCommand(false);
    const wrapper = toolbar();
    await copy(wrapper);
    await flush();
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.fwde-toolbar__more').attributes('aria-label')).toBe('General_More');
    const box = wrapper.find('.fwde-copylink');
    expect(box.text()).toContain('FeinwerkDataExploration_CopyLinkByHand');
    const input = box.find('input');
    expect((input.element as HTMLInputElement).value).toBe(window.location.href);
    expect(input.attributes('readonly')).toBeDefined();
    expect(document.activeElement).toBe(input.element);
    await input.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.fwde-copylink').exists()).toBe(false);
    expect(document.activeElement).toBe(wrapper.find('.fwde-toolbar__more').element);
  });
});
