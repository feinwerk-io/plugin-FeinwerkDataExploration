<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-savedialog">
    <button
      ref="toggle"
      type="button"
      class="fwde-button fwde-savedialog__toggle"
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :disabled="!!blocked"
      :title="blocked || undefined"
      @click="toggle"
    >
      {{ translate('General_Save') }}
    </button>
    <SidePanel
      :open="open"
      :title="translate('FeinwerkDataExploration_SaveExploration')"
      :close-label="translate('General_Close')"
      size="narrow"
      scope-class="fwde-page fwde-savepanel"
      @update:open="onPanel"
    >
      <form
        id="fwde-savedialog-form"
        class="fwde-savedialog__form"
        @submit.prevent="save(!canChange || !!historyLostFrom)"
      >
        <p
          v-if="current && !current.canEdit"
          class="fwde-savedialog__note"
        >{{ translate('FeinwerkDataExploration_SavedNotYours', ownerName(current.owner)) }}</p>
        <label
          class="fwde-field__label"
          for="fwde-savedialog-name"
        >{{ translate('FeinwerkDataExploration_SavedName') }}</label>
        <input
          id="fwde-savedialog-name"
          ref="name"
          v-model="name"
          type="text"
          class="browser-default fwde-input"
          maxlength="100"
          required
        >
        <div
          v-if="metrics.length"
          class="fwde-savedialog__kind"
        >
          <div class="fwde-field__label">{{ translate('FeinwerkDataExploration_SaveAs') }}</div>
          <SegmentedSwitch
            :options="kindOptions"
            :model-value="saveAs"
            :label="translate('FeinwerkDataExploration_SaveAs')"
            @update:model-value="saveAs = $event"
          />
        </div>
        <div
          v-if="saveAs === 'kpi'"
          class="fwde-savedialog__card"
        >
          <label
            class="fwde-field__label"
            for="fwde-savedialog-kpimetric"
          >{{ translate('FeinwerkDataExploration_KpiMetric') }}</label>
          <select
            id="fwde-savedialog-kpimetric"
            v-model="card.metric"
            class="browser-default fwde-select"
          >
            <option
              v-for="metric in metrics"
              :key="metric.id"
              :value="metric.id"
            >{{ metric.name }}</option>
          </select>
          <label
            class="fwde-field__label"
            for="fwde-savedialog-kpicompare"
          >{{ translate('FeinwerkDataExploration_KpiCompare') }}</label>
          <select
            id="fwde-savedialog-kpicompare"
            v-model="card.compare"
            class="browser-default fwde-select"
            aria-describedby="fwde-savedialog-kpicompare-help"
          >
            <option
              v-for="option in compareOptions"
              :key="option.value"
              :value="option.value"
            >{{ option.label }}</option>
          </select>
          <!-- a choice is one short line, on a phone too: what it means for other periods -->
          <p
            v-if="card.compare !== 'none'"
            id="fwde-savedialog-kpicompare-help"
            class="fwde-savedialog__help"
          >{{ compareHelp }}</p>
          <div class="fwde-field__label">{{ translate('FeinwerkDataExploration_KpiLine') }}</div>
          <SegmentedSwitch
            :options="lineOptions"
            :model-value="String(card.line)"
            :label="translate('FeinwerkDataExploration_KpiLine')"
            @update:model-value="card.line = Number($event)"
          />
          <div class="fwde-field__label">{{ translate('FeinwerkDataExploration_KpiChange') }}</div>
          <SegmentedSwitch
            :options="changeOptions"
            :model-value="card.change"
            :label="translate('FeinwerkDataExploration_KpiChange')"
            @update:model-value="card.change = $event"
          />
        </div>
        <div
          v-if="menuSections.length && saveAs !== 'kpi'"
          class="fwde-savedialog__place"
        >
          <label
            class="fwde-field__label"
            for="fwde-savedialog-menu"
          >{{ translate('FeinwerkDataExploration_ShowInMenu') }}</label>
          <select
            id="fwde-savedialog-menu"
            v-model="menu"
            class="browser-default fwde-select fwde-savedialog__menu"
          >
            <option value="">{{ translate('FeinwerkDataExploration_MenuNone') }}</option>
            <option
              v-for="section in menuSections"
              :key="section.id"
              :value="section.id"
            >{{ section.name }}</option>
          </select>
          <!-- a report leaves unique visitors out of long periods: the daily sum adds up -->
          <div
            v-if="dailySum && menu"
            class="fwde-savedialog__dailysum"
            role="note"
          >
            {{ translate(
              'FeinwerkDataExploration_SaveDailySumHint', dailySum.replaces, dailySum.name,
            ) }}
            <button
              type="button"
              class="fwde-button fwde-savedialog__dailysum-add"
              :disabled="busy"
              @click="addDailySum"
            >{{ translate('FeinwerkDataExploration_SaveDailySumAdd', dailySum.name) }}</button>
          </div>
        </div>
        <fieldset class="fwde-savedialog__visibility">
          <legend class="fwde-field__label">
            {{ translate('FeinwerkDataExploration_SavedVisibility') }}
          </legend>
          <label class="fwde-savedialog__option">
            <input
              v-model="shared"
              type="radio"
              name="fwde-savedialog-shared"
              :value="false"
            >
            <span class="fwde-list__label">{{
              translate('FeinwerkDataExploration_VisibilityPrivate') }}</span>
          </label>
          <label
            class="fwde-savedialog__option"
            :class="{ 'fwde-savedialog__option--disabled': !canShare }"
          >
            <input
              v-model="shared"
              type="radio"
              name="fwde-savedialog-shared"
              :value="true"
              :disabled="!canShare"
            >
            <span class="fwde-list__label">{{
              translate('FeinwerkDataExploration_VisibilityShared') }}</span>
          </label>
          <p
            v-if="!canShare"
            class="fwde-savedialog__note"
          >{{ translate('FeinwerkDataExploration_SavedShareNeedsWrite') }}</p>
        </fieldset>
        <!-- two rarer choices, folded: open when one of them is set -->
        <button
          type="button"
          class="fwde-savedialog__more"
          aria-controls="fwde-savedialog-more"
          :aria-expanded="moreOpen ? 'true' : 'false'"
          @click="moreOpen = !moreOpen"
        >
          <span
            class="fwde-savedialog__more-mark"
            aria-hidden="true"
          >{{ moreOpen ? '▾' : '▸' }}</span>
          {{ translate(showSegments
            ? 'FeinwerkDataExploration_SaveMoreOptionsSegments'
            : 'FeinwerkDataExploration_SaveMoreOptions') }}
        </button>
        <div
          v-show="moreOpen"
          id="fwde-savedialog-more"
          class="fwde-savedialog__morebody"
        >
          <!-- what the report says, which campaign it belongs to: shown with the exploration, in
               Manage explorations and as the report's help text -->
          <label
            class="fwde-field__label"
            for="fwde-savedialog-description"
          >{{ translate('FeinwerkDataExploration_SavedDescription') }}</label>
          <textarea
            id="fwde-savedialog-description"
            v-model="description"
            class="browser-default fwde-input fwde-savedialog__description"
            rows="3"
            :maxlength="maxDescription"
            aria-describedby="fwde-savedialog-description-help"
          />
          <p
            id="fwde-savedialog-description-help"
            class="fwde-savedialog__help"
          >{{
            translate('FeinwerkDataExploration_SavedDescriptionHelp', String(maxDescription))
          }}</p>
          <!-- archived for the website's pre-processed segments too: an admin's choice -->
          <div
            v-if="showSegments"
            class="fwde-savedialog__segments"
          >
            <template v-if="segmentChoice && segmentChoice.canChoose">
              <label
                class="fwde-savedialog__option"
                :class="{ 'fwde-savedialog__option--disabled': segmentsOff }"
              >
                <input
                  id="fwde-savedialog-segments"
                  v-model="archiveSegments"
                  type="checkbox"
                  :disabled="segmentsOff"
                  aria-describedby="fwde-savedialog-segments-help"
                >
                <span class="fwde-list__label">{{
                  translate('FeinwerkDataExploration_ArchiveSegments') }}</span>
              </label>
              <p
                id="fwde-savedialog-segments-help"
                class="fwde-savedialog__help fwde-savedialog__segments-help"
              >{{ segmentsHelp }}</p>
            </template>
            <p
              v-else
              class="fwde-savedialog__help"
            >{{ translate('FeinwerkDataExploration_ArchiveSegmentsChosen') }}</p>
          </div>
        </div>
        <p
          v-if="error"
          class="fwde-savedialog__error"
          role="alert"
        >{{ error }}</p>
        <div
          v-if="canChange"
          class="fwde-savedialog__delete"
        >
          <button
            v-if="!confirmDelete"
            ref="deleteAsk"
            type="button"
            class="fwde-button fwde-savedialog__deleteask"
            :disabled="busy"
            @click="askDelete(true)"
          >{{ translate('General_Delete') }}</button>
          <template v-else>
            <span class="fwde-savedialog__question">{{ translate(current && current.shared
              ? 'FeinwerkDataExploration_ManageSharedConfirm'
              : 'FeinwerkDataExploration_SavedDeleteConfirm', currentName) }}</span>
            <span
              v-if="current && savedKind(current) !== 'funnel'"
              class="fwde-savedialog__deletehint"
            >{{ translate('FeinwerkDataExploration_DeleteAlsoRemoves') }}</span>
            <!-- the safe choice first and focused, so Enter never deletes by accident -->
            <button
              ref="deleteNo"
              type="button"
              class="fwde-button fwde-savedialog__deleteno"
              @click="askDelete(false)"
            >{{ translate('General_Cancel') }}</button>
            <button
              type="button"
              class="fwde-button fwde-savedialog__deleteyes"
              :disabled="busy"
              @click="$emit('delete')"
            >{{ translate('General_Delete') }}</button>
          </template>
        </div>
        <div
          v-if="canChange && historyLostFrom"
          class="alert alert-warning fwde-savedialog__history"
          role="note"
        >{{ translate('FeinwerkDataExploration_ArchiveHistoryLost', historyLostFrom) }}</div>
      </form>
      <template #footer>
        <button
          type="button"
          class="btn btn-outline fwde-savedialog__cancel"
          @click="close()"
        >{{ translate('General_Cancel') }}</button>
        <template v-if="canChange">
          <!-- a change that restarts the history: "Save as new" is the default -->
          <button
            :type="historyLostFrom ? 'submit' : 'button'"
            :form="historyLostFrom ? 'fwde-savedialog-form' : undefined"
            :class="historyLostFrom ? 'btn fwci-primary' : 'btn btn-outline'"
            class="fwde-savedialog__asnew"
            :disabled="busy"
            @click="historyLostFrom ? undefined : save(true)"
          >{{ translate('FeinwerkDataExploration_SaveAsNew') }}</button>
          <button
            :type="historyLostFrom ? 'button' : 'submit'"
            :form="historyLostFrom ? undefined : 'fwde-savedialog-form'"
            :class="historyLostFrom ? 'btn btn-outline' : 'btn fwci-primary'"
            class="fwde-savedialog__changes"
            :disabled="busy"
            @click="historyLostFrom ? save(false) : undefined"
          >{{ translate('FeinwerkDataExploration_SaveChanges') }}</button>
        </template>
        <button
          v-else
          type="submit"
          form="fwde-savedialog-form"
          class="btn fwci-primary fwde-savedialog__new"
          :disabled="busy"
        >{{ translate('General_Save') }}</button>
      </template>
    </SidePanel>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { MenuSection, SavedExploration, SegmentChoice } from './api';
