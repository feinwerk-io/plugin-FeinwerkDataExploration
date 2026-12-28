<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The row filters in groups (two levels, a switch on each): one group looks like the plain list it
  was before; from two groups on every group has a frame, a title and its own "all | any" switch,
  and a switch above joins the groups.
-->
<template>
  <div class="fwde-filters">
    <SegmentedSwitch
      v-if="grouped"
      class="fwde-filters__groups-match"
      :options="groupsMatchOptions"
      :model-value="outer"
      :label="translate('FeinwerkDataExploration_FilterGroupsMatch')"
      @update:model-value="setOuter"
    />
    <component
      :is="grouped ? 'fieldset' : 'div'"
      v-for="group in groups"
      :key="group.index"
      :class="grouped ? 'fwde-filters__group' : 'fwde-filters__list'"
    >
      <legend
        v-if="grouped"
        class="fwde-filters__legend"
      >{{ translate('FeinwerkDataExploration_FilterGroup', group.number) }}</legend>
      <SegmentedSwitch
        v-if="group.rows.length > 1"
        class="fwde-filters__match"
        :options="matchOptions"
        :model-value="groupSwitches[group.index] || 'all'"
        :label="translate('FeinwerkDataExploration_FilterMatch')"
        @update:model-value="setGroupMatch(group.index, $event)"
      />
      <div
        v-for="{ row, index } in group.rows"
        :key="row.id"
        class="fwde-filters__row"
      >
        <label class="fwde-filters__field fwde-filters__field--target">
          <span class="fwde-field__label">
            {{ translate('FeinwerkDataExploration_FilterColumn') }}
          </span>
          <select
            class="browser-default fwde-select"
            :value="row.target"
            @change="setTarget(index, $event)"
          >
            <template v-if="targetGroups.length === 1">
              <option
                v-for="target in targetGroups[0].targets"
                :key="target.key"
                :value="target.key"
              >{{ target.label }}</option>
            </template>
            <template v-else>
              <optgroup
                v-for="targetGroup in targetGroups"
                :key="targetGroup.group"
                :label="targetGroup.title"
              >
                <option
                  v-for="target in targetGroup.targets"
                  :key="target.key"
                  :value="target.key"
                >{{ target.label }}</option>
              </optgroup>
            </template>
          </select>
        </label>
        <label class="fwde-filters__field fwde-filters__field--operator">
          <span class="fwde-field__label">
            {{ translate('FeinwerkDataExploration_FilterCondition') }}
          </span>
          <select
            class="browser-default fwde-select"
            :value="row.operator"
            @change="setOperator(index, $event)"
          >
            <option
              v-for="operator in operatorsOf(row)"
              :key="operator"
              :value="operator"
            >{{ translate(OPERATOR_KEYS[operator]) }}</option>
          </select>
        </label>
        <!-- "is one of": the values are ticked in a list -->
        <div
          v-if="isCoded(row)"
          class="fwde-filters__field fwde-filters__field--value"
        >
          <span
            :id="`fwde-filter-value-${row.id}`"
            class="fwde-field__label"
          >{{ translate('FeinwerkDataExploration_FilterValue') }}</span>
          <button
            :id="`fwde-filter-values-${row.id}`"
            type="button"
            class="fwde-picker__current fwde-filters__values"
            :aria-expanded="openValues === row.id ? 'true' : 'false'"
            :aria-labelledby="`fwde-filter-value-${row.id} fwde-filter-values-${row.id}`"
            :aria-describedby="describedBy(row)"
            @click="openValues === row.id ? (openValues = 0) : openList(row)"
          >
            <span>{{ codeText(row) }}</span>
            <span
              class="icon-chevron-down"
              aria-hidden="true"
            />
          </button>
        </div>
        <label
          v-else-if="!VALUELESS_OPERATORS.includes(row.operator)"
          class="fwde-filters__field fwde-filters__field--value"
        >
          <span class="fwde-field__label">
            {{ translate('FeinwerkDataExploration_FilterValue') }}{{ unitSuffix(row.target) }}
          </span>
          <input
            class="browser-default fwde-input"
            :type="isNumberTarget(row.target) ? 'number' : 'text'"
            :step="isNumberTarget(row.target) ? 'any' : undefined"
            :maxlength="row.operator === 'matches' ? MAX_PATTERN : MAX_FILTER_TEXT"
            :value="row.value"
            :aria-invalid="row.problem ? 'true' : undefined"
            :aria-describedby="describedBy(row)"
            :list="listId(row)"
            autocomplete="off"
            @input="setValue(index, $event)"
            @focus="suggest(row)"
          />
          <!-- Matomo's values of the dimension for the typed text -->
          <datalist
            v-if="listId(row)"
            :id="listId(row)"
          >
            <option
              v-for="suggestion in suggestions[row.id]"
              :key="suggestion"
              :value="suggestion"
            />
          </datalist>
        </label>
        <div
          v-if="isCoded(row) && openValues === row.id && !valuesAwaited"
          ref="valueList"
          class="fwde-picker__panel fwde-filters__valuelist"
          role="group"
          :aria-labelledby="`fwde-filter-value-${row.id}`"
          @mouseenter="valuesTouched = true"
          @focusin="valuesTouched = true"
        >
          <SearchableList
            :items="values"
            :selected="splitCodes(row.value)"
            :multiple="true"
            :searchable="values.length > SHORT_LIST"
            :search-groups="false"
            :search-label="translate('FeinwerkDataExploration_SearchValues')"
            @toggle="toggleValue(index, $event)"
            @close="closeList"
          />
          <p
            v-if="hasUnknownRow(row.target, state)"
            class="fwde-filters__unknown"
          >{{ translate(
            'FeinwerkDataExploration_FilterUnknownHelp', translate(OPERATOR_KEYS.empty),
          ) }}</p>
        </div>
        <p
          v-if="row.problem"
          :id="`fwde-filter-error-${row.id}`"
          :class="['fwde-filters__error', {
            'fwde-filters__error--value': row.problem !== HIDDEN_WITH_NUMBER,
          }]"
        >{{ problemText(row) }}</p>
        <p
          v-if="row.operator === 'matches'"
          :id="`fwde-filter-help-${row.id}`"
          class="fwde-filters__help"
        >{{ translate('FeinwerkDataExploration_FilterPatternHelp') }}</p>
        <p
          v-if="VALUELESS_OPERATORS.includes(row.operator)"
          class="fwde-filters__help"
        >{{ translate('FeinwerkDataExploration_FilterEmptyHelp') }}</p>
        <button
          type="button"
          class="fwde-icon-button fwde-filters__remove"
          :title="translate('FeinwerkDataExploration_RemoveFilter')"
          @click="remove(index)"
        >
          <span
            class="icon-close"
            aria-hidden="true"
          />
          <span class="fwde-visually-hidden">
            {{ translate('FeinwerkDataExploration_RemoveFilter') }}
          </span>
        </button>
      </div>
      <button
        v-if="grouped"
        type="button"
        class="fwde-button fwde-filters__add"
        :disabled="atConditionLimit"
        :title="atConditionLimit ? conditionLimitText : undefined"
        @click="add(group.index, true)"
      >
        <span
          class="icon-add"
          aria-hidden="true"
        />
        {{ translate('FeinwerkDataExploration_FilterAddCondition') }}
      </button>
    </component>
    <div class="fwde-filters__actions">
      <button
        v-if="!grouped"
        type="button"
        class="fwde-button fwde-filters__add"
        :disabled="atConditionLimit"
        :title="atConditionLimit ? conditionLimitText : undefined"
        @click="add(groups.length ? groups[0].index : 0, true)"
      >
        <span
          class="icon-add"
          aria-hidden="true"
        />
        {{ translate('FeinwerkDataExploration_AddFilter') }}
      </button>
      <button
        type="button"
        class="fwde-button fwde-filters__add-group"
        :disabled="atGroupLimit"
        :title="atGroupLimit ? groupLimitText : undefined"
        @click="addGroup"
      >
        <span
          class="icon-add"
          aria-hidden="true"
        />
        {{ translate('FeinwerkDataExploration_FilterAddGroup') }}
      </button>
      <span
        v-if="rows.length"
        class="fwde-filters__count"
      >{{ countText }}</span>
      <p
        v-if="atGroupLimit"
        class="fwde-filters__limit"
      >{{ groupLimitText }}</p>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw, PropType } from 'vue';
