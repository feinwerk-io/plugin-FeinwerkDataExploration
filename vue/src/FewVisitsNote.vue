<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  What grey values in a table mean, with a link that adds the number of visits as a column where the
  table lacks it (pointing at a value names it too, but only with a mouse)
-->
<template>
  <p
    class="fwde-table__overcount fwde-table__few-note"
    tabindex="-1"
  >
    {{ translate('FeinwerkDataExploration_FewVisitsNote', String(FEW_VISITS)) }}
    <button
      v-if="visitsToAdd"
      type="button"
      class="fwde-table__few-add"
      @click="add"
    >{{ translate('FeinwerkDataExploration_FewVisitsAdd', visitsToAdd) }}</button>
  </p>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { translate } from 'CoreHome';
import { FEW_VISITS } from './fewVisits';

export default defineComponent({
  props: {
    /** the metric's name in this table; '' where it is there already or does not fit */
    visitsToAdd: { type: String, default: '' },
  },
  emits: ['add'],
  data() {
    return { FEW_VISITS };
  },
  watch: {
    /** the link goes once the metric is chosen: a focus on it stays on the line */
    visitsToAdd(name: string) {
      const root = this.$el as HTMLElement;
      if (!name && root.contains(document.activeElement)) {
        root.focus({ preventScroll: true });
      }
    },
  },
  methods: {
    translate,
    add() {
      this.$emit('add');
    },
  },
});
</script>
