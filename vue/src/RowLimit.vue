<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <!-- the row limit at the foot of the result, as Matomo's report footer has it -->
  <label class="fwde-rowlimit">
    <span>{{ translate('FeinwerkDataExploration_Rows') }}</span>
    <select
      class="browser-default fwde-select"
      :value="String(limit)"
      @change="onChange"
    >
      <option
        v-for="option in options"
        :key="option"
        :value="String(option)"
      >{{ option }}</option>
    </select>
  </label>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { LIMIT_OPTIONS } from './state';

export default defineComponent({
  props: {
    /** the rows the exploration asks for */
    limit: { type: Number, required: true },
    /** the instance's largest row limit (setting) */
    maxRows: { type: Number, required: true },
  },
  emits: ['limit'],
  computed: {
    options(): number[] {
      return LIMIT_OPTIONS.filter((option) => option <= this.maxRows);
    },
  },
  methods: {
    translate,
    onChange(event: Event) {
      this.$emit('limit', Number((event.target as HTMLSelectElement).value));
    },
  },
});
</script>
