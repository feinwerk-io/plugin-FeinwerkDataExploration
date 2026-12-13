<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The values of a dimension cell: its own value, or in a phone's joined column every dimension of
  the row: the first on a line of its own, the others below it in the secondary text colour,
  joined with dots as the chart joins them.
-->
<template>
  <CellValue
    v-if="keys.length === 1"
    :value="shown(keys[0])"
    :full="isFull(keys[0])"
    :cut-end="cutEnds.includes(keys[0])"
  />
  <template v-else>
    <span class="fwde-table__first"><CellValue
      :value="shown(keys[0])"
      :full="isFull(keys[0])"
      :cut-end="cutEnds.includes(keys[0])"
    /></span>
    <span class="fwde-table__second"><template
      v-for="(key, k) in keys.slice(1)"
      :key="key"
    ><CellValue
      :value="shown(key)"
      :full="isFull(key)"
      :cut-end="cutEnds.includes(key)"
      :dot="k < keys.length - 2"
    /><template v-if="k < keys.length - 2">{{ ' ' }}</template></template></span>
  </template>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import CellValue from './CellValue.vue';
import { withoutHost } from './urlHost';
import { valueCellKey } from './valueCut';

export default defineComponent({
  components: { CellValue },
  props: {
    row: { type: Object as PropType<Record<string, unknown>>, required: true },
    /** the keys of the values the cell shows: its own, or every dimension of the row */
    keys: { type: Array as PropType<string[]>, required: true },
    /** the keys of the row's dimensions, which name an opened value (valueCellKey) */
    valueKeys: { type: Array as PropType<string[]>, required: true },
    /** every value whole (full values switch) */
    fullValues: { type: Boolean, default: false },
    /** values opened with a tap, by valueCellKey */
    opened: { type: Object as PropType<Record<string, boolean>>, default: () => ({}) },
    /** the host all values of a URL dimension share, by key: the cell shows the paths */
    hosts: { type: Object as PropType<Record<string, string>>, default: () => ({}) },
    /** the keys whose long values are shortened at their end (on a phone: all but URLs) */
    cutEnds: { type: Array as PropType<string[]>, default: () => [] },
  },
  methods: {
    shown(key: string): unknown {
      return withoutHost(this.row[key], this.hosts[key]);
    },
    isFull(key: string): boolean {
      return this.fullValues || !!this.opened[valueCellKey(this.row, this.valueKeys, key)];
    },
  },
});
</script>
