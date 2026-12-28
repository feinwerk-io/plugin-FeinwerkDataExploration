<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The warning for missing raw data: one box with one sentence, or while comparing an intro and a
  line per period that lacks days, the link to the report's figures where that has more days (and
  why they did not come when they were asked for), the button that cuts every period alike, and on
  its own line the website's first day with data.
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
      <div
        v-if="hasReport && reportError"
        class="fwde-rawcoverage__failed"
        role="alert"
      >{{ translate('FeinwerkDataExploration_RawCoverageReportFailed', reportError) }}</div>
      <div
        v-if="hasReport || cut"
        class="fwde-period-links"
      >
        <button
          v-if="hasReport"
          type="button"
          class="fwde-alert-link fwde-rawcoverage__report"
          @click="$emit('report')"
        >{{ translate('FeinwerkDataExploration_RawCoverageShowReport') }}</button>
        <button
          v-if="cut"
          type="button"
          class="fwde-alert-link fwde-rawcoverage__cut"
          :title="cut.title || undefined"
          @click="$emit('cut')"
        >{{ cut.label }}</button>
      </div>
    </Alert>
    <p
      v-if="warning.beforeData"
      class="fwde-rawcoverage__before"
    >{{ warning.beforeData }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Alert, translate } from 'CoreHome';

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
    /** the saved exploration's report has more of the period's days than the raw data */
    hasReport: { type: Boolean, default: false },
    /** why the report's figures did not come when they were asked for ('' when they were not) */
    reportError: { type: String, default: '' },
  },
  emits: ['cut', 'report'],
  setup() {
    return { translate };
  },
});
</script>
