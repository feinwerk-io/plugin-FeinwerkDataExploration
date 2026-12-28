<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Managing saved explorations: the user's own ones, private and shared (deleting from the save
  panel alone was impractical), and, for admins of the website, every one shared by others with
  its owner. One block per exploration: its name, a line with its kind, owner, how far back its
  report reaches (or why it covers only a short period) and its last change, then its menu place
  and Delete after confirming ("for everyone" when shared). Others' private explorations
  never appear here (the API never lists them), nor shared ones the user may not change. The server
  checks every delete (API::deleteSavedExploration). The delete call comes in as a prop (SavedPicker
  passes it), so this component imports nothing from api.ts.
-->
<template>
  <div class="fwde-manage">
    <p
      v-if="!groups.length"
      class="fwde-manage__empty"
    >{{ translate('FeinwerkDataExploration_ManageEmpty') }}</p>
    <section
      v-for="group in groups"
      :key="group.key"
      :class="['fwde-manage__group', `fwde-manage__${group.key}`]"
    >
      <h3 class="fwde-manage__heading">{{ translate(group.heading) }}</h3>
      <ul class="fwde-manage__list">
        <li
          v-for="item in group.items"
          :key="item.id"
          class="fwde-manage__item"
          :data-id="item.id"
        >
          <div class="fwde-manage__main">
            <!-- the name opens the exploration (the panel closes) -->
            <button
              type="button"
              class="fwde-manage__name"
              @click="$emit('open', item.id)"
            >{{ item.name }}</button>
            <span class="fwde-manage__meta">
              <span class="fwde-manage__kind">{{ kindText(item, group.key) }}</span>
              <span
                v-if="group.key === 'others'"
                class="fwde-manage__owner"
              >{{ translate('FeinwerkDataExploration_ManageBy', ownerName(item.owner)) }}</span>
              <span
                v-if="historyText(item)"
                :class="['fwde-manage__history',
                         { 'fwde-manage__history--short': isShort(item) }]"
              >{{ historyText(item) }}</span>
              <span class="fwde-manage__changed">{{ changedText(item) }}</span>
            </span>
            <!-- at most three lines in the list, the whole text as its title -->
            <span
              v-if="savedDescription(item)"
              class="fwde-manage__description"
              :title="savedDescription(item)"
            >{{ savedDescription(item) }}</span>
          </div>
          <div
            :class="['fwde-manage__controls',
                     { 'fwde-manage__controls--asks': confirming === item.id }]"
          >
            <!-- the question whether to delete it takes the line -->
            <template
              v-if="item.kind === 'table' && menuSections.length && confirming !== item.id"
            >
              <select
                v-if="item.canPlace && place"
                class="browser-default fwde-select fwde-manage__menu"
                :aria-label="translate('FeinwerkDataExploration_ShowInMenu')"
                :title="translate('FeinwerkDataExploration_ShowInMenu')"
                :value="item.menu || ''"
                :disabled="busy"
                @change="changePlace(item, $event)"
              >
                <option value="">{{ translate('FeinwerkDataExploration_MenuNone') }}</option>
                <option
                  v-for="section in menuSections"
                  :key="section.id"
                  :value="section.id"
                >{{ section.name }}</option>
              </select>
              <span
                v-else
                class="fwde-manage__place"
                :title="translate('FeinwerkDataExploration_ShowInMenu')"
              >{{ sectionName(item.menu) }}</span>
            </template>
            <template v-if="confirming === item.id">
              <span class="fwde-manage__confirm">
                {{ translate(item.shared
                  ? 'FeinwerkDataExploration_ManageSharedConfirm'
                  : 'FeinwerkDataExploration_SavedDeleteConfirm', item.name) }}
                <span
                  v-if="item.kind !== 'funnel'"
                  class="fwde-manage__deletehint"
                >{{ translate('FeinwerkDataExploration_DeleteAlsoRemoves') }}</span>
              </span>
              <span class="fwde-manage__confirm-buttons">
                <!-- the safe choice first and focused, so Enter never deletes by accident -->
                <button
                  type="button"
                  class="fwde-button fwde-manage__confirm-no"
                  :disabled="busy"
                  @click="ask(null, item.id)"
                >{{ translate('General_Cancel') }}</button>
                <button
                  type="button"
                  class="fwde-button fwde-manage__confirm-yes"
                  :disabled="busy"
                  @click="confirmDelete(item)"
                >{{ translate('General_Delete') }}</button>
              </span>
            </template>
            <button
              v-else-if="item.canDelete"
              type="button"
              class="fwde-button fwde-manage__delete"
              @click="ask(item.id, item.id)"
            >{{ translate('General_Delete') }}</button>
          </div>
        </li>
      </ul>
    </section>
    <p
      v-if="error"
      class="fwde-manage__error"
      role="alert"
    >{{ error }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Matomo, translate } from 'CoreHome';
import { MenuSection, SavedExploration } from './api';
import { formatDate, localDay } from './format';
import { manageGroups, savedDescription } from './saved';
import ownerName from './ownerName';

interface ManageGroup {
  key: 'mine'|'others';
  heading: string;
  items: SavedExploration[];
}

