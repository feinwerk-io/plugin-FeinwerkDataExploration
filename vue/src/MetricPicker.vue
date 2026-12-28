<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-picker">
    <!-- the chosen metrics first, in the table's column order -->
    <ul
      class="fwde-chosen"
      :aria-label="translate('FeinwerkDataExploration_ChosenMetrics')"
    >
      <li
        v-for="(id, index) in state.metrics"
        :key="id"
        class="fwde-chip fwde-chip--metric"
      >
        <span
          class="fwde-chosen__label"
          :title="titleText(metricName(id))"
        >{{ metricName(id) }}</span>
        <button
          v-if="state.metrics.length > 1"
          type="button"
          class="fwde-chosen__remove"
          :aria-label="translate('FeinwerkDataExploration_RemoveMetric', metricName(id))"
          :title="titleText(translate('FeinwerkDataExploration_RemoveMetric', metricName(id)))"
          @click="remove(id, index)"
        >×</button>
      </li>
    </ul>
    <!-- always in the page, so screen readers announce the note when it appears -->
    <p
      :id="limitId"
      class="fwde-chosen__limit"
      role="status"
    >{{ limitNote }}</p>
    <SearchableList
      :items="items"
      :selected="state.metrics"
      :multiple="true"
      :search-label="translate('FeinwerkDataExploration_SearchMetrics')"
      @toggle="toggle"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import SearchableList, { ListItem } from './SearchableList.vue';
import { Catalog, ExplorationState } from './types';
import { metricReasons } from './availability';
import { LIVE_LIMITS, SetupLimits } from './setupLimits';
import { titleText } from './tooltip';

const GROUP_KEYS: Record<string, string> = {
  visits: 'FeinwerkDataExploration_MetricGroupVisits',
  goals: 'FeinwerkDataExploration_MetricGroupGoals',
  ecommerce: 'Goals_Ecommerce',
  actions: 'FeinwerkDataExploration_MetricGroupActions',
};
const SCOPE_GROUPS: Record<string, string> = { visit: 'visits', goal: 'goals', action: 'actions' };
/** the list's order: each goal's own heading follows "Goals" */
const GROUP_ORDER = ['visits', 'goals', 'goal', 'ecommerce', 'actions'];
/** the metrics of all goals together: the list says so */
const ALL_GOALS_METRICS = ['nb_conversions', 'conversion_rate', 'revenue'];
/** a counter for the ids of each picker's limit note */
let pickers = 0;

export default defineComponent({
  components: { SearchableList },
  props: {
    catalog: { type: Object as PropType<Catalog>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    actionScope: { type: Boolean, required: true },
    /** metrics an archived result leaves out (they stay chosen, the list says so) */
    leftOut: { type: Array as PropType<string[]>, default: () => [] },
    /** how much the setup offers (more with fast data) */
    limits: { type: Object as PropType<SetupLimits>, default: () => LIVE_LIMITS },
  },
  emits: ['change'],
  data() {
    pickers += 1;
    return {
      limitId: `fwde-chosen-limit-${pickers}`,
      /** the position of a chip removed by its ×: the focus goes to the × now there */
      refocusAt: -1,
    };
  },
  watch: {
    'state.metrics': function metricsChanged() {
      if (this.refocusAt < 0) {
        return;
      }
      const at = this.refocusAt;
      this.refocusAt = -1;
      this.$nextTick(() => this.focusChip(at));
    },
  },
  computed: {
    /** every metric is taken: the other metrics cannot be chosen, the note says so once */
    atLimit(): boolean {
      return this.state.metrics.length >= this.limits.metrics;
    },
    limitNote(): string {
      const { length } = this.state.metrics;
      const limit = this.limits.metrics;
      if (length > limit) {
        return this.limits.unsure ? ''
          : translate('FeinwerkDataExploration_MetricLimitOver', String(limit), String(length));
      }
      return this.atLimit
        ? translate('FeinwerkDataExploration_MetricLimitNote', String(limit)) : '';
    },
    items(): ListItem[] {
      const reasons = metricReasons(this.state, this.catalog, this.limits.metrics);
      const entries = this.catalog.metrics.map((m, index) => {
        const group = m.group || SCOPE_GROUPS[m.scope];
        let label = this.actionScope && m.nameInActionScope ? m.nameInActionScope : m.name;
        let heading = translate(GROUP_KEYS[group]);
        let rank = GROUP_ORDER.indexOf(group);
        if (m.idGoal) {
          // a goal's metric is named "<goal name>: <column>" (MetricDefinition::label): the goal
          // becomes the heading, the search finds it there too
          const cut = m.name.lastIndexOf(': ');
          heading = translate('FeinwerkDataExploration_MetricGroupGoal', m.name.substring(0, cut));
          label = m.name.substring(cut + 2);
          rank = GROUP_ORDER.indexOf('goal');
        } else if (ALL_GOALS_METRICS.includes(m.id)) {
          label = translate('FeinwerkDataExploration_MetricAllGoals', label);
        }
        const item: ListItem = {
          key: m.id,
          label,
          group: heading,
          reason: reasons[m.id],
          // the limit is said once above the list, not under each metric (its tooltip keeps it)
          quietReason: reasons[m.id] === 'FeinwerkDataExploration_ReasonMaxMetrics',
          describedBy: reasons[m.id] === 'FeinwerkDataExploration_ReasonMaxMetrics'
            ? this.limitId : undefined,
          description: m.description,
        };
        if (this.leftOut.includes(m.id)) {
          item.note = translate('FeinwerkDataExploration_ArchivedLeftOutMetric');
        }
        return { rank, index, item };
      });
      return entries.sort((a, b) => a.rank - b.rank || a.index - b.index).map((e) => e.item);
    },
  },
  methods: {
    titleText,
    translate,
    /** a chip's name: the metric as the table heads its column */
    metricName(id: string): string {
      const metric = this.catalog.metrics.find((m) => m.id === id);
      if (!metric) {
        return id;
      }
      return this.actionScope && metric.nameInActionScope ? metric.nameInActionScope : metric.name;
    },
    /** a chip's ×: the metric goes, the focus stays among the chips (the button itself is gone) */
    remove(id: string, index: number) {
      this.refocusAt = index;
      this.toggle(id);
    },
    /** the × at this position or the last one; with one metric left (no ×) the metric search */
    focusChip(index: number) {
      const buttons = (this.$el as HTMLElement).querySelectorAll<HTMLElement>('.fwde-chosen__remove');
      const button = buttons[Math.min(index, buttons.length - 1)];
      if (button) {
        button.focus();
        return;
      }
      // the list's search field (its other inputs are the metrics' checkboxes)
      const search = (this.$el as HTMLElement)
        .querySelector<HTMLElement>('.fwde-list input:not(.fwde-list__input)');
      if (search) {
        search.focus();
      }
    },
    toggle(id: string) {
      const metrics = this.state.metrics.includes(id)
        ? this.state.metrics.filter((m) => m !== id)
        : [...this.state.metrics, id];
      if (metrics.length) {
        this.$emit('change', metrics);
      }
    },
  },
});
</script>
