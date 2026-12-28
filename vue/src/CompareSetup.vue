<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<!--
  Comparing in the setup: the chosen comparisons, the saved segments to tick and the way to Matomo's
  calendar
-->
<template>
  <section
    v-if="chosen.length || kinds.length"
    class="fwde-section fwde-comparesetup"
  >
    <h3 class="fwde-section__title">
      {{ translate('FeinwerkDataExploration_Compare') }}
      <span
        v-if="columns > 1"
        class="fwde-section__count"
      >{{ translate('FeinwerkDataExploration_CompareColumns', columns, maxColumns) }}</span>
    </h3>
    <ul
      v-if="chosen.length"
      class="fwde-chosen"
      :aria-label="translate('General_Comparisons')"
    >
      <li
        v-for="(comparison, place) in chosen"
        :key="`${comparison.kind}-${comparison.index}`"
        class="fwde-chip fwde-chip--metric"
      >
        <span
          :class="icon(comparison.kind)"
          aria-hidden="true"
        />
        <span
          class="fwde-chosen__label"
          :title="titleText(comparison.title)"
        >{{ comparison.title }}</span>
        <button
          type="button"
          class="fwde-chosen__remove"
          :aria-label="translate('FeinwerkDataExploration_RemoveMetric', comparison.title)"
          :title="titleText(translate('FeinwerkDataExploration_RemoveMetric', comparison.title))"
          @click="remove(comparison, place)"
        >×</button>
      </li>
    </ul>
    <div class="fwde-comparesetup__adds">
      <button
        v-for="kind in kinds"
        :key="kind"
        type="button"
        class="fwde-button fwde-comparesetup__add"
        :title="how(kind) || undefined"
        :aria-expanded="opensList(kind) ? listed.length > 0 : undefined"
        @click="add(kind)"
      >
        <span
          :class="changesPeriod(kind) ? 'icon-calendar' : 'icon-add'"
          aria-hidden="true"
        />
        {{ addLabel(kind) }}
      </button>
    </div>
    <div
      v-if="listed.length"
      ref="list"
      class="fwde-picker__panel fwde-comparesetup__segments"
      role="group"
      :aria-label="translate('FeinwerkDataExploration_Compare')"
    >
      <p
        v-if="full"
        id="fwde-comparesetup-limit"
        class="fwde-comparesetup__limit"
      >{{ translate('FeinwerkDataExploration_CompareFull') }}</p>
      <SearchableList
        :items="items"
        :selected="ticked"
        :multiple="true"
        :searchable="listed.length > SHORT_LIST"
        :search-label="translate('FeinwerkDataExploration_SearchSegments')"
        @toggle="toggleSegment"
        @close="closeSegments"
      />
    </div>
    <p
      v-if="!chosen.length && hint"
      class="fwde-comparesetup__how"
    >{{ hint }}</p>
  </section>
</template>

<script lang="ts">
import { defineComponent, markRaw, PropType } from 'vue';
import { ComparisonsStoreInstance, MatomoUrl, translate } from 'CoreHome';
import { StoreComparison } from './comparison';
import {
  atSegmentLimit, blockGone, ChosenComparison, chosenComparisons, CompareKind, focusIsFree,
  focusIsNowhere, forgetWayBack, listedSegments, openedSelector, openSelector, placeOfSegment,
  rememberWayBack, savedSegments, selectorOpener, takeWayBack, WayBack,
} from './compareSetup';
import { NARROW_PAGE_QUERY } from './labels';
import { SHORT_LIST, showList } from './lists';
import { matchesMedia } from './mediaQuery';
import SearchableList, { ListItem } from './SearchableList.vue';
import { titleText } from './tooltip';