export default defineComponent({
  props: {
    saved: { type: Array as PropType<SavedExploration[]>, required: true },
    /** deletes one exploration; rejects with an Error whose message the dialog shows */
    remove: { type: Function as PropType<(id: number) => Promise<unknown>>, required: true },
    /** changes a shared exploration's menu place (admins of the website may as well) */
    place: {
      type: Function as PropType<(id: number, menu: string) => Promise<unknown>>,
      default: null,
    },
    menuSections: { type: Array as PropType<MenuSection[]>, default: () => [] },
    /** the user's login: their own explorations come first, under "My explorations" */
    login: { type: String, default: '' },
  },
  emits: ['deleted', 'placed', 'open'],
  data() {
    return {
      confirming: null as number|null,
      busy: false,
      error: '',
    };
  },
  computed: {
    /** the sections with something in them: mine, then the shared ones of others I may change */
    groups(): ManageGroup[] {
      const { mine, others } = manageGroups(this.saved, this.login);
      const groups: ManageGroup[] = [
        { key: 'mine', heading: 'FeinwerkDataExploration_MyExplorations', items: mine },
        { key: 'others', heading: 'FeinwerkDataExploration_SharedByOthers', items: others },
      ];
      return groups.filter((group) => group.items.length > 0);
    },
  },
  methods: {
    translate,
    ownerName,
    savedDescription,
    /** the kind; among my own ones also whether it is shared (all of the others' ones are) */
    kindText(item: SavedExploration, group: string): string {
      const kind = translate(this.kindKey(item));
      return group === 'mine' && item.shared
        ? translate('FeinwerkDataExploration_SavedShared', kind)
        : kind;
    },
    /** how far back a table's report reaches, or why it covers only a short period; '' else */
    historyText(item: SavedExploration): string {
      const { history } = item;
      if (!history) {
        return '';
      }
      const from = history.from ? formatDate(history.from, Matomo.language) : '';
      switch (history.state) {
        case 'archived':
          return from
            ? translate('FeinwerkDataExploration_ManageHistoryFrom', from)
            : translate('FeinwerkDataExploration_ManageHistoryArchived');
        case 'building':
          return from
            ? translate('FeinwerkDataExploration_ManageHistoryBuildingFrom', from)
            : translate('FeinwerkDataExploration_ManageHistoryBuilding');
        case 'cap':
          return translate('FeinwerkDataExploration_ManageHistoryCap', String(history.limit));
        case 'live':
          return translate('FeinwerkDataExploration_ManageHistoryLive');
        case 'fast':
          return translate('FeinwerkDataExploration_ManageHistoryFast');
        case 'off':
          return translate('FeinwerkDataExploration_ManageHistoryOff');
        default:
          return '';
      }
    },
    /** not archived and calculated live: its report covers only short periods */
    isShort(item: SavedExploration): boolean {
      return !!item.history && ['cap', 'live', 'off'].includes(item.history.state);
    },
    changedText(item: SavedExploration): string {
      return translate(
        'FeinwerkDataExploration_ManageChanged',
        // the API's time is UTC: the user's own day (a change at 00:30 in Berlin is that day)
        formatDate(localDay(item.updated), Matomo.language),
      );
    },
    kindKey(item: SavedExploration): string {
      if (item.kind === 'funnel') {
        return 'FeinwerkDataExploration_Funnel';
      }
      return item.kind === 'kpi'
        ? 'FeinwerkDataExploration_SaveAsKpiCard'
        : 'FeinwerkDataExploration_FreeFormTable';
    },
    /**
     * Shows or hides the confirmation of one row; the focus goes along (to the confirmation's
     * Cancel, so Enter never deletes by accident, or back to the row's "Delete"), so it never
     * falls out of the panel.
     */
    ask(confirming: number|null, id: number) {
      this.confirming = confirming;
      this.$nextTick(() => {
        const row = (this.$el as HTMLElement).querySelector(`[data-id="${id}"]`);
        const target = row ? row.querySelector<HTMLElement>(confirming === null
          ? '.fwde-manage__delete'
          : '.fwde-manage__confirm-no') : null;
        if (target) {
          target.focus();
        }
      });
    },
    sectionName(menu: string|null|undefined): string {
      const section = this.menuSections.find((s) => s.id === menu);
      return section ? section.name : translate('FeinwerkDataExploration_MenuNone');
    },
    changePlace(item: SavedExploration, event: Event) {
      const menu = (event.target as HTMLSelectElement).value;
      this.busy = true;
      this.error = '';
      this.place(item.id, menu).then(() => {
        this.$emit('placed', item.id);
      }).catch((e: unknown) => {
        this.error = e instanceof Error ? e.message : String(e);
      }).finally(() => {
        this.busy = false;
      });
    },
    confirmDelete(item: SavedExploration) {
      this.busy = true;
      this.error = '';
      this.remove(item.id).then(() => {
        this.confirming = null;
        this.$emit('deleted', item.id);
      }).catch((e: unknown) => {
        this.error = e instanceof Error ? e.message : String(e);
      }).finally(() => {
        this.busy = false;
      });
    },
  },
});
</script>
