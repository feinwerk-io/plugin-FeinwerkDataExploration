<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<!-- A row beside the table's own rows (total, others): its values, or how to get them -->
<template>
  <tr tabindex="-1">
    <td
      v-for="column in layout.dimensionColumns"
      :key="column.key"
      :class="{
        label: true,
        'fwde-table__label': true,
        'fwde-table__dimension': true,
        'fwde-table__dimension-last': column.key === layout.lastDimension,
        'fwde-table__dimension--fit': layout.fitting.includes(column.key),
      }"
    >{{ column.key === 'label' ? label : '' }}</td>
    <template v-if="values && state === 'done'">
      <td
        v-for="column in layout.metricColumns"
        :key="column.key"
        class="fwde-table__number fwde-table__metric"
        v-bind="layout.mark(column.key, values)"
      >{{ layout.format(column.key, values[column.key]) }}</td>
    </template>
    <td
      v-else
      class="fwde-table__others-action"
      :colspan="layout.metricColumns.length"
    >
      <span
        v-if="state === 'loading'"
        class="fwde-table__others-loading"
      >{{ translate('General_LoadingData') }}</span>
      <template v-else>
        <span
          v-if="state === 'failed'"
          class="fwde-table__others-failed"
        >{{ translate('FeinwerkDataExploration_NotCalculated') }}</span>
        <button
          type="button"
          class="fwde-button fwde-table__others-calculate"
          :aria-label="`${label}: ${action}`"
          @click="calculate()"
        >{{ action }}</button>
      </template>
    </td>
    <td class="fwde-table__menu" />
  </tr>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { OthersState } from './types';

export interface SummaryLayout {
  dimensionColumns: { key: string }[];
  metricColumns: { key: string }[];
  /** the key of the last dimension column */
  lastDimension: string;
  /** the dimension columns only as wide as their values */
  fitting: string[];
  /** a metric's value as text ('' for none) */
  format: (metric: string, value: number|null|undefined) => string;
  /** the attributes of a value that rests on few visits */
  mark: (metric: string, row: Record<string, unknown>) => { class?: string, title?: string };
}

export default defineComponent({
  props: {
    label: { type: String, required: true },
    /** the table's columns and formats */
    layout: { type: Object as PropType<SummaryLayout>, required: true },
    values: { type: Object as PropType<Record<string, number|null>|null>, default: null },
    state: { type: String as PropType<OthersState>, required: true },
  },
  emits: ['calculate'],
  data() {
    return {
      /** the button was pressed: it goes, and with it the focus */
      pressed: false,
    };
  },
  computed: {
    action(): string {
      return translate(this.state === 'failed'
        ? 'FeinwerkDataExploration_TryAgain'
        : 'FeinwerkDataExploration_OthersCalculate');
    },
  },
  watch: {
    state(state: OthersState) {
      if (!this.pressed || state === 'loading') {
        return;
      }
      this.pressed = false;
      this.$nextTick(() => {
        const { activeElement } = document;
        if (!activeElement || activeElement === document.body) {
          const row = this.$el as HTMLElement;
          // the calculation can take long: a user who has scrolled on stays there
          (row.querySelector<HTMLElement>('button') || row).focus({ preventScroll: true });
        }
      });
    },
  },
  methods: {
    translate,
    calculate() {
      this.pressed = true;
      this.$emit('calculate');
    },
  },
});
</script>