import { DailySumOffer } from './dailySum';
import {
  cardDefaults, CardSettings, dialogDefaults, MAX_DESCRIPTION, savedKind, segmentsInShort,
} from './saved';
import SidePanel from './SidePanel.vue';
import ownerName from './ownerName';
import SegmentedSwitch, { SegmentedOption } from './SegmentedSwitch.vue';

export default defineComponent({
  components: { SidePanel, SegmentedSwitch },
  props: {
    current: { type: Object as PropType<SavedExploration|null>, default: null },
    /** the name a new exploration gets suggested (the result title) */
    suggestedName: { type: String, required: true },
    /** at least write access: may share with the website's users */
    canShare: { type: Boolean, default: false },
    busy: { type: Boolean, default: false },
    error: { type: String, default: '' },
    /** Matomo's sections a saved exploration can show in as a report; none: no choice (funnels) */
    menuSections: { type: Array as PropType<MenuSection[]>, default: () => [] },
    /** the exploration's metrics with their names: with them it can be saved as a KPI card too */
    metrics: { type: Array as PropType<{ id: string, name: string }[]>, default: () => [] },
    /**
     * an archived exploration whose change starts its history again, where raw data is deleted:
     * the first day that can be rebuilt; empty otherwise
     */
    historyLostFrom: { type: String, default: '' },
    /**
     * unique visitors without their daily sum: the panel offers to add it once the exploration
     * gets a menu place (its report leaves unique visitors out of long periods); null: no offer
     */
    dailySum: { type: Object as PropType<DailySumOffer|null>, default: null },
    /** archiving for the website's pre-processed segments: who may choose it, and its work */
    segmentChoice: { type: Object as PropType<SegmentChoice|null>, default: null },
    /** Matomo archives a table with these metrics and filters (archiveShape archivable) */
    archivable: { type: Boolean, default: true },
    /** why there is nothing to save: this Matomo can never answer the setup ('' when it can) */
    blocked: { type: String, default: '' },
    /** it is not archived because only the fast data answers it */
    fastOnly: { type: Boolean, default: false },
  },
  emits: ['save', 'delete', 'open', 'add-daily-sum'],
  data() {
    return {
      open: false,
      name: '',
      shared: false,
      menu: '',
      archiveSegments: false,
      /** archived for segments as opened: the choice can be taken back and restored */
      hadSegments: false,
      description: '',
      maxDescription: MAX_DESCRIPTION,
      /** Description and the segment choice, folded under "More options" */
      moreOpen: false,
      confirmDelete: false,
      /** an exploration or a KPI card */
      saveAs: 'table' as 'table'|'kpi',
      card: {
        metric: '', compare: 'average4', line: 7, change: 'percent',
      } as CardSettings,
      /**
       * the name the panel suggested last; while the name is still it, it follows the kind and
       * the card's metric
       */
      autoName: '',
    };
  },
  computed: {
    /**
     * the choice to archive for the website's pre-processed segments: an admin's choice, which
     * others see when it is set; left out where the website has no such segments, unless the
     * exploration has it (so it can be taken back)
     */
    showSegments(): boolean {
      const choice = this.segmentChoice;
      if (!choice || !choice.offered || this.saveAs === 'kpi') {
        return false;
      }
      if (choice.canChoose) {
        return choice.count > 0 || this.hadSegments;
      }
      return this.archiveSegments && this.archivable;
    },
    currentName(): string {
      return this.current ? this.current.name : '';
    },
    /** "Save changes" keeps the kind: a table never turns into a card or back (then: a new save) */
    canChange(): boolean {
      if (!this.current || !this.current.canEdit) {
        return false;
      }
      return !this.metrics.length || savedKind(this.current) === this.saveAs;
    },
    /** nothing to archive it for (a saved choice can still be taken back) */
    segmentsOff(): boolean {
      return !this.hadSegments
        && (!this.archivable || !this.segmentChoice || this.segmentChoice.count === 0);
    },
    segmentsHelp(): string {
      const choice = this.segmentChoice;
      if (!this.archivable) {
        return translate(this.fastOnly
          ? 'FeinwerkDataExploration_ArchiveSegmentsFast'
          : 'FeinwerkDataExploration_ArchiveSegmentsNotArchived');
      }
      return !choice || choice.count === 0
        ? translate('FeinwerkDataExploration_ArchiveSegmentsNone')
        : translate('FeinwerkDataExploration_ArchiveSegmentsWork', segmentsInShort(choice));
    },
    kindOptions(): SegmentedOption[] {
      return [
        { value: 'table', label: translate('FeinwerkDataExploration_SaveAsExploration') },
        { value: 'kpi', label: translate('FeinwerkDataExploration_SaveAsKpiCard') },
      ];
    },
    compareHelp(): string {
      const help: Record<string, string> = {
        average4: 'FeinwerkDataExploration_KpiCompareAverage4Help',
        weekday: 'FeinwerkDataExploration_KpiCompareWeekdayHelp',
      };
      return [help[this.card.compare], 'FeinwerkDataExploration_KpiCompareRange']
        .filter(Boolean).map((key) => translate(key)).join(' ');
    },
    compareOptions(): { value: string, label: string }[] {
      return [
        { value: 'average4', label: translate('FeinwerkDataExploration_KpiCompareAverage4') },
        { value: 'weekday', label: translate('FeinwerkDataExploration_KpiCompareWeekday') },
        { value: 'previous', label: translate('FeinwerkDataExploration_KpiComparePrevious') },
        { value: 'none', label: translate('FeinwerkDataExploration_KpiCompareNone') },
      ];
    },
    lineOptions(): SegmentedOption[] {
      return [
        { value: '0', label: translate('FeinwerkDataExploration_KpiLineOff') },
        { value: '7', label: translate('FeinwerkDataExploration_KpiLine7') },
        { value: '30', label: translate('FeinwerkDataExploration_KpiLine30') },
      ];
    },
    changeOptions(): SegmentedOption[] {
      return [
        { value: 'percent', label: translate('FeinwerkDataExploration_KpiChangePercent') },
        { value: 'absolute', label: translate('FeinwerkDataExploration_KpiChangeAbsolute') },
      ];
    },
  },
  watch: {
    // a new card is named after its metric, a name the user typed stays
    saveAs() {
      this.suggestName();
    },
    'card.metric': function cardMetric() {
      this.suggestName();
    },
    // a finished save or delete closes the dialog
    busy(isBusy: boolean, wasBusy: boolean) {
      if (wasBusy && !isBusy && !this.error) {
        this.close();
      }
    },
  },
  methods: {
    translate,
    ownerName,
    toggle() {
      if (this.open) {
        this.close();
        return;
      }
      ({
        name: this.name, shared: this.shared, menu: this.menu, description: this.description,
      } = dialogDefaults(
        this.current,
        this.suggestedName,
        this.canShare,
      ));
      // a colleague's choice: an admin sees it and may keep it for the copy
      this.hadSegments = !!this.current && !!this.current.archiveSegments
        && (this.current.canEdit || !!this.segmentChoice?.canChoose);
      this.archiveSegments = this.hadSegments;
      ({ saveAs: this.saveAs, card: this.card } = cardDefaults(
        this.current,
        this.metrics.map((metric) => metric.id),
      ));
      // a saved exploration keeps its name; a new one starts with the suggestion
      this.autoName = this.current ? '' : this.name;
      this.moreOpen = this.description.trim() !== '' || this.archiveSegments;
      this.confirmDelete = false;
      this.open = true;
      this.$emit('open');
      this.$nextTick(() => {
        const input = this.$refs.name as HTMLInputElement|undefined;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    savedKind,
    /**
     * while the name is still the panel's suggestion: the card's metric for a KPI card, else the
     * result title
     */
    suggestName() {
      if (!this.open || this.name !== this.autoName) {
        return;
      }
      const metric = this.metrics.find((m) => m.id === this.card.metric);
      this.name = this.saveAs === 'kpi' && metric ? metric.name : this.suggestedName;
      this.autoName = this.name;
    },
    /** closes the panel; focus back on Save (also where a click does not focus a button) */
    close() {
      this.open = false;
      const toggle = this.$refs.toggle as HTMLElement|undefined;
      if (toggle) {
        toggle.focus();
      }
    },
    /**
     * Delete swaps for its confirmation and back; the focus goes along (it stays in the panel), to
     * the confirmation's Cancel, so Enter never deletes by accident
     */
    askDelete(ask: boolean) {
      this.confirmDelete = ask;
      this.$nextTick(() => {
        const target = this.$refs[ask ? 'deleteNo' : 'deleteAsk'] as HTMLElement|undefined;
        if (target) {
          target.focus();
        }
      });
    },
    /**
     * the daily sum is added; its offer then goes, so the focus moves to the name first (it would
     * fall out of the panel)
     */
    addDailySum() {
      this.$emit('add-daily-sum');
      const input = this.$refs.name as HTMLInputElement|undefined;
      if (input) {
        input.focus();
      }
    },
    /** the panel asks to close: Escape, the dimmed page or its close button */
    onPanel(isOpen: boolean) {
      if (!isOpen) {
        this.close();
      }
    },
    save(asNew: boolean) {
      if (this.name.trim() === '') {
        return;
      }
      const event: Record<string, unknown> = {
        name: this.name.trim(),
        shared: this.shared,
        asNew,
        menu: this.menuSections.length && this.saveAs !== 'kpi' ? this.menu : '',
        description: this.description.trim(),
      };
      if (this.saveAs === 'kpi') {
        event.card = { ...this.card };
      } else if (this.archiveSegments
        && (!asNew || (this.segmentChoice?.offered && this.segmentChoice.canChoose))) {
        // an admin's choice: others keep it on their own exploration, their copy starts without,
        // and so does one made where the panel does not show it
        event.archiveSegments = true;
      }
      this.$emit('save', event);
    },
  },
});
</script>
