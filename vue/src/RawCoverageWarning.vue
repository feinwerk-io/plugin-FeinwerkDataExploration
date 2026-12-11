<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The warning for missing raw data: one box with one sentence, or while comparing an intro and a
  line per period that lacks days, the button that cuts every period alike, and on its own line the
  website's first day with data.
-->
<template>
  <div
    v-if="warning.intro || warning.beforeData"
    class="fwde-rawcoverage"
  >
    <Alert
      v-if="warning.intro"
      severity="warning"
    >
      <div class="fwde-rawcoverage__intro">{{ warning.intro }}</div>
      <ul
        v-if="warning.lines.length"
        class="fwde-rawcoverage__lines browser-default"
      >
        <li
          v-for="line in warning.lines"
          :key="line"
        >{{ line }}</li>
      </ul>
      <button
        v-if="cut"
        type="button"
        class="fwde-alert-link fwde-rawcoverage__cut"
        :title="cut.title || undefined"
        @click="$emit('cut')"
      >{{ cut.label }}</button>
    </Alert>
    <p
      v-if="warning.beforeData"
      class="fwde-rawcoverage__before"
    >{{ warning.beforeData }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Alert } from 'CoreHome';

export default defineComponent({
  components: { Alert },
  props: {
    warning: {
      type: Object as PropType<{ intro: string, lines: string[], beforeData: string|null }>,
      required: true,
    },
    /**
     * the button that cuts every affected period by the same days, null when no cut keeps a day:
     * its label names the cut, its title the new periods
     */
    cut: { type: Object as PropType<{ label: string, title: string }|null>, default: null },
  },
  emits: ['cut'],
});
</script>
