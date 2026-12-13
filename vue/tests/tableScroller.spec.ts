/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import TableScroller from '../src/TableScroller.vue';
import { scrollEdges, stickyColumns } from '../src/scrollEdges';

describe('which sides of a wide table hide columns', () => {
  it('a table that fits hides nothing', () => {
    expect(scrollEdges(0, 600, 600)).toEqual({ left: false, right: false });
    expect(scrollEdges(0, 600, 601)).toEqual({ left: false, right: false });
  });

  it('at the start only the right side hides columns, at the end only the left', () => {
    expect(scrollEdges(0, 300, 900)).toEqual({ left: false, right: true });
    expect(scrollEdges(600, 300, 900)).toEqual({ left: true, right: false });
    expect(scrollEdges(599.5, 300, 900)).toEqual({ left: true, right: false });
  });

  it('in between both sides do', () => {
    expect(scrollEdges(200, 300, 900)).toEqual({ left: true, right: true });
  });
});

describe('which dimension columns stay in view while a wide table scrolls sideways', () => {
  it('none while the table fits', () => {
    expect(stickyColumns([100, 120], 90, 600, false)).toEqual({ count: 0, lefts: [], width: 0 });
  });

  it('the leading ones that take at most 60 % of the box', () => {
    expect(stickyColumns([100, 120], 90, 400, true)).toEqual({ count: 2, lefts: [0, 100], width: 220 });
    expect(stickyColumns([100, 120], 90, 360, true)).toEqual({ count: 1, lefts: [0], width: 100 });
    expect(stickyColumns([80, 90, 100], 80, 600, true)).toEqual({ count: 3, lefts: [0, 80, 170], width: 270 });
  });

  it('only as many as leave room for the widest number column beside them', () => {
    expect(stickyColumns([200], 180, 360, true)).toEqual({ count: 0, lefts: [], width: 0 });
    expect(stickyColumns([150, 60], 180, 360, true)).toEqual({ count: 1, lefts: [0], width: 150 });
  });

  it('none when the first one alone is too wide', () => {
    expect(stickyColumns([230, 40], 60, 360, true)).toEqual({ count: 0, lefts: [], width: 0 });
  });
});