import { translate } from 'CoreHome';
import { isRate, isSeconds } from './metricMeta';
import SearchableList, { ListItem } from './SearchableList.vue';
import SegmentedSwitch from './SegmentedSwitch.vue';
import {
  codeChoices, codeLabels, codeOfName, codesOf, FilterTarget, filterTargetGroups, hasUnknownRow,
  nameOfCode, namesInShort, OPERATOR_KEYS, splitCodes, toggledCodes, VISITED_FIRST,
} from './filterSummary';
import { SHORT_LIST, showList } from './lists';
import { SuggestionSource, suggestsFor } from './suggestions';
import { GROUP_KEYS } from './labels';
import { LIVE_LIMITS, SetupLimits } from './setupLimits';
import {
  Catalog, ExplorationState, FilterMatch, FilterOperator, RowFilter,
} from './types';
import {
  CODE_OPERATORS, Condition, filterDimension, hiddenBesideNumber, isValidFilter, MAX_FILTER_TEXT,
  MAX_GROUPS, MAX_PATTERN, NUMBER_OPERATORS, TEXT_OPERATORS, VALUELESS_OPERATORS,
} from './filterGroups';

export interface Row extends RowFilter {
  id: number;
  /** the user changed the row: left incomplete, Apply asks for it instead of dropping it */
  touched: boolean;
  /** the translation key of what is missing, shown below the row ('' = nothing) */
  problem: string;
}

