<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div
    class="fwde-picker fwde-dimlist"
    @keydown.esc="closeOpen"
  >
    <!-- the chosen dimensions in the order of the table's columns -->
    <ol class="fwde-dimlist__items">
      <li
        v-for="(id, index) in dimensions"
        :key="id"
        :class="['fwde-dimlist__item', { 'fwde-dimlist__item--fast': index === fastFrom }]"
      >
        <!-- in place of the line between this one and the one before -->
        <div
          v-if="index === fastFrom"
          class="fwde-dimlist__fast"
        >{{ translate('FeinwerkDataExploration_OnlyWithFastData') }}</div>
        <div class="fwde-dimlist__row">
          <button
            type="button"
            class="fwde-dimlist__name"
            :aria-expanded="openSlot === index ? 'true' : 'false'"
            :title="openSlot === index ? undefined : titleText(translate(
              'FeinwerkDataExploration_DimensionReplace',
              nameWithNote(id, index),
            ))"
            @click="toggle(index, $event)"
          >{{ nameOf(id) }}</button>
          <template v-if="dimensions.length > 1">
            <button
              type="button"
              class="fwde-dimlist__button fwde-dimlist__up"
              :disabled="index === 0"
              :aria-label="translate('FeinwerkDataExploration_DimensionUp', nameOf(id))"
              :title="titleText(translate('FeinwerkDataExploration_DimensionUp', nameOf(id)))"
              @click="move(index, -1)"
            >
              <span
                class="icon-chevron-up"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              class="fwde-dimlist__button fwde-dimlist__down"
              :disabled="index === dimensions.length - 1"
              :aria-label="translate('FeinwerkDataExploration_DimensionDown', nameOf(id))"
              :title="titleText(translate('FeinwerkDataExploration_DimensionDown', nameOf(id)))"
              @click="move(index, 1)"
            >
              <span
                class="icon-chevron-down"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              class="fwde-dimlist__button fwde-dimlist__remove"
              :aria-label="translate('FeinwerkDataExploration_RemoveMetric', nameOf(id))"
              :title="titleText(translate('FeinwerkDataExploration_RemoveMetric', nameOf(id)))"
              @click="remove(index)"
            >×</button>
          </template>
        </div>
        <div
          v-if="openSlot === index"
          class="fwde-picker__panel"
        >
          <p class="fwde-dimlist__replace">
            {{ translate('FeinwerkDataExploration_DimensionReplace', nameOf(id)) }}
          </p>
          <SearchableList
            :items="items(index)"
            :selected="[id]"
            :search-label="translate('FeinwerkDataExploration_SearchDimensions')"
            @toggle="choose(index, $event)"
            @close="close(index)"
          />
        </div>
      </li>
    </ol>
    <button
      v-if="!atLimit"
      type="button"
      class="fwde-button fwde-dimlist__add"
      :aria-expanded="isAdding ? 'true' : 'false'"
      @click="toggle(dimensions.length)"
    >
      <span
        class="icon-add"
        aria-hidden="true"
      />
      {{ translate('FeinwerkDataExploration_AddDimension') }}
    </button>
    <div
      v-if="isAdding"
      class="fwde-picker__panel"
    >
      <SearchableList
        :items="items(dimensions.length)"
        :selected="[]"
        :search-label="translate('FeinwerkDataExploration_SearchDimensions')"
        @toggle="choose(dimensions.length, $event)"
        @close="close(dimensions.length)"
      />
    </div>
    <!-- both always in the page, so screen readers announce what appears in them -->
    <p
      class="fwde-chosen__limit"
      role="status"
    >{{ limitNote }}</p>
    <p
      class="fwde-visually-hidden fwde-dimlist__status"
      role="status"
    >{{ moved }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import SearchableList, { ListItem } from './SearchableList.vue';
import { closeTooltip, titleText } from './tooltip';
import { Catalog, ExplorationState } from './types';
import { dimensionReasons } from './availability';
import { GROUP_KEYS } from './labels';
import { LIVE_LIMITS, SetupLimits } from './setupLimits';

export default defineComponent({
  components: { SearchableList },
  props: {
    catalog: { type: Object as PropType<Catalog>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    /** how much the setup offers (more with fast data) */
    limits: { type: Object as PropType<SetupLimits>, default: () => LIVE_LIMITS },
  },
  emits: ['change'],
  data() {
    return {
      /**
       * whose list is open: a dimension's (to replace it), or the one after the last (to add one);
       * the page opens it too ("Break down")
       */
      openSlot: null as number|null,
      /** the row and its buttons (the first usable one) that get the focus after the change */
      refocus: null as { row: number, buttons: string[] }|null,
      /** where a moved dimension stands now, for screen readers */
      moved: '',
    };
  },
  watch: {
    /** other dimensions, not merely another state with the same ones */
    order() {
      const { refocus } = this;
      if (refocus) {
        this.refocus = null;
        this.$nextTick(() => this.focusRow(refocus.row, refocus.buttons));
        return;
      }
      // changed elsewhere: an open list would stand for another place now
      this.openSlot = null;
      this.moved = '';
    },
  },
  computed: {
    dimensions(): string[] {
      return this.state.dimensions;
    },
    order(): string {
      return this.dimensions.join(',');
    },
    /** also over it: a link may have more than the setup offers now */
    atLimit(): boolean {
      return this.dimensions.length >= this.limits.dimensions;
    },
    limitNote(): string {
      const { length } = this.dimensions;
      const limit = this.limits.dimensions;
      if (length > limit) {
        return this.limits.unsure ? ''
          : translate('FeinwerkDataExploration_DimensionLimitOver', String(limit), String(length));
      }
      return this.atLimit
        ? translate('FeinwerkDataExploration_DimensionLimitNote', String(limit)) : '';
    },
    /** the first place in the list only fast data answers; -1 where the setup offers none */
    fastFrom(): number {
      return this.limits.dimensions > LIVE_LIMITS.dimensions ? LIVE_LIMITS.dimensions : -1;
    },
    isAdding(): boolean {
      return !this.atLimit && this.openSlot === this.dimensions.length;
    },
  },
  methods: {
    titleText,
    translate,
    nameOf(id: string): string {
      const dimension = this.catalog.dimensions.find((d) => d.id === id);
      return dimension ? dimension.name : id;
    },
    /** With the line's words, where only a button or a message is read out. */
    nameWithNote(id: string, index: number): string {
      const name = this.nameOf(id);
      return this.fastFrom >= 0 && index >= this.fastFrom
        ? `${name} (${translate('FeinwerkDataExploration_OnlyWithFastData')})` : name;
    },
    toggle(slot: number, click?: MouseEvent) {
      if (click && this.openSlot !== slot) {
        // it would cover the first line of the list, which says the same
        closeTooltip(click.currentTarget as HTMLElement);
      }
      this.openSlot = this.openSlot === slot ? null : slot;
    },
    /** Escape beside the open list, on the button that opened it */
    closeOpen() {
      if (this.openSlot !== null) {
        this.close(this.openSlot);
      }
    },
    /** Escape in the list: close it and give the focus back to its button */
    close(slot: number) {
      this.openSlot = null;
      this.$nextTick(() => {
        if (slot < this.dimensions.length) {
          this.focusRow(slot, ['name']);
          return;
        }
        const add = (this.$el as HTMLElement).querySelector<HTMLElement>('.fwde-dimlist__add');
        if (add) {
          add.focus();
        }
      });
    },
    focusRow(row: number, buttons: string[]) {
      const rows = (this.$el as HTMLElement).querySelectorAll<HTMLElement>('.fwde-dimlist__row');
      const element = rows[Math.min(row, rows.length - 1)];
      const target = element && buttons.concat(['name'])
        .map((button) => element.querySelector<HTMLButtonElement>(`.fwde-dimlist__${button}`))
        .find((button) => button && !button.disabled);
      if (target) {
        target.focus();
      }
    },
    items(slot: number): ListItem[] {
      const reasons = dimensionReasons(this.state, this.catalog, slot);
      return this.catalog.dimensions.map((d) => ({
        key: d.id,
        label: d.name,
        group: GROUP_KEYS[d.group] ? translate(GROUP_KEYS[d.group]) : d.group,
        reason: reasons[d.id],
      }));
    },
    choose(slot: number, id: string) {
      if (this.dimensions[slot] === id) {
        this.close(slot);
        return;
      }
      const dimensions = [...this.dimensions];
      dimensions[slot] = id;
      this.change(dimensions, slot, ['name']);
    },
    move(index: number, step: number) {
      const dimensions = [...this.dimensions];
      const [id] = dimensions.splice(index, 1);
      const to = index + step;
      dimensions.splice(to, 0, id);
      // the same button again; at the end of the list the one that leads back
      this.change(dimensions, to, step < 0 ? ['up', 'down'] : ['down', 'up']);
      this.moved = translate(
        'FeinwerkDataExploration_DimensionMoved',
        this.nameWithNote(id, to),
        String(to + 1),
        String(dimensions.length),
      );
    },
    remove(index: number) {
      this.change(this.dimensions.filter((_, i) => i !== index), index, ['remove']);
    },
    change(dimensions: string[], row: number, buttons: string[]) {
      this.openSlot = null;
      this.moved = '';
      this.refocus = { row, buttons };
      this.$emit('change', dimensions);
    },
  },
});
</script>
