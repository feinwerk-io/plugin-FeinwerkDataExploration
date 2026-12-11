<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The text of a dimension heading: its name, or on a phone the joined column's two lines (the
  first dimension, then the others), each followed by the host its URLs share where the cells show
  the paths. On a phone a host may break after "." and "-"; on wider tables it stays on one line
  (a browser breaks at <wbr> even where the text may not wrap).
-->
<template>
  <span :class="{ 'fwde-table__heading--wraps': wraps }"><span
    :class="{ 'fwde-table__first': second !== '' }"
  >{{ label }}</span><span
    v-if="host"
    class="fwde-table__host"
  ><template
    v-for="(part, p) in parts(host)"
    :key="p"
  ><wbr v-if="p > 0">{{ part }}</template></span><template
    v-if="second"
  ><span class="fwde-table__second">{{ second }}</span><span
    v-if="secondHost"
    class="fwde-table__host"
  ><template
    v-for="(part, p) in parts(secondHost)"
    :key="p"
  ><wbr v-if="p > 0">{{ part }}</template></span></template></span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { hostParts } from './urlHost';

export default defineComponent({
  props: {
    /** the dimension's name, or the joined column's first line */
    label: { type: String, required: true },
    /** the joined column's second line (the other dimensions' names), '' for one dimension */
    second: { type: String, default: '' },
    /** the host under the first line ('' for none) */
    host: { type: String, default: '' },
    /** the host under the second line ('' for none) */
    secondHost: { type: String, default: '' },
    /** whether a host may break (a table as narrow as a phone's) */
    wraps: { type: Boolean, default: false },
  },
  methods: {
    parts(host: string): string[] {
      return this.wraps ? hostParts(host) : [host];
    },
  },
});
</script>
