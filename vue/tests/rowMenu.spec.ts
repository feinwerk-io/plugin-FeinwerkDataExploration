/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import RowMenu from '../src/RowMenu.vue';

jest.mock('CoreHome', () => ({ translate: (key: string) => key }), { virtual: true });

describe('the row menu', () => {
  const menuAt = async (top: number, height: number) => {
    const wrapper = mount(RowMenu, { props: { label: 'Firefox', canBreakDown: true }, attachTo: document.body });
    const toggle = wrapper.find('.fwde-rowmenu__toggle');
    toggle.element.getBoundingClientRect = () => ({ top, bottom: top + 32, right: 600 }) as DOMRect;
    const heights = jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(height);
    await toggle.trigger('click');
    await nextTick();
    const style = (wrapper.find('.fwde-rowmenu__list').element as HTMLElement).style;
    heights.mockRestore();
    const at = parseInt(style.top, 10);
    wrapper.unmount();
    return at;
  };

  it('opens below its button, and above it where the window ends', async () => {
    const before = window.innerHeight;
    Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true, writable: true });
    expect(await menuAt(300, 110)).toBe(336);
    expect(await menuAt(756, 110)).toBe(642);
    // no room on either side: at the window's top edge
    expect(await menuAt(90, 780)).toBe(8);
    Object.defineProperty(window, 'innerHeight', { value: before, configurable: true, writable: true });
  });

  it('names its button for screen readers only: a tooltip would cover the menu\'s first entry', () => {
    const toggle = mount(RowMenu, { props: { label: 'Firefox', canBreakDown: true } }).find('.fwde-rowmenu__toggle');
    expect(toggle.attributes('aria-label')).toBe('FeinwerkDataExploration_RowMenu');
    expect(toggle.attributes('title')).toBeUndefined();
  });
});