export default defineComponent({
  components: { SearchableList },
  props: {
    /** Matomo's comparison lists, the page's own segment and period first */
    segments: { type: Array as PropType<StoreComparison[]>, required: true },
    periods: { type: Array as PropType<StoreComparison[]>, required: true },
    /** the table's columns now and at most */
    columns: { type: Number, default: 0 },
    maxColumns: { type: Number, default: 0 },
    /** the setup was opened (narrow screens show it closed at first) */
    setupOpen: { type: Boolean, default: false },
    /** what stands above the block is there: until then it may still be pushed down */
    settled: { type: Boolean, default: true },
  },
  emits: ['remove-period'],
  data() {
    return {
      /** the selectors this page has (a page opened without Matomo's header has none) */
      kinds: [] as CompareKind[],
      saved: 'some' as ReturnType<typeof savedSegments>,
      /** the open list of saved segments, by their definition; empty while it is closed */
      listed: [] as ListItem[],
      SHORT_LIST,
      /**
       * where the way back has put the focus, while the block may still move: the element, its
       * place in the window if it has to keep it, and how far the page was scrolled then
       */
      returned: null as { to: HTMLElement, top?: number, scrolled: number }|null,
    };
  },
  mounted() {
    this.kinds = (['segment', 'period'] as CompareKind[]).filter((kind) => selectorOpener(kind));
    this.saved = savedSegments();
    const way = takeWayBack(MatomoUrl.hashParsed.value);
    if (way) {
      this.$nextTick(() => this.goOn(way));
    }
  },
  beforeUnmount() {
    blockGone(MatomoUrl.hashParsed.value);
  },
  watch: {
    /** a focus the way back has put here follows the block down */
    settled: {
      flush: 'post',
      handler(settled: boolean) {
        const { returned } = this;
        this.returned = null;
        if (!settled || !returned || returned.to !== document.activeElement) {
          return;
        }
        if (returned.top === undefined) {
          returned.to.scrollIntoView({ block: 'nearest' });
        } else if (window.scrollY === returned.scrolled) {
          // the user has not scrolled since
          this.keepAt(returned.to, returned.top);
        }
      },
    },
    /** "Show result": what comes now does not come from the block */
    setupOpen(open: boolean) {
      if (!open) {
        forgetWayBack();
      }
    },
  },
  computed: {
    chosen(): ChosenComparison[] {
      return chosenComparisons(this.segments, this.periods, translate('General_Unknown'));
    },
    /** why the block lists no segments; the calendar explains itself */
    hint(): string {
      return this.kinds.includes('segment') ? this.how('segment') : '';
    },
    /** no place for another segment (a column in every period), in the table or in Matomo */
    full(): boolean {
      const more = Math.max(this.periods.length, 1);
      return (this.maxColumns > 0 && this.columns + more > this.maxColumns)
        || atSegmentLimit(this.segments.length);
    },
    /** the saved segments; at the limit only the compared ones can be changed */
    items(): ListItem[] {
      return this.listed.map((item) => (this.full && !this.ticked.includes(item.key)
        ? {
          ...item,
          reason: 'FeinwerkDataExploration_CompareFull',
          quietReason: true,
          describedBy: 'fwde-comparesetup-limit',
        }
        : item));
    },
    /** the listed segments that are compared */
    ticked(): string[] {
      return this.listed.map((item) => item.key)
        .filter((definition) => placeOfSegment(definition, this.segments) > 0);
    },
  },
  methods: {
    titleText,
    translate,
    /** what to do once Matomo's selector is open; the block's own list needs no words */
    how(kind: CompareKind): string {
      if (kind === 'period') {
        return translate('FeinwerkDataExploration_ComparePeriodHow');
      }
      if (this.saved === 'some') {
        return '';
      }
      if (this.saved === 'none-create') {
        return translate(
          'FeinwerkDataExploration_CompareNoSegmentsCreate',
          translate('SegmentEditor_AddNewSegment'),
        );
      }
      return translate('FeinwerkDataExploration_CompareNoSegments');
    },
    /** Matomo's calendar compares with one period: another choice there takes the place of it */
    changesPeriod(kind: CompareKind): boolean {
      return kind === 'period' && this.periods.length > 1;
    },
    addLabel(kind: CompareKind): string {
      if (kind === 'segment') {
        return translate('General_Segment');
      }
      return translate(this.changesPeriod(kind)
        ? 'FeinwerkDataExploration_ComparePeriodChange' : 'General_Period');
    },
    /**
     * After Matomo has drawn the page again: on to the next comparison in the list, or to the
     * button that adds one; a segment ticked in the block's list opens that list again. One added
     * in Matomo's selector leaves a wide page at its top, where that selector is.
     * A user who has opened a selector again meanwhile goes on there, and comes back afterwards;
     * one that merely stayed open while a comparison was removed does not count.
     */
    goOn(way: WayBack) {
      const choosing = openedSelector();
      if (choosing && (way.removed < 0 || !focusIsNowhere())) {
        this.remember(-1, choosing);
        return;
      }
      const root = this.$el as HTMLElement;
      const elsewhere = way.removed < 0 && !way.setupOpen && way.listed === undefined;
      if (elsewhere || !root.querySelectorAll || !focusIsFree()) {
        return;
      }
      const adds = root.querySelectorAll<HTMLElement>('.fwde-comparesetup__add');
      if (way.listed !== undefined && this.openList()) {
        // one taken out may have no room now: the button that opened the list takes the focus
        this.$nextTick(() => {
          const input = this.listedInput(way.listed as string);
          if (input) {
            this.backTo(input, way.top);
          } else {
            this.backTo(adds[this.kinds.indexOf('segment')]);
          }
        });
        return;
      }
      const chips = root.querySelectorAll<HTMLElement>('.fwde-chosen__remove');
      this.backTo(way.removed >= 0 && chips.length
        ? chips[Math.min(way.removed, chips.length - 1)]
        : adds[Math.max(this.kinds.indexOf(way.kind), 0)]);
    },
    /** the focus back on a control, with top at the place in the window it had before */
    backTo(target: HTMLElement|undefined, top?: number) {
      if (!target) {
        return;
      }
      target.focus();
      if (top !== undefined) {
        this.keepAt(target, top);
      }
      this.returned = this.settled
        ? null : { to: markRaw(target), top, scrolled: window.scrollY };
    },
    /** scrolls the page so that the element stands there: the mouse is still over it */
    keepAt(target: HTMLElement, top: number) {
      window.scrollBy(0, target.getBoundingClientRect().top - top);
      const missing = target.getBoundingClientRect().top - top;
      if (missing >= 1 && this.holdPage(missing)) {
        window.scrollBy(0, missing);
      }
    },
    /**
     * While the result loads the page is shorter than it was, too short to be scrolled that far:
     * it keeps that much room below, which the result then fills.
     */
    holdPage(missing: number): boolean {
      const page = (this.$el as HTMLElement).closest<HTMLElement>('.fwde-page');
      if (!page) {
        return false;
      }
      const end = document.documentElement.scrollHeight + missing;
      const start = page.getBoundingClientRect().top + window.scrollY;
      page.style.minHeight = `${Math.ceil(end - start)}px`;
      return true;
    },
    /** the checkbox of a listed segment, if it can be ticked */
    listedInput(definition: string): HTMLElement|undefined {
      const inputs = (this.$el as HTMLElement).querySelectorAll<HTMLInputElement>('.fwde-list__input');
      return Array.from(inputs)
        .find((input) => input.getAttribute('data-key') === definition && !input.disabled);
    },
    /** the segments open in the block (Matomo's own selector is no part of it) */
    opensList(kind: CompareKind): boolean {
      return kind === 'segment' && this.saved === 'some';
    },
    add(kind: CompareKind) {
      const open = this.listed.length > 0;
      this.listed = [];
      if (kind === 'segment') {
        if (open) {
          return;
        }
        if (this.openList()) {
          this.$nextTick(() => showList(this.$refs.list));
          return;
        }
      }
      this.remember(-1, kind);
      openSelector(kind);
    },
    /** the saved segments to tick; false while there is none to list */
    openList(): boolean {
      // the page's own segment has nothing to be compared with
      this.listed = listedSegments()
        .filter(({ definition }) => placeOfSegment(definition, this.segments) !== 0)
        .map(({ definition, name }) => ({
          key: definition, label: name, group: '', reason: null,
        }));
      return this.listed.length > 0;
    },
    /** a tick compares the segment, another one takes it out again */
    toggleSegment(definition: string) {
      const index = placeOfSegment(definition, this.segments);
      const input = this.listedInput(definition);
      const top = input ? input.getBoundingClientRect().top : -1;
      // chosen by keyboard it may be out of the window: then the focus brings it in
      this.remember(-1, 'segment', definition, top >= 0 && top < window.innerHeight ? top : undefined);
      if (index > 0) {
        ComparisonsStoreInstance.removeSegmentComparison(index);
      } else {
        ComparisonsStoreInstance.addSegmentComparison({ segment: definition });
      }
    },
    /** Escape in the list: close it, the focus back on its button */
    closeSegments() {
      this.listed = [];
      this.$nextTick(() => {
        const at = this.kinds.indexOf('segment');
        const root = this.$el as HTMLElement;
        const button = root.querySelectorAll<HTMLElement>('.fwde-comparesetup__add')[at];
        if (button) {
          button.focus();
        }
      });
    },
    remember(removed: number, kind: CompareKind, listed?: string, top?: number) {
      const setupOpen = this.setupOpen && matchesMedia(NARROW_PAGE_QUERY);
      rememberWayBack({
        removed, kind, setupOpen, listed, top,
      }, MatomoUrl.hashParsed.value);
    },
    icon(kind: CompareKind): string {
      return kind === 'segment' ? 'icon-segment' : 'icon-calendar';
    },
    remove({ kind, index }: ChosenComparison, place: number) {
      this.remember(place, kind);
      if (kind === 'segment') {
        ComparisonsStoreInstance.removeSegmentComparison(index);
      } else {
        this.$emit('remove-period', index);
      }
    },
  },
});
</script>