const DEBOUNCE_MS = 600;
/** how long an open list waits for the values it starts with */
const LIST_WAIT = 500;
/** the conditions that compare a value's whole name */
const NAME_OPERATORS: FilterOperator[] = ['equals', 'notEquals'];
/** a condition on a dimension the table does not show, as the alternative to a number */
const HIDDEN_WITH_NUMBER = 'FeinwerkDataExploration_FilterHiddenWithNumber';
let lastRowId = 0;

function nextRowId(): number {
  lastRowId += 1;
  return lastRowId;
}

export default defineComponent({
  components: { SearchableList, SegmentedSwitch },
  props: {
    catalog: { type: Object as PropType<Catalog>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    actionScope: { type: Boolean, required: true },
    /** without filters, start with one empty row to fill (the filter panel) */
    startWithRow: { type: Boolean, default: false },
    /** how much the setup offers (more with fast data) */
    limits: { type: Object as PropType<SetupLimits>, default: () => LIVE_LIMITS },
  },
  emits: ['change', 'match', 'groupMatch'],
  data() {
    return {
      rows: [] as Row[],
      /** each group's switch, by group index */
      groupSwitches: [] as FilterMatch[],
      /** the switch between the groups */
      outer: 'all' as FilterMatch,
      timer: 0 as number,
      /** the row whose list of values is open, by its id (0 = none) */
      openValues: 0,
      /** its values, in an order that stays while the list is open */
      values: [] as ListItem[],
      /** a value was ticked, the pointer or the focus is in the list: its order stays as it is */
      valuesTouched: false,
      /** the open list waits for the values it starts with */
      valuesAwaited: false,
      listTimer: 0 as number,
      SHORT_LIST,
      HIDDEN_WITH_NUMBER,
      OPERATOR_KEYS,
      VALUELESS_OPERATORS,
      /** suggestions for each row's value, by row id */
      suggestions: {} as Record<number, string[]>,
      source: null as SuggestionSource|null,
      MAX_FILTER_TEXT,
      MAX_PATTERN,
    };
  },
  created() {
    this.source = markRaw(new SuggestionSource());
    this.rows = this.state.filters.map((f) => ({
      ...f, id: nextRowId(), touched: true, problem: '',
    }));
    this.groupSwitches = (this.state.groupMatch || []).slice();
    this.outer = this.state.match;
    if (this.startWithRow && !this.rows.length) {
      this.add(0);
    }
  },
  beforeUnmount() {
    window.clearTimeout(this.timer);
    window.clearTimeout(this.listTimer);
    // a value typed just before the panel closed asks nothing any more
    if (this.source) {
      this.source.stop();
    }
  },
  computed: {
    matchOptions(): { value: FilterMatch, label: string }[] {
      return [
        { value: 'all', label: translate('FeinwerkDataExploration_FilterMatchAll') },
        { value: 'any', label: translate('FeinwerkDataExploration_FilterMatchAny') },
      ];
    },
    groupsMatchOptions(): { value: FilterMatch, label: string }[] {
      return [
        { value: 'all', label: translate('FeinwerkDataExploration_FilterGroupsMatchAll') },
        { value: 'any', label: translate('FeinwerkDataExploration_FilterGroupsMatchAny') },
      ];
    },
    /**
     * the columns to choose from: the table's own, with fast data every other dimension too, under
     * the headings of the dimension lists
     */
    targetGroups(): { group: string, title: string, targets: FilterTarget[] }[] {
      return filterTargetGroups(this.state, this.catalog, this.actionScope, this.limits.hidden)
        .map((entry) => ({ ...entry, title: this.groupTitle(entry.group) }));
    },
    /** every dimension: a condition may be about one the table does not show */
    dimensionIds(): string[] {
      return this.catalog.dimensions.map((d) => d.id);
    },
    /** the groups in order, each with its rows and their index in this.rows */
    groups(): { index: number, number: number, rows: { row: Row, index: number }[] }[] {
      // no array spread in .vue files: Matomo 5's Jest compiles them with an old tslib
      const indexes = Array.from(new Set(this.rows.map((row) => row.group))).sort((a, b) => a - b);
      return indexes.map((group, i) => ({
        index: group,
        number: i + 1,
        rows: this.rows
          .map((row, index) => ({ row, index }))
          .filter((entry) => entry.row.group === group),
      }));
    },
    grouped(): boolean {
      return this.groups.length > 1;
    },
    atConditionLimit(): boolean {
      return this.rows.length >= this.limits.filters;
    },
    atGroupLimit(): boolean {
      return this.groups.length >= MAX_GROUPS || this.atConditionLimit;
    },
    countText(): string {
      return translate(
        'FeinwerkDataExploration_FilterConditionCount',
        this.rows.length,
        this.limits.filters,
      );
    },
    conditionLimitText(): string {
      return translate('FeinwerkDataExploration_FilterLimitConditions', this.limits.filters);
    },
    groupLimitText(): string {
      return this.groups.length >= MAX_GROUPS
        ? translate('FeinwerkDataExploration_FilterLimitGroups', MAX_GROUPS)
        : this.conditionLimitText;
    },
  },
  methods: {
    translate,
    groupTitle(group: string): string {
      if (group === 'shown') {
        return translate('FeinwerkDataExploration_FilterGroupShown');
      }
      return GROUP_KEYS[group] ? translate(GROUP_KEYS[group]) : group;
    },
    isNumberTarget(target: string): boolean {
      return this.state.metrics.includes(target);
    },
    /** Rates are entered in percent like the table shows them, the visit duration in seconds. */
    unitSuffix(target: string): string {
      if (isRate(target)) {
        return ` (${translate('FeinwerkDataExploration_UnitPercent')})`;
      }
      if (isSeconds(target)) {
        return ` (${translate('FeinwerkDataExploration_UnitSeconds')})`;
      }
      return '';
    },
    /** a column's conditions, the one a new row starts with first */
    operatorsFor(target: string): FilterOperator[] {
      if (this.isNumberTarget(target)) {
        return NUMBER_OPERATORS;
      }
      return codesOf(target, this.state, this.catalog)
        ? CODE_OPERATORS.concat(TEXT_OPERATORS)
        : TEXT_OPERATORS;
    },
    /** a row's choices: a condition of a link its column does not have stays until it is changed */
    operatorsOf(row: Row): FilterOperator[] {
      const choices = this.operatorsFor(row.target);
      return choices.includes(row.operator) ? choices : [row.operator].concat(choices);
    },
    isCoded(row: Row): boolean {
      return CODE_OPERATORS.includes(row.operator);
    },
    splitCodes,
    hasUnknownRow,
    /** the ticked values in the viewer's language */
    codeText(row: Row): string {
      const names = codeLabels(row, this.state, this.catalog, translate('General_Unknown'));
      return names.length
        ? namesInShort(names, translate)
        : translate('FeinwerkDataExploration_FilterChooseValues');
    },
    /** the row's values to tick, the only list open then */
    openList(row: Row) {
      window.clearTimeout(this.listTimer);
      this.values = this.choicesOf(row, []);
      this.valuesTouched = false;
      this.openValues = row.id;
      const dimension = filterDimension(row.target, this.state.dimensions);
      if (dimension !== VISITED_FIRST || !this.source) {
        this.showValues();
        return;
      }
      // the list comes with the values it starts with, or without them when they take too long
      this.valuesAwaited = true;
      this.source.mostVisited(dimension, (visited) => this.startWith(row, dimension, visited));
      if (this.valuesAwaited) {
        this.listTimer = window.setTimeout(() => this.showValues(), LIST_WAIT);
      }
    },
    /** the open list on the page, and into view */
    showValues() {
      window.clearTimeout(this.listTimer);
      this.valuesAwaited = false;
      // one at a time, so the ref of the rows' loop has one entry
      this.$nextTick(() => showList(this.openListElement()));
    },
    /** the open list starts with the values of the period, unless the user is at work in it */
    startWith(row: Row, dimension: string, visited: string[]) {
      if (this.openValues !== row.id
        || filterDimension(row.target, this.state.dimensions) !== dimension) {
        return;
      }
      if (this.valuesAwaited) {
        this.values = this.choicesOf(row, visited);
        this.showValues();
        return;
      }
      const scrolled = this.openListElement()?.querySelector('.fwde-list__groups')?.scrollTop;
      if (!this.valuesTouched && !scrolled && visited.length) {
        this.values = this.choicesOf(row, visited);
      }
    },
    choicesOf(row: Row, visited: string[]): ListItem[] {
      const choices = codeChoices(row, this.state, this.catalog, translate('General_Unknown'), visited);
      const inParts = choices.some((choice) => choice.part === 'visited');
      const names = {
        ticked: '',
        visited: translate('FeinwerkDataExploration_FilterCountriesOfPeriod'),
        other: translate('FeinwerkDataExploration_FilterCountriesOther'),
      };
      return choices.map(({ key, label, part }) => ({
        key, label, group: inParts ? names[part] : '', reason: null,
      }));
    },
    openListElement(): HTMLElement|undefined {
      return (this.$refs.valueList as HTMLElement[]|undefined)?.[0];
    },
    toggleValue(index: number, code: string) {
      const row = this.rows[index];
      const domain = Object.keys(codesOf(row.target, this.state, this.catalog) || {});
      const unknown = this.values.map((item) => item.key).filter((key) => !domain.includes(key));
      row.value = toggledCodes(row.value, code, domain.concat(unknown));
      this.valuesTouched = true;
      row.touched = true;
      row.problem = '';
      this.emitNow();
    },
    /**
     * Closes the open list of values, the focus back on its button; false when none is open. The
     * panel asks for it on Escape: only after that the key closes the panel with its draft.
     */
    closeList(): boolean {
      const id = this.openValues;
      this.openValues = 0;
      if (id) {
        this.$nextTick(() => {
          const button = document.getElementById(`fwde-filter-values-${id}`);
          if (button) {
            button.focus();
          }
        });
      }
      return id !== 0;
    },
    problemText(row: Row): string {
      if (row.problem === HIDDEN_WITH_NUMBER) {
        // the switch that makes it an alternative: the one between the groups, or its group's own
        const between = this.outer === 'any' && this.groups.length > 1;
        const options = between ? this.groupsMatchOptions : this.matchOptions;
        return translate(row.problem, this.targetLabel(row.target), options[0].label);
      }
      return row.problem === 'FeinwerkDataExploration_FilterPatternTooLong'
        ? translate(row.problem, MAX_PATTERN)
        : translate(row.problem);
    },
    targetLabel(target: string): string {
      return this.catalog.dimensions.find((dimension) => dimension.id === target)?.name || target;
    },
    /** another switch answers what its conditions were told */
    clearSwitchProblems() {
      this.rows.filter((row) => row.problem === HIDDEN_WITH_NUMBER).forEach((row) => {
        row.problem = '';
      });
    },
    describedBy(row: Row): string|undefined {
      const ids = [
        row.problem ? `fwde-filter-error-${row.id}` : '',
        row.operator === 'matches' ? `fwde-filter-help-${row.id}` : '',
      ].filter((id) => id !== '');
      return ids.length ? ids.join(' ') : undefined;
    },
    /** @param meant the user added it: ticking nothing in its list is asked for, not dropped */
    add(group: number, meant = false) {
      if (this.atConditionLimit) {
        return;
      }
      if (this.groupSwitches[group] === undefined) {
        this.groupSwitches[group] = 'all';
      }
      // the new row goes after the last row of its group, so the rows stay in group order
      let at = this.rows.length;
      this.rows.forEach((row, index) => {
        if (row.group === group) {
          at = index + 1;
        }
      });
      this.rows.splice(at, 0, {
        id: nextRowId(),
        target: 'label',
        operator: this.operatorsFor('label')[0],
        value: '',
        group,
        touched: false,
        problem: '',
      });
      this.rows[at].touched = meant && this.isCoded(this.rows[at]);
      this.openIfCoded(this.rows[at]);
    },
    /** a condition just chosen: its values are the next step */
    openIfCoded(row: Row) {
      this.openValues = 0;
      if (this.isCoded(row)) {
        this.openList(row);
      }
    },
    addGroup() {
      if (this.atGroupLimit) {
        return;
      }
      const group = this.rows.reduce((max, row) => Math.max(max, row.group + 1), 0);
      this.groupSwitches[group] = 'all';
      this.add(group, true);
      // the focus goes to the new group's first field
      this.$nextTick(() => {
        const groups = (this.$el as HTMLElement).querySelectorAll<HTMLElement>('.fwde-filters__group');
        const last = groups[groups.length - 1];
        const select = last ? last.querySelector<HTMLElement>('select') : null;
        if (select) {
          select.focus();
        }
      });
    },
    remove(index: number) {
      const { group, id } = this.rows[index];
      if (this.openValues === id) {
        this.openValues = 0;
      }
      this.rows.splice(index, 1);
      if (!this.rows.some((row) => row.group === group)) {
        // the group is gone: the later groups move up, their switches with them
        this.rows.forEach((row) => {
          if (row.group > group) {
            row.group -= 1;
          }
        });
        this.groupSwitches.splice(group, 1);
      }
      this.clearSwitchProblems();
      this.emitNow();
      // the focus stays in the editor (the removed button took it along): the next row, the one
      // before, or "Add filter"
      this.$nextTick(() => {
        const root = this.$el as HTMLElement;
        const rows = root.querySelectorAll<HTMLElement>('.fwde-filters__row');
        const row = rows[Math.min(index, rows.length - 1)];
        const target = row
          ? row.querySelector<HTMLElement>('select')
          : root.querySelector<HTMLElement>('.fwde-filters__add');
        if (target) {
          target.focus();
        }
      });
    },
    setTarget(index: number, event: Event) {
      const row = this.rows[index];
      row.target = (event.target as HTMLSelectElement).value;
      row.touched = true;
      row.problem = '';
      const operators = this.operatorsFor(row.target);
      const known = operators.includes(row.operator);
      if (this.isCoded(row) || !known) {
        // ticked values belong to the column left, a text to no number
        row.value = '';
      }
      if (!known || (row.operator === 'contains' && row.value.trim() === '')) {
        [row.operator] = operators;
      }
      // a text typed for the column left asks nothing any more
      if (this.source) {
        this.source.cancel();
      }
      this.suggestions[row.id] = [];
      this.openIfCoded(row);
      this.clearSwitchProblems();
      this.emitNow();
    },
    setOperator(index: number, event: Event) {
      const row = this.rows[index];
      const wasCoded = this.isCoded(row);
      // the name of the one ticked value: "is" asks for the same rows with it
      const unknownName = translate('General_Unknown');
      const name = wasCoded ? nameOfCode(row, this.state, this.catalog, unknownName) : '';
      row.operator = (event.target as HTMLSelectElement).value as FilterOperator;
      if (!wasCoded && this.isCoded(row)) {
        // a text is no code, but the name of a value ticks it
        row.value = codeOfName(row, this.state, this.catalog, unknownName);
      } else if (wasCoded !== this.isCoded(row) || VALUELESS_OPERATORS.includes(row.operator)) {
        // codes are no text; "is empty" and "is not empty" have no value
        row.value = NAME_OPERATORS.includes(row.operator) ? name : '';
      }
      // asks for the typed text's suggestions or takes back what was asked
      this.suggest(row);
      if (wasCoded !== this.isCoded(row)) {
        this.openIfCoded(row);
      }
      row.touched = true;
      row.problem = '';
      this.emitNow();
    },
    /**
     * the datalist of a row whose condition compares a text on a dimension: one id from the start,
     * so the browser opens the list as soon as its options arrive
     */
    listId(row: Row): string|undefined {
      return !this.isNumberTarget(row.target) && suggestsFor(row.operator) ? `fwde-suggest-${row.id}` : undefined;
    },
    /** asks for suggestions for a row's value: a text condition on a dimension only */
    suggest(row: Row) {
      if (this.isNumberTarget(row.target) || !suggestsFor(row.operator) || !this.source) {
        if (this.source) {
          this.source.cancel();
        }
        this.suggestions[row.id] = [];
        return;
      }
      this.source.ask(filterDimension(row.target, this.state.dimensions), row.value, (values) => {
        this.suggestions[row.id] = values;
      });
    },
    setValue(index: number, event: Event) {
      const row = this.rows[index];
      row.value = (event.target as HTMLInputElement).value;
      this.suggest(row);
      row.touched = true;
      row.problem = '';
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => this.emitNow(), DEBOUNCE_MS);
    },
    setGroupMatch(group: number, value: FilterMatch) {
      this.groupSwitches[group] = value;
      this.clearSwitchProblems();
      this.emitNow();
    },
    setOuter(value: FilterMatch) {
      this.outer = value;
      this.clearSwitchProblems();
      this.$emit('match', value);
    },
    /**
     * Marks every row the user changed but left without a usable value, says what is missing and
     * moves the focus there (the panel's Apply). An untouched empty row (the starter row, or one
     * just added for a text) is no filter yet and passes. A regular expression is checked for its
     * length only: its syntax is the database's, the server checks it. Returns true when nothing is
     * missing.
     */
    checkComplete(): boolean {
      this.rows.forEach((row) => {
        const filter = { target: row.target, operator: row.operator, value: row.value.trim() };
        const usable = this.isUsable(filter);
        const meant = row.touched || row.value.trim() !== '';
        let problem = '';
        if (row.operator === 'matches' && filter.value.length > MAX_PATTERN) {
          problem = 'FeinwerkDataExploration_FilterPatternTooLong';
        } else if (!usable && meant && this.isCoded(row)) {
          problem = 'FeinwerkDataExploration_FilterNeedsChoice';
        } else if (!usable && meant) {
          problem = this.isNumberTarget(row.target)
            ? 'FeinwerkDataExploration_FilterNeedsNumber'
            : 'FeinwerkDataExploration_FilterNeedsValue';
        }
        row.problem = problem;
      });
      const complete = this.rows
        .filter((row) => this.isUsable({ ...row, value: row.value.trim() }));
      hiddenBesideNumber(complete, this.groupSwitches, this.outer).forEach((index) => {
        complete[index].problem = complete[index].problem || HIDDEN_WITH_NUMBER;
      });
      const first = this.rows.findIndex((row) => row.problem !== '');
      if (first < 0) {
        return true;
      }
      this.$nextTick(() => {
        // a condition without a value ("is empty") has no input: its column's choice then
        const row = (this.$el as HTMLElement).querySelectorAll('.fwde-filters__row')[first];
        const field = row && (row.querySelector<HTMLElement>(
          '.fwde-filters__field--value input, .fwde-filters__values',
        ) || row.querySelector<HTMLElement>('select'));
        if (field) {
          field.focus();
        }
      });
      return false;
    },
    /** hands over what is typed now, without waiting for the typing pause (the panel's Apply) */
    flush() {
      this.emitNow();
    },
    isUsable(filter: Condition): boolean {
      const { dimensions, metrics } = this.state;
      return isValidFilter(filter, dimensions, metrics, this.dimensionIds);
    },
    /**
     * The usable conditions with their groups numbered from 0 in order (a group left without a
     * usable condition drops out), and the switch of each.
     */
    emitNow() {
      window.clearTimeout(this.timer);
      const valid = this.rows
        .map((row) => ({
          target: row.target, operator: row.operator, value: row.value.trim(), group: row.group,
        }))
        .filter((f) => this.isUsable(f));
      const kept = Array.from(new Set(valid.map((f) => f.group))).sort((a, b) => a - b);
      const filters = valid.map((f) => ({ ...f, group: kept.indexOf(f.group) }));
      const groupMatch = kept.map((group) => this.groupSwitches[group] || 'all');
      if (JSON.stringify(filters) !== JSON.stringify(this.state.filters)) {
        this.$emit('change', filters);
      }
      if (JSON.stringify(groupMatch) !== JSON.stringify(this.state.groupMatch)) {
        this.$emit('groupMatch', groupMatch);
      }
    },
  },
});
</script>
