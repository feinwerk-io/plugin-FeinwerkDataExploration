<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div
    class="fwde-list"
    @keydown="onKeydown"
  >
    <SearchInput
      v-if="searchable"
      v-model="query"
      :placeholder="searchLabel"
      :show-clear="true"
    />
    <div class="fwde-list__groups">
      <div
        v-for="(group, i) in groups"
        :key="group.name"
        class="fwde-list__group"
        :role="group.name ? 'group' : undefined"
        :aria-labelledby="group.name ? `${inputName}-group-${i}` : undefined"
      >
        <div
          v-if="group.name"
          :id="`${inputName}-group-${i}`"
          class="fwde-list__group-name"
        >{{ group.name }}</div>
        <ul>
          <li
            v-for="item in group.items"
            :key="item.key"
          >
            <label
              :class="{
                'fwde-list__item': true,
                'fwde-list__item--selected': selected.includes(item.key),
                'fwde-list__item--disabled': isDisabled(item),
              }"
              :title="itemTitle(item)"
            >
              <input
                :type="multiple ? 'checkbox' : 'radio'"
                class="fwde-list__input"
                :name="inputName"
                :checked="selected.includes(item.key)"
                :disabled="isDisabled(item)"
                :data-key="item.key"
                :aria-describedby="item.describedBy || undefined"
                @change="$emit('toggle', item.key)"
              />
              <span class="fwde-list__label">{{ item.label }}</span>
              <span
                v-if="item.reason && !item.quietReason"
                class="fwde-list__reason"
              >{{ translate(item.reason) }}</span>
              <span
                v-else-if="item.note"
                class="fwde-list__reason fwde-list__note"
              >{{ item.note }}</span>
            </label>
          </li>
        </ul>
      </div>
      <p
        v-if="!groups.length"
        class="fwde-list__empty"
      >{{ translate('FeinwerkDataExploration_NoMatches') }}</p>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { SearchInput, translate } from 'CoreHome';
import { titleText } from './tooltip';

export interface ListItem {
  key: string;
  label: string;
  group: string;
  /** translation key of the reason why the item cannot be chosen, or null */
  reason: string|null;
  /** the reason only in the tooltip (the picker says it once elsewhere) */
  quietReason?: boolean;
  /** the id of the element that says that reason once, read with the item by screen readers */
  describedBy?: string;
  /** what the item means, shown as its tooltip */
  description?: string;
  /** a remark under a choosable item (translated), also in its tooltip */
  note?: string;
}

let instances = 0;

export default defineComponent({
  components: { SearchInput },
  props: {
    items: { type: Array as PropType<ListItem[]>, required: true },
    selected: { type: Array as PropType<string[]>, required: true },
    multiple: { type: Boolean, default: false },
    /** a short list needs no search */
    searchable: { type: Boolean, default: true },
    /** a search also finds the items of a group by the group's name */
    searchGroups: { type: Boolean, default: true },
    searchLabel: { type: String, required: true },
  },
  emits: ['toggle', 'close'],
  data() {
    instances += 1;
    return { query: '', inputName: `fwde-list-${instances}` };
  },
  computed: {
    groups(): { name: string, items: ListItem[] }[] {
      const needle = this.query.trim().toLowerCase();
      const groups: { name: string, items: ListItem[] }[] = [];
      this.items.forEach((item) => {
        const text = this.searchGroups ? `${item.label} ${item.group}` : item.label;
        if (needle && !text.toLowerCase().includes(needle)) {
          return;
        }
        let group = groups.find((g) => g.name === item.group);
        if (!group) {
          group = { name: item.group, items: [] };
          groups.push(group);
        }
        group.items.push(item);
      });
      return groups;
    },
  },
  methods: {
    itemTitle(item: ListItem): string {
      const more = item.reason ? translate(item.reason) : item.note || item.description;
      return titleText(more ? `${item.label}: ${more}` : item.label);
    },
    translate,
    isDisabled(item: ListItem): boolean {
      return item.reason !== null && !this.selected.includes(item.key);
    },
    /**
     * Keyboard: the arrow keys move the focus over the items that can be
     * chosen (and from the first one back to the search), Enter chooses the focused item or, in
     * the search, the first match, Escape asks the picker to close. Native radios would select
     * on the arrow keys, so those are handled here.
     */
    onKeydown(event: KeyboardEvent) {
      const root = this.$el as HTMLElement;
      const inputs = Array.from(
        root.querySelectorAll<HTMLInputElement>('input.fwde-list__input:not(:disabled)'),
      );
      const search = root.querySelector<HTMLInputElement>('input:not(.fwde-list__input)');
      const focused = document.activeElement as HTMLInputElement|null;
      const index = focused ? inputs.indexOf(focused) : -1;
      if (event.key === 'Escape') {
        event.preventDefault();
        this.$emit('close');
      } else if (event.key === 'ArrowDown' && inputs.length) {
        event.preventDefault();
        this.focusInput(inputs[index < 0 ? 0 : Math.min(index + 1, inputs.length - 1)]);
      } else if (event.key === 'ArrowUp' && (index >= 0 || inputs.length)) {
        event.preventDefault();
        if (index <= 0) {
          if (search) {
            search.focus();
          }
        } else {
          this.focusInput(inputs[index - 1]);
        }
      } else if (event.key === 'Enter') {
        let target: HTMLInputElement|null = null;
        if (index >= 0) {
          target = inputs[index];
        } else if (focused === search && this.query.trim() !== '') {
          // from the search Enter adds: the first match not chosen yet (a focused item toggles,
          // like Space); without a search nothing is a match
          target = inputs.find((input) => !input.checked) || null;
        }
        const itemKey = target ? target.getAttribute('data-key') : null;
        if (itemKey !== null || (search && focused === search)) {
          // in a form Enter would send it, also from a search without a match
          event.preventDefault();
        }
        if (itemKey !== null) {
          this.$emit('toggle', itemKey);
        }
      }
    },
    focusInput(input: HTMLInputElement) {
      input.focus();
      if (typeof input.scrollIntoView === 'function') {
        input.scrollIntoView({ block: 'nearest' });
      }
    },
  },
});
</script>