describe('table scroller', () => {
  const sized = (el: HTMLElement, clientWidth: number, scrollWidth: number) => {
    Object.defineProperty(el, 'clientWidth', { value: clientWidth, configurable: true });
    Object.defineProperty(el, 'scrollWidth', { value: scrollWidth, configurable: true });
  };

  it('shows a shadow on the side where columns are hidden and follows the scrolling', async () => {
    const wrapper = mount(TableScroller, {
      slots: { default: '<table><tbody><tr><td>wide</td></tr></tbody></table>' },
      attachTo: document.body,
    });
    const scroller = wrapper.find('.fwde-table__scroller').element as HTMLElement;
    expect(wrapper.find('.fwde-table__scroller table').exists()).toBe(true);
    sized(scroller, 300, 900);
    scroller.scrollLeft = 0;
    scroller.dispatchEvent(new Event('scroll'));
    await nextTick();
    const frame = () => wrapper.find('.fwde-table__frame').classes();
    expect(frame()).toContain('fwde-table__frame--more-right');
    expect(frame()).not.toContain('fwde-table__frame--more-left');
    scroller.scrollLeft = 600;
    scroller.dispatchEvent(new Event('scroll'));
    await nextTick();
    expect(frame()).toContain('fwde-table__frame--more-left');
    expect(frame()).not.toContain('fwde-table__frame--more-right');
    sized(scroller, 900, 900);
    scroller.scrollLeft = 0;
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(frame()).not.toContain('fwde-table__frame--more-left');
    expect(frame()).not.toContain('fwde-table__frame--more-right');
    wrapper.unmount();
  });

  it('reports a table that got wider, also when it did not fit before', async () => {
    const wrapper = mount(TableScroller, {
      slots: { default: '<table><tbody><tr><td>wide</td></tr></tbody></table>' },
      attachTo: document.body,
    });
    const scroller = wrapper.find('.fwde-table__scroller').element as HTMLElement;
    const reports = () => (wrapper.emitted('layout') || []).length;
    sized(scroller, 700, 900);
    window.dispatchEvent(new Event('resize'));
    const before = reports();
    window.dispatchEvent(new Event('resize'));
    expect(reports()).toBe(before);
    // new rows at their natural width
    sized(scroller, 700, 1100);
    window.dispatchEvent(new Event('resize'));
    expect(reports()).toBe(before + 1);
    wrapper.unmount();
  });

  it('keeps the leading dimension columns in view while the table scrolls sideways', async () => {
    const wrapper = mount(TableScroller, {
      slots: {
        default: '<table><tbody><tr>'
          + '<td class="fwde-table__dimension">a</td><td class="fwde-table__dimension">b</td>'
          + '<td class="fwde-table__number">1</td><td class="fwde-table__number">22</td><td class="fwde-table__menu" />'
          + '</tr></tbody></table>',
      },
      attachTo: document.body,
    });
    const scroller = wrapper.find('.fwde-table__scroller').element as HTMLElement;
    const widths = [100, 120, 70, 90, 30];
    scroller.querySelectorAll('td').forEach((cell, i) => {
      cell.getBoundingClientRect = () => ({ width: widths[i] }) as DOMRect;
    });
    const frame = () => wrapper.find('.fwde-table__frame');
    sized(scroller, 400, 900);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(frame().classes()).toContain('fwde-table__frame--sticky-2');
    const style = (frame().element as HTMLElement).style;
    expect(style.getPropertyValue('--fwde-stick-2')).toBe('100px');
    expect(style.getPropertyValue('--fwde-stick-width')).toBe('220px');
    sized(scroller, 360, 900);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(frame().classes()).toContain('fwde-table__frame--sticky-1');
    expect(frame().classes()).not.toContain('fwde-table__frame--sticky-2');
    expect((frame().element as HTMLElement).style.getPropertyValue('--fwde-stick-width')).toBe('100px');
    sized(scroller, 900, 900);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(frame().classes().some((c) => c.startsWith('fwde-table__frame--sticky'))).toBe(false);
    expect((frame().element as HTMLElement).style.getPropertyValue('--fwde-stick-width')).toBe('');
    wrapper.unmount();
  });

  it('leaves room for the last number column together with the row menu after it', async () => {
    const wrapper = mount(TableScroller, {
      slots: {
        default: '<table><tbody><tr>'
          + '<td class="fwde-table__dimension">a</td>'
          + '<td class="fwde-table__number">1</td><td class="fwde-table__number">22</td><td class="fwde-table__menu" />'
          + '</tr></tbody></table>',
      },
      attachTo: document.body,
    });
    const scroller = wrapper.find('.fwde-table__scroller').element as HTMLElement;
    const widths = [150, 70, 160, 30];
    scroller.querySelectorAll('td').forEach((cell, i) => {
      cell.getBoundingClientRect = () => ({ width: widths[i] }) as DOMRect;
    });
    // 150 + 160 fits into 330, but at the end of the table the menu's 30 px follow the last column
    sized(scroller, 330, 900);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(wrapper.find('.fwde-table__frame').classes().some((c) => c.startsWith('fwde-table__frame--sticky'))).toBe(false);
    sized(scroller, 345, 900);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(wrapper.find('.fwde-table__frame').classes()).toContain('fwde-table__frame--sticky-1');
    wrapper.unmount();
  });

  it('tells the table whether it fits and how wide the box is, once per change', async () => {
    const wrapper = mount(TableScroller, {
      slots: { default: '<table><tbody><tr><td>wide</td></tr></tbody></table>' },
      attachTo: document.body,
    });
    const scroller = wrapper.find('.fwde-table__scroller').element as HTMLElement;
    sized(scroller, 300, 900);
    scroller.dispatchEvent(new Event('scroll'));
    await nextTick();
    sized(scroller, 300, 300);
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    sized(scroller, 500, 500);
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    expect(wrapper.emitted('layout')?.slice(-3)).toEqual([
      [{ overflow: true, width: 300 }],
      [{ overflow: false, width: 300 }],
      [{ overflow: false, width: 500 }],
    ]);
    wrapper.unmount();
  });
});
