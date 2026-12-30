<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-saved">
    <label
      class="fwde-field__label"
      for="fwde-saved-select"
    >{{ translate('FeinwerkDataExploration_SavedExplorations') }}</label>
    <div class="fwde-saved__row">
      <select
        id="fwde-saved-select"
        class="browser-default fwde-select fwde-saved__select"
        :value="current ? String(current.id) : ''"
        @change="onChange"
      >
        <option value="">{{ translate('FeinwerkDataExploration_NewExploration') }}</option>
        <optgroup
          v-if="groups.mine.length"
          :label="translate('FeinwerkDataExploration_MyExplorations')"
        >
          <option
            v-for="saved in groups.mine"
            :key="saved.id"
            :value="String(saved.id)"
          >{{ saved.shared
            ? translate('FeinwerkDataExploration_SavedShared', displayName(saved))
            : displayName(saved) }}</option>
        </optgroup>
        <optgroup
          v-if="groups.shared.length"
          :label="translate('FeinwerkDataExploration_SharedByOthers')"
        >
          <option
            v-for="saved in groups.shared"
            :key="saved.id"
            :value="String(saved.id)"
          >{{ ownedBy(saved) }}</option>
        </optgroup>
      </select>
      <div
        v-if="canCopy && copy && copyStore && current"
        class="fwde-saved__copy"
      >
        <component
          :is="copy.action"
          :action-form-data="{ idSaved: current.id }"
          :modal-store="copyStore"
          :is-action-visible="true"
          :is-action-enabled="true"
        />
        <component
          :is="copy.modal"
          :modal-store="copyStore"
        />
      </div>
    </div>
    <button
      v-if="showManage"
      type="button"
      class="fwde-saved__manage"
      aria-haspopup="dialog"
      :aria-expanded="managing ? 'true' : 'false'"
      @click="managing = true"
    >{{ translate('FeinwerkDataExploration_ManageExplorations') }}</button>
    <SidePanel
      v-if="showManage || managing"
      :open="managing"
      :title="translate('FeinwerkDataExploration_ManageExplorations')"
      :close-label="translate('General_Close')"
      scope-class="fwde-page fwde-managepanel"
      initial-focus="panel"
      @update:open="managing = $event"
    >
      <ManageSavedDialog
        :saved="saved"
        :remove="removeSaved"
        :place="placeSaved"
        :menu-sections="menuSections"
        :login="login"
        :segment-choice="segmentChoice"
        :choose-segments="chooseSegments"
        @deleted="$emit('deleted', $event)"
        @placed="$emit('changed', $event)"
        @open="openFromManage"
      />
    </SidePanel>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import * as CoreHome from 'CoreHome';
import {
  deleteSaved, errorText, MenuSection, SavedExploration, SegmentChoice, setSavedMenu,
  setSavedSegments,
} from './api';
import ManageSavedDialog from './ManageSavedDialog.vue';
import SidePanel from './SidePanel.vue';
import ownerName from './ownerName';
import {
  CopySupport, copySupport, groupSaved, manageGroups, savedKind,
} from './saved';

const { translate } = CoreHome;

export default defineComponent({
  components: { ManageSavedDialog, SidePanel },
  props: {
    saved: { type: Array as PropType<SavedExploration[]>, required: true },
    current: { type: Object as PropType<SavedExploration|null>, default: null },
    login: { type: String, required: true },
    /** write access on some website: Matomo's copy dialog lists only those */
    canCopy: { type: Boolean, default: false },
    /** Matomo's sections a saved exploration can show in as a report */
    menuSections: { type: Array as PropType<MenuSection[]>, default: () => [] },
    /** archiving for the website's pre-processed segments: who may choose it */
    segmentChoice: { type: Object as PropType<SegmentChoice|null>, default: null },
  },
  emits: ['open', 'deleted', 'changed'],
  data() {
    return { managing: false };
  },
  computed: {
    groups(): { mine: SavedExploration[], shared: SavedExploration[] } {
      return groupSaved(this.saved, this.login);
    },
    /** only while something can be managed: own ones, or shared ones an admin may change */
    showManage(): boolean {
      const { mine, others } = manageGroups(this.saved, this.login);
      return mine.length + others.length > 0;
    },
    /** null on Matomo before 5.14: no copy action */
    copy(): CopySupport | null {
      return copySupport(CoreHome as unknown as Record<string, unknown>);
    },
    copyStore(): unknown {
      return this.copy ? this.copy.buildStore(
        translate('FeinwerkDataExploration_SavedExplorationEntity'),
        { method: 'FeinwerkDataExploration.copySavedExploration' },
      ) : null;
    },
  },
  methods: {
    /** the manage dialog's delete, with Matomo's error text as the message */
    removeSaved(id: number): Promise<unknown> {
      return deleteSaved(id).catch((e) => {
        throw new Error(errorText(e));
      });
    },
    /** the manage dialog's menu place, with Matomo's error text as the message */
    placeSaved(id: number, menu: string): Promise<unknown> {
      return setSavedMenu(id, menu).catch((e) => {
        throw new Error(errorText(e));
      });
    },
    /** the manage dialog's choice for segments, with Matomo's error text as the message */
    chooseSegments(id: number, archive: boolean): Promise<unknown> {
      return setSavedSegments(id, archive).catch((e) => {
        throw new Error(errorText(e));
      });
    },
    translate,
    ownedBy(saved: SavedExploration): string {
      return translate('FeinwerkDataExploration_SavedBy', this.displayName(saved), ownerName(saved.owner));
    },
    /** funnels and KPI cards are named as such; tables by their name */
    displayName(saved: SavedExploration): string {
      const kind = savedKind(saved);
      if (kind === 'funnel') {
        return translate('FeinwerkDataExploration_SavedFunnel', saved.name);
      }
      return kind === 'kpi' ? translate('FeinwerkDataExploration_SavedKpiCard', saved.name) : saved.name;
    },
    onChange(event: Event) {
      const id = (event.target as HTMLSelectElement).value;
      this.$emit('open', this.saved.find((s) => String(s.id) === id) || null);
    },
    /** a name in the manage panel: the panel closes and the exploration opens as from the list */
    openFromManage(id: number) {
      this.managing = false;
      this.$emit('open', this.saved.find((s) => s.id === id) || null);
    },
  },
});
</script>
