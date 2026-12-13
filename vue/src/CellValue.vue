<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  One dimension value in a table cell: shortened in the middle by the stylesheet (or at its end),
  or whole (full values, or opened with a tap) with break chances after "/" and before "?" and
  "&". A dot that follows it sits inside it, glued to its last character, so no line starts with
  a dot.
-->
<template>
  <span
    v-if="full"
    :class="{ 'fwde-fullvalue': true, 'fwde-fullvalue--long': long }"
  ><template
    v-for="(part, p) in shownParts[0]"
    :key="p"
  ><wbr v-if="p > 0">{{ part }}</template><span
    v-if="dot"
    class="fwde-table__glue"
  >{{ shownParts[1] }}<span
    class="fwde-table__join"
  >{{ JOIN_DOT }}</span></span></span>
  <span
    v-else
    :class="{ 'fwde-ellipsis': true, 'fwde-ellipsis--long': long }"
  >
    <span class="fwde-ellipsis__head">{{ headTail[0] }}</span>
    <span class="fwde-ellipsis__tail">{{ headTail[1] }}<span
      v-if="dot"
      class="fwde-table__join"
    >{{ JOIN_DOT }}</span></span>
  </span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { headAndTail } from './cellBars';
import { glueLast, JOIN_DOT } from './joinedLabels';
import { breakParts } from './valueCut';

export default defineComponent({
  props: {
    value: { type: null, required: true },
    /** whole instead of shortened */
    full: { type: Boolean, default: false },
    /** a dot follows the value (in a phone's joined cell) */
    dot: { type: Boolean, default: false },
    /** shortened at its end: in a narrow column the end of a title says less than its start */
    cutEnd: { type: Boolean, default: false },
  },
  data() {
    return { JOIN_DOT };
  },
  computed: {
    headTail(): [string, string] {
      return this.long && this.cutEnd
        ? [String(this.value), '']
        : headAndTail(String(this.value));
    },
    /** a long value (with a tail) may shrink when the table runs out of room; a short one never */
    long(): boolean {
      return headAndTail(String(this.value))[1] !== '';
    },
    /**
     * the value's parts with a break chance between them (a short value whole), and the last
     * character of a long one when a dot follows (a short value stays on one line anyway)
     */
    shownParts(): [string[], string] {
      const text = String(this.value);
      const parts = this.long ? breakParts(text) : [text];
      return this.dot && this.long ? glueLast(parts) : [parts, ''];
    },
  },
});
</script>
