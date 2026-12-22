<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<!-- Comparing in the setup: the chosen comparisons and the way to Matomo's own selectors -->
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
          :title="comparison.title"
        >{{ comparison.title }}</span>
        <button
          type="button"
          class="fwde-chosen__remove"
          :aria-label="translate('FeinwerkDataExploration_RemoveMetric', comparison.title)"
          :title="translate('FeinwerkDataExploration_RemoveMetric', comparison.title)"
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
        :title="how(kind)"
        @click="add(kind)"
      >
        <span
          class="icon-add"
          aria-hidden="true"
        />
        {{ translate(kind === 'segment' ? 'General_Segment' : 'General_Period') }}
      </button>
    </div>
    <p
      v-if="!chosen.length"
      class="fwde-comparesetup__how"
    >{{ kinds.map(how).join(' ') }}</p>
  </section>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { ComparisonsStoreInstance, MatomoUrl, translate } from 'CoreHome';
import { StoreComparison } from './comparison';
import {
  blockGone, ChosenComparison, chosenComparisons, CompareKind, focusIsFree, focusIsNowhere,
  forgetWayBack, openedSelector, openSelector, rememberWayBack, savedSegments, selectorOpener,
  takeWayBack, WayBack,
} from './compareSetup';
import { NARROW_PAGE_QUERY } from './labels';
import { matchesMedia } from './mediaQuery';

export default defineComponent({
  props: {
    /** Matomo's comparison lists, the page's own segment and period first */
    segments: { type: Array as PropType<StoreComparison[]>, required: true },
    periods: { type: Array as PropType<StoreComparison[]>, required: true },
    /** the table's columns now and at most */
    columns: { type: Number, default: 0 },
    maxColumns: { type: Number, default: 0 },
    /** the setup was opened (narrow screens show it closed at first) */
    setupOpen: { type: Boolean, default: false },
  },
  emits: ['remove-period'],
  data() {
    return {
      /** the selectors this page has (a page opened without Matomo's header has none) */
      kinds: [] as CompareKind[],
      saved: 'some' as ReturnType<typeof savedSegments>,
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
  },
  methods: {
    translate,
    /** what to do in Matomo's selector once it is open */
    how(kind: CompareKind): string {
      if (kind === 'period') {
        return translate('FeinwerkDataExploration_ComparePeriodHow');
      }
      if (this.saved === 'none-create') {
        return translate(
          'FeinwerkDataExploration_CompareNoSegmentsCreate',
          translate('SegmentEditor_AddNewSegment'),
        );
      }
      return translate(this.saved === 'none'
        ? 'FeinwerkDataExploration_CompareNoSegments'
        : 'FeinwerkDataExploration_CompareSegmentHow');
    },
    /**
     * After Matomo has drawn the page again: on to the next comparison in the list, or to the
     * button that adds one. On wide screens an added one leaves the page at its top, at the list.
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
      if ((way.removed < 0 && !way.setupOpen) || !root.querySelectorAll || !focusIsFree()) {
        return;
      }
      const chips = root.querySelectorAll<HTMLElement>('.fwde-chosen__remove');
      const adds = root.querySelectorAll<HTMLElement>('.fwde-comparesetup__add');
      const target = way.removed >= 0 && chips.length
        ? chips[Math.min(way.removed, chips.length - 1)]
        : adds[Math.max(this.kinds.indexOf(way.kind), 0)];
      if (target) {
        target.focus();
      }
    },
    add(kind: CompareKind) {
      this.remember(-1, kind);
      openSelector(kind);
    },
    remember(removed: number, kind: CompareKind) {
      const setupOpen = this.setupOpen && matchesMedia(NARROW_PAGE_QUERY);
      rememberWayBack({ removed, kind, setupOpen }, MatomoUrl.hashParsed.value);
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
