<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<!-- Example questions as links, for the time before the first exploration is saved -->
<template>
  <p
    v-if="questions.length"
    class="fwde-examples"
  >
    <span class="fwde-examples__title">
      {{ translate('FeinwerkDataExploration_Examples') }}
    </span>
    <button
      v-for="question in questions"
      :key="question.key"
      type="button"
      class="fwde-examples__link"
      :aria-current="isShown(question.setup, state) ? 'true' : undefined"
      @click="$emit('open', question.setup)"
    >{{ translate(`FeinwerkDataExploration_${question.key}`) }}</button>
  </p>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { Catalog, ExplorationState } from './types';
import { Example, examples, isShown } from './examples';

export default defineComponent({
  props: {
    catalog: { type: Object as PropType<Catalog>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    /** Matomo's comparison is on: the page shows no pivot then */
    comparing: { type: Boolean, default: false },
  },
  emits: ['open'],
  computed: {
    questions(): Example[] {
      return examples(this.catalog, this.comparing);
    },
  },
  methods: { translate, isShown },
});
</script>
