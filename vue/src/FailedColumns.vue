<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The compared columns that could not be calculated, in one box: each different message once, with
  the columns it is about and a "Try again" for each, and one button for all of them.
-->
<template>
  <Alert severity="warning">
    <div class="fwde-failed">
      <div
        v-for="group in groups"
        :key="group.message"
        class="fwde-failed__group"
      >
        <div
          :id="messageId(group)"
          class="fwde-failed__message"
        >{{ translate(group.columns.length > 1
          ? 'FeinwerkDataExploration_ColumnsNotCalculated'
          : 'FeinwerkDataExploration_ColumnNotCalculated', group.message) }}</div>
        <button
          v-if="offersShorter(group)"
          type="button"
          class="fwde-alert-link fwde-shorter"
          @click="$emit('shorter')"
        >{{ shorter }}</button>
        <ul class="fwde-failed__list">
          <li
            v-for="column in group.columns"
            :key="column.n"
          >
            <!-- out of sight while its column is asked for: the focus can stay on the button -->
            <span :id="`fwde-column-name-${column.n}`">{{ column.name }}</span>{{ ' ' }}<button
              v-if="column.retry"
              type="button"
              class="fwde-alert-link fwde-retry-column"
              :class="{ 'fwde-visually-hidden': isAsked(column) }"
              :data-column="column.n"
              :aria-disabled="isAsked(column) || undefined"
              :aria-describedby="`fwde-column-name-${column.n} ${messageId(group)}`"
              @click="$emit('retry', column.n)"
            >{{ translate('FeinwerkDataExploration_TryAgain') }}</button>
            <span
              v-if="isAsked(column)"
              class="fwde-failed__state"
            >{{ stateText(column.n === calculating) }}</span>
          </li>
        </ul>
      </div>
      <button
        v-if="again.length > 1"
        type="button"
        class="fwde-alert-link fwde-retry-all"
        :aria-disabled="again.every(isAsked) || undefined"
        :aria-describedby="groups.length === 1 ? messageId(groups[0]) : undefined"
        @click="retryAll"
      >{{ translate('FeinwerkDataExploration_TryAllAgain') }}</button>
      <!-- said once for all that are asked for, not again with every line -->
      <span
        class="fwde-visually-hidden"
        role="status"
      >{{ asked.length ? stateText(calculating !== null) : '' }}</span>
    </div>
  </Alert>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Alert, translate } from 'CoreHome';

export interface FailedColumn {
  /** the column's place in the table */
  n: number;
  /** as the table calls it */
  name: string;
  message: string;
  /** it may be asked for again */
  retry: boolean;
}

interface FailedGroup {
  message: string;
  columns: FailedColumn[];
}

export default defineComponent({
  components: { Alert },
  props: {
    columns: { type: Array as PropType<FailedColumn[]>, required: true },
    /** the button that loads a shorter period, '' where that is not offered */
    shorter: { type: String, default: '' },
    /** the column that needed too long, whose message has that button */
    slow: { type: Number as PropType<number|null>, default: null },
    /** the columns asked for again: one is being calculated, the others wait */
    asked: { type: Array as PropType<number[]>, default: () => [] },
    /** null while all of them wait for the table */
    calculating: { type: Number as PropType<number|null>, default: null },
  },
  emits: ['retry', 'shorter'],
  computed: {
    /** the columns by their message, in the order of the table */
    groups(): FailedGroup[] {
      const messages = Array.from(new Set(this.columns.map((column) => column.message)));
      return messages.map((message) => ({
        message,
        columns: this.columns.filter((column) => column.message === message),
      }));
    },
    again(): FailedColumn[] {
      return this.columns.filter((column) => column.retry);
    },
  },
  methods: {
    translate,
    messageId(group: FailedGroup): string {
      return `fwde-columns-message-${group.columns[0].n}`;
    },
    offersShorter(group: FailedGroup): boolean {
      return !!this.shorter && group.columns.some((column) => column.n === this.slow);
    },
    stateText(calculating: boolean): string {
      return translate(calculating ? 'FeinwerkDataExploration_ColumnCalculating'
        : 'FeinwerkDataExploration_ColumnWaiting');
    },
    isAsked(column: FailedColumn): boolean {
      return this.asked.includes(column.n);
    },
    /** the page asks for them one after another */
    retryAll() {
      this.again.forEach((column) => this.$emit('retry', column.n));
    },
  },
});
</script>
