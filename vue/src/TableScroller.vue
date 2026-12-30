<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The horizontal scroller of a result table with a shadow on each side that hides columns (without
  them a wide table was cut at the card's edge with no cue, a cut number read as a
  whole one). The shadows follow the scrolling, the box's size and the table's width. It reports
  whether the table fits and the box's width ("layout", once per change), so the table can choose
  how wide its first dimension is. While the table scrolls sideways its leading dimension columns
  (stickyColumns) and the row menu (menuStays) stay in view, measured from the first row of values.
-->
<template>
  <div
    class="fwde-table__frame"
    :class="{
      'fwde-table__frame--more-left': edges.left,
      'fwde-table__frame--more-right': edges.right,
      [`fwde-table__frame--sticky-${sticky.count}`]: sticky.count > 0,
      'fwde-table__frame--sticky-menu': stickyMenu > 0,
    }"
    :style="stickyStyle"
  >
    <div
      ref="scroller"
      class="fwde-table__scroller"
      @scroll.passive="measureEdges"
      @focusin="showFocused"
    >
      <slot />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import {
  focusShift, menuStays, ScrollEdges, scrollEdges, StickyColumns, stickyColumns, TableLayout,
} from './scrollEdges';

export default defineComponent({
  emits: ['layout'],
  data() {
    return {
      edges: { left: false, right: false } as ScrollEdges,
      /** the last layout reported, its values joined */
      reported: '',
      observer: null as ResizeObserver|null,
      sticky: { count: 0, lefts: [], width: 0 } as StickyColumns,
      /** the kept row menu's width, 0 while it scrolls with the table */
      stickyMenu: 0,
    };
  },
  computed: {
    /** where the second and third kept columns start, and the kept widths for the edge shadows */
    stickyStyle(): Record<string, string>|undefined {
      if (!this.sticky.count && !this.stickyMenu) {
        return undefined;
      }
      const style: Record<string, string> = {};
      if (this.sticky.count) {
        style['--fwde-stick-width'] = `${this.sticky.width}px`;
      }
      if (this.stickyMenu) {
        style['--fwde-stick-menu'] = `${this.stickyMenu}px`;
      }
      this.sticky.lefts.slice(1).forEach((left, i) => {
        style[`--fwde-stick-${i + 2}`] = `${left}px`;
      });
      return style;
    },
  },
  mounted() {
    window.addEventListener('resize', this.measure);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      const scroller = this.$refs.scroller as HTMLElement;
      this.observer.observe(scroller);
      if (scroller.firstElementChild) {
        this.observer.observe(scroller.firstElementChild);
      }
    }
    this.measure();
  },
  updated() {
    this.measure();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.measure);
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  methods: {
    /** scrolling changes only the shadows, never the widths */
    measureEdges() {
      const scroller = this.$refs.scroller as HTMLElement|undefined;
      if (!scroller) {
        return;
      }
      const next = scrollEdges(scroller.scrollLeft, scroller.clientWidth, scroller.scrollWidth);
      if (next.left !== this.edges.left || next.right !== this.edges.right) {
        this.edges = next;
      }
    },
    /**
     * the keyboard's focus is seen: the browser brings a control into the box, but may leave it
     * under the columns that stay in view. Not for the mouse, a click would miss a moved control,
     * nor for the row menu, whose open list closes when the table scrolls.
     */
    showFocused(event: FocusEvent) {
      const control = event.target as HTMLElement;
      const cell = control.closest<HTMLElement>('th, td');
      if (!cell || cell.classList.contains('fwde-table__menu')
        || !control.matches(':focus-visible') || getComputedStyle(cell).position === 'sticky') {
        return;
      }
      const scroller = this.$refs.scroller as HTMLElement;
      const left = scroller.getBoundingClientRect().left + scroller.clientLeft;
      scroller.scrollLeft += Math.round(focusShift(control.getBoundingClientRect(), {
        left: left + this.sticky.width,
        right: left + scroller.clientWidth - this.stickyMenu,
      }));
    },
    /**
     * the columns' widths, from the first row of values (each cell is its column; a total row still
     * to come has one cell for all dimensions)
     */
    columnWidths(scroller: HTMLElement): (name: string) => number[] {
      const row = scroller.querySelector('tbody tr:not(.fwde-table__total)');
      const cells = row ? Array.from(row.children) as HTMLElement[] : [];
      return (name) => cells.filter((cell) => cell.classList.contains(name))
        .map((cell) => cell.getBoundingClientRect().width);
    },
    /**
     * which dimension columns stay in view, and whether the row menu does
     *
     * @param hidden how much wider the table is than its box
     * @param blank the empty space right of a number in its cell
     */
    measureSticky(
      widths: (name: string) => number[],
      boxWidth: number,
      hidden: number,
      blank: number,
    ) {
      const numbers = widths('fwde-table__number');
      const menu = widths('fwde-table__menu').reduce((sum, width) => sum + width, 0);
      // the widest number column, or the last one with the row menu after it at the table's end
      const room = Math.max(0, ...numbers, numbers.length ? numbers[numbers.length - 1] + menu : 0);
      const dimensions = widths('fwde-table__dimension');
      const next = stickyColumns(dimensions, room, boxWidth, hidden > 1);
      if (JSON.stringify(next) !== JSON.stringify(this.sticky)) {
        this.sticky = next;
      }
      this.stickyMenu = menuStays({
        kept: next.width,
        dimensions: dimensions.reduce((sum, width) => sum + width, 0),
        numbers,
        menu,
        blank,
      }, boxWidth, hidden) ? menu : 0;
    },
    measure() {
      const scroller = this.$refs.scroller as HTMLElement|undefined;
      if (!scroller) {
        return;
      }
      this.measureEdges();
      const widths = this.columnWidths(scroller);
      const hidden = scroller.scrollWidth - scroller.clientWidth;
      const layout: TableLayout = {
        overflow: hidden > 1,
        width: scroller.clientWidth,
        dimensions: Math.round(widths('fwde-table__dimension').reduce((sum, width) => sum + width, 0)),
        number: Math.round(widths('fwde-table__number')[0] || 0),
      };
      const number = scroller.querySelector('tbody .fwde-table__number');
      const blank = number ? parseFloat(getComputedStyle(number).paddingRight) || 0 : 0;
      this.measureSticky(widths, layout.width, hidden, blank);
      // the table's own width and its columns' too: new rows at their natural width may overflow a
      // box that the shrunk table overflowed already; while it overflows its classes as well, since
      // what it tried last may have changed no width
      const key = [
        layout.overflow, layout.width, scroller.scrollWidth, layout.dimensions, layout.number,
        layout.overflow ? scroller.firstElementChild?.className : '',
      ].join('|');
      if (key !== this.reported) {
        this.reported = key;
        this.$emit('layout', layout);
      }
    },
  },
});
</script>
