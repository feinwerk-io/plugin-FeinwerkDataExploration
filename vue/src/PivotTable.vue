<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<template>
  <div class="fwde-table fwde-compare fwde-pivot">
    <TableScroller @layout="onLayout">
      <table
        class="dataTable fwde-table__table fwde-compare__table"
        :class="{
          'fwde-table__table--full': state.fullValues,
          'fwde-table__table--joined': joined,
          'fwde-table__table--crowded': crowded && !hostWraps,
          'fwde-table__table--wraps': wraps,
        }"
      >
        <thead>
          <tr>
            <th
              v-for="dimension in dimensionColumns"
              :key="dimension.key"
              :class="{
                label: true,
                sortable: true,
                columnSorted: state.sort === sortKey(dimension.key),
                'fwde-table__dimension': true,
                'fwde-table__dimension-last': dimension.key === lastDimension,
                'fwde-table__dimension--fit': fitting.includes(dimension.key),
                'fwde-table__joined': joined,
              }"
              :aria-sort="ariaSort(sortKey(dimension.key))"
              rowspan="2"
            >
              <button
                type="button"
                class="fwde-table__sort"
                :title="titleText(translate(
                  'FeinwerkDataExploration_SortBy', sortLabel(dimension),
                ))"
                @click="$emit('sort', sortKey(dimension.key))"
              >
                <DimensionHeading
                  :label="dimension.label"
                  :second="dimension.second"
                  :host="dimension.host"
                  :second-host="dimension.secondHost"
                  :wraps="hostWraps"
                />
                <span
                  v-if="state.sort === sortKey(dimension.key)"
                  :class="`sortIcon ${state.sortOrder}`"
                  aria-hidden="true"
                />
              </button>
            </th>
            <th
              v-for="group in groups"
              :key="group.key"
              :colspan="group.metrics.length"
              :class="{
                'fwde-compare__group': true,
                'fwde-pivot__group': true,
                'fwde-pivot__group--total': group.key === 'total',
                'fwde-pivot__group--long': isLong(group.title),
              }"
              :title="titleText(group.whole)"
            ><template
              v-for="(part, p) in (state.fullValues ? fullValueParts(group.title) : [group.title])"
              :key="p"
            ><wbr v-if="p > 0">{{ part }}</template></th>
            <th
              class="fwde-table__menu"
              rowspan="2"
            >
              <span class="fwde-visually-hidden">
                {{ translate('FeinwerkDataExploration_RowActions') }}
              </span>
            </th>
          </tr>
          <tr>
            <template
              v-for="group in groups"
              :key="group.key"
            >
              <th
                v-for="(metric, m) in group.metrics"
                :key="`${group.key}-${metric.id}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__column': true,
                  'fwde-compare__group-start': m === 0,
                  sortable: group.key === 'total',
                  columnSorted: group.key === 'total' && state.sort === metric.id,
                }"
                :aria-sort="group.key === 'total' ? ariaSort(metric.id) : undefined"
              >
                <button
                  v-if="group.key === 'total'"
                  type="button"
                  class="fwde-table__sort"
                  :title="titleText(translate('FeinwerkDataExploration_SortBy', metric.label))"
                  @click="$emit('sort', metric.id)"
                >
                  <span>{{ metric.label }}</span>
                  <span
                    v-if="state.sort === metric.id"
                    :class="`sortIcon ${state.sortOrder}`"
                    aria-hidden="true"
                  />
                </button>
                <span v-else>{{ metric.label }}</span>
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr
            v-if="pivot.total"
            class="fwde-compare__total"
          >
            <td
              v-for="dimension in dimensionColumns"
              :key="dimension.key"
              :class="{
                label: true,
                'fwde-table__label': true,
                'fwde-table__dimension': true,
                'fwde-table__dimension-last': dimension.key === lastDimension,
                'fwde-table__dimension--fit': fitting.includes(dimension.key),
              }"
            >{{ dimension.key === 'label' ? pivot.total.label : '' }}</td>
            <template
              v-for="group in groups"
              :key="group.key"
            >
              <td
                v-for="(metric, m) in group.metrics"
                :key="`${group.key}-${metric.id}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__cell': true,
                  'fwde-pivot__cell': true,
                  'fwde-compare__group-start': m === 0,
                }"
                v-bind="fewMark(pivot.total, group.key, metric.id)"
              >{{ format(metric.id, pivot.total[cellKey(group.key, metric.id)]) }}</td>
            </template>
            <td class="fwde-table__menu" />
          </tr>
          <tr
            v-for="(row, index) in sortedRows"
            :key="index"
          >
            <td
              v-for="dimension in dimensionColumns"
              :key="dimension.key"
              :class="{
                label: true,
                'fwde-table__label': true,
                'fwde-table__dimension': true,
                'fwde-table__dimension-last': dimension.key === lastDimension,
                'fwde-table__dimension--fit': fitting.includes(dimension.key),
                'fwde-table__dimension--opens': opensCell(row, dimension.key),
                'fwde-table__joined': joined,
              }"
              :title="cellTitle(row, dimension.key)"
              @click="toggleValue(row, dimension.key, $event)"
            >
              <DimensionValues
                :row="row"
                :keys="cellKeys(dimension.key)"
                :value-keys="valueKeys"
                :full-values="state.fullValues"
                :opened="openValues"
                :shown-as="shownAs"
                :cut-ends="cutEnds"
              />
            </td>
            <template
              v-for="group in groups"
              :key="group.key"
            >
              <td
                v-for="(metric, m) in group.metrics"
                :key="`${group.key}-${metric.id}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__cell': true,
                  'fwde-pivot__cell': true,
                  'fwde-compare__group-start': m === 0,
                  'fwde-cellbar': barStyle(cellKey(group.key, metric.id), row) !== null,
                }"
                :style="barStyle(cellKey(group.key, metric.id), row) || undefined"
                v-bind="fewMark(row, group.key, metric.id)"
              >{{ format(metric.id, row[cellKey(group.key, metric.id)]) }}</td>
            </template>
            <td class="fwde-table__menu">
              <RowMenu
                :label="rowLabel(row)"
                :can-break-down="state.dimensions.length < maxDimensions"
                :visits-reason="visitsReason(row)"
                :filter-reason="filterReason(row)"
                @filter="$emit('row-filter', row)"
                @breakdown="$emit('row-breakdown', row)"
                @visits="$emit('row-visits', row)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </TableScroller>
    <p
      v-if="overcountKey"
      class="fwde-table__overcount"
    >{{ translate(overcountKey) }}</p>
    <p
      v-if="pivotOvercount"
      class="fwde-table__overcount fwde-pivot__overcount"
    >{{ translate('FeinwerkDataExploration_PivotOvercountHint') }}</p>
    <p
      v-if="totalsNote"
      class="fwde-table__overcount fwde-table__totals-note"
    >{{ translate('FeinwerkDataExploration_PivotTotalsNumberConditions') }}</p>
    <FewVisitsNote
      v-if="marksFewVisits"
      :visits-to-add="visitsToAdd"
      @add="$emit('add-visits')"
    />
    <p class="fwde-table__footer">
      {{ translate(rowCountKey(pivot.rows.length), formatNumber(pivot.rows.length)) }}{{
        $slots.limit ? ',' : ''
      }}
      <!-- the row limit, put here by the page -->
      <slot name="limit" />
      <!-- long values in full on request, quietly at the foot -->
      <button
        v-if="offersFullValues"
        type="button"
        class="fwde-table__full"
        @click="toggleFullValues"
      >{{ fullValuesLabel }}</button>
    </p>
    <p
      v-if="pivot.rows.length >= tableLimit(state)"
      class="fwde-table__limit"
    >{{ translate('FeinwerkDataExploration_LimitReached') }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Matomo, NumberFormatter, translate } from 'CoreHome';
import {
  fewVisitsMark, hasFewVisits, rateFewVisits,
} from './fewVisits';
import { hasShare } from './metricMeta';
import { Catalog, ExplorationState } from './types';
import { ResultRow } from './api';
import {
  formatDuration, formatMetric, Formatters, rowCountKey,
} from './format';
import { rowsInOrder } from './sorting';
import DimensionHeading from './DimensionHeading.vue';
import DimensionValues from './DimensionValues.vue';
import FewVisitsNote from './FewVisitsNote.vue';
import RowMenu from './RowMenu.vue';
import TableScroller from './TableScroller.vue';
import { canFilterTo, visitsReason } from './rows';
import {
  barMaximum, cellBarWidth, fittingDimensions, headAndTail,
} from './cellBars';
import { LABEL_COLUMNS, LABEL_JOIN, NARROW_WIDTH } from './labels';
import {
  joinedHeading, joinedSortKey, joinsDimensions, onPhone, toggleOpened,
} from './joinedLabels';
import {
  cutAtEnd, headingHosts, joinedHosts, sharedHosts,
} from './urlHost';
import {
  anyNotDefinedShort, dayColumns, ShownAs, shownRows, shownValue,
} from './shownValue';
import {
  anyValueCut, breakParts, opensOnClick, selectingIn,
} from './valueCut';
import { crowdedAfter, TableLayout, wrapsAfter } from './scrollEdges';
import { LIVE_LIMITS } from './setupLimits';
import { tableLimit } from './state';
import { titleText } from './tooltip';
import { parsePivotResult, PivotResult } from './pivot';
import { overcountUnit, pivotOvercounts } from './additivity';
import { hasNumberCondition } from './filterGroups';

interface PivotGroup {
  /** p1, p2, …, p_others or total */
  key: string;
  title: string;
  /** the heading's whole text */
  whole: string;
  metrics: { id: string, label: string }[];
}

/**
 * A pivoted result: the row dimensions on the left; one column group
 * per pivot value, then "Others" (the metrics whose rest is exact) and "Total", each with the
 * metrics; the total row first. Sorting by the row labels or a metric's Total.
 */
export default defineComponent({
  components: {
    DimensionHeading, DimensionValues, FewVisitsNote, RowMenu, TableScroller,
  },
  props: {
    rows: { type: Array as PropType<ResultRow[]>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    catalog: { type: Object as PropType<Catalog>, required: true },
    /** how many dimensions the setup offers: a row can be broken down below that */
    maxDimensions: { type: Number, default: LIVE_LIMITS.dimensions },
    actionScope: { type: Boolean, required: true },
    currencySymbol: { type: String, required: true },
    /** Matomo's visits log is on for this site */
    visitsLogEnabled: { type: Boolean, default: false },
    /** it takes a row's segment beside the page's (Matomo 6) */
    visitsLogTakesRow: { type: Boolean, default: false },
    /** the metric the note of the grey values offers to add ('' = none) */
    visitsToAdd: { type: String, default: '' },
  },
  emits: ['sort', 'row-filter', 'row-breakdown', 'row-visits', 'full-values', 'add-visits'],
  data() {
    return {
      /** a shortened value or pivot heading is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {} as Record<string, boolean>,
      /** the scroller's last width */
      boxWidth: 0,
      /** the dimensions share one column, their own left no room for a number (crowdedAfter) */
      crowded: false,
      /** the headings of the number columns take several lines (wrapsAfter) */
      wraps: false,
      /** the table is wider than its box (the scroller reports it) */
      scrolls: false,
    };
  },
  watch: {
    rows() {
      this.crowded = false;
      this.wraps = false;
      this.holdCut = false;
      this.openValues = {};
    },
    // other dimensions are measured anew
    'state.dimensions': function dimensionsChanged() {
      this.crowded = false;
    },
    // full values on or off: values opened one by one follow (shortened again)
    'state.fullValues': function fullValuesChanged() {
      this.wraps = false;
      this.openValues = {};
    },
  },
  mounted() {
    this.measureCut();
  },
  updated() {
    this.measureCut();
  },
  computed: {
    /**
     * the full values switch at the foot: offered while it is on and where a
     * dimension value is shortened
     */
    offersFullValues(): boolean {
      const keys = LABEL_COLUMNS.slice(0, this.state.dimensions.length);
      const long = (value: unknown) => headAndTail(String(value))[1] !== '';
      return this.state.fullValues || (this.valuesCut && (
        this.pivot.values.some((value) => long(value.label))
        || shownRows(this.pivot.rows, this.shownAs).some((row) => keys.some(
          (key) => row[key] !== undefined && long(row[key]),
        ))
      ));
    },
    fullValuesLabel(): string {
      return translate(this.state.fullValues
        ? 'FeinwerkDataExploration_ShortenValues'
        : 'FeinwerkDataExploration_ShowFullValues');
    },
    pivot(): PivotResult {
      return parsePivotResult(this.rows);
    },
    /** why the rows can add up to more than the total, as the plain table says it; '' when not */
    overcountKey(): string {
      const unit = overcountUnit(this.state, this.catalog);
      if (!unit) {
        return '';
      }
      return unit === 'visitor'
        ? 'FeinwerkDataExploration_OvercountHintVisitor'
        : 'FeinwerkDataExploration_OvercountHintVisit';
    },
    /** a count can add up to more than its Total across the columns */
    pivotOvercount(): boolean {
      return pivotOvercounts(this.state, this.catalog);
    },
    /** a rate in grey is in the table: the line below says what grey means */
    marksFewVisits(): boolean {
      return hasFewVisits(
        this.pivot.total ? [this.pivot.total, ...this.pivot.rows] : this.pivot.rows,
        this.state.metrics,
        this.groups.map((group) => (group.key === 'total' ? '' : `__${group.key}`)),
      );
    },
    /** the total row counts the rows a number condition hides: say so */
    totalsNote(): boolean {
      return !!this.pivot.total && hasNumberCondition(this.state.filters);
    },
    /** the host all values of a URL dimension share, by label column (shown once in the heading) */
    hosts(): Record<string, string> {
      const hosts = sharedHosts(this.rows, this.state.dimensions);
      return this.joined ? joinedHosts(hosts, this.valueKeys) : hosts;
    },
    /** how the cells write their values; with every value in full also "… not defined" whole */
    shownAs(): ShownAs {
      return {
        hosts: this.hosts,
        notDefined: this.state.fullValues
          ? '' : translate('FeinwerkDataExploration_NotDefinedShort'),
        days: dayColumns(this.state),
        language: Matomo.language,
      };
    },
    /** the rows as their cells show them (paths where the heading names the host) */
    shownRows(): ResultRow[] {
      return shownRows(this.rows, this.shownAs);
    },
    /** the dimension columns that key an opened value (valueCellKey) */
    valueKeys(): string[] {
      return LABEL_COLUMNS.slice(0, this.state.dimensions.length);
    },
    /** on a phone the dimensions of a row share one column (joinsDimensions) */
    joined(): boolean {
      return this.crowded || joinsDimensions(this.boxWidth, this.state.dimensions.length);
    },
    cutEnds(): string[] {
      return cutAtEnd(onPhone(this.boxWidth), this.state.dimensions);
    },
    /** on a phone a heading's host may break, so it never sets the column's width */
    hostWraps(): boolean {
      return onPhone(this.boxWidth);
    },
    dimensionNames(): string[] {
      return this.state.dimensions.map((id) => this.catalog.dimensions
        .find((d) => d.id === id)?.name || id);
    },
    /** the dimension columns' headings; the joined one in two lines (second) */
    dimensionColumns(): {
      key: string, label: string, second: string, host: string, secondHost: string,
    }[] {
      const names = this.joined
        ? [joinedHeading(this.dimensionNames)]
        : this.dimensionNames.map((name) => [name, '']);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      return names.map(([label, second], i) => ({
        key: LABEL_COLUMNS[i],
        label,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : '',
      }));
    },
    lastDimension(): string {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /**
     * the dimension columns only as wide as their values: all but the last whose values are short
     * (a pivot table is wide, so long values always keep their room)
     */
    fitting(): string[] {
      return fittingDimensions(
        this.shownRows,
        this.dimensionColumns.map((column) => column.key),
        false,
        this.state.fullValues,
      );
    },
    metrics(): { id: string, label: string }[] {
      return this.state.metrics.map((id) => {
        const metric = this.catalog.metrics.find((m) => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope
          ? metric.nameInActionScope
          : metric?.name || id;
        return { id, label };
      });
    },
    groups(): PivotGroup[] {
      const groups: PivotGroup[] = this.pivot.values.map((value, n) => ({
        key: `p${n + 1}`,
        // a missing value as in the rows: its long name was cut
        title: (value.value === null || value.value === '') && this.isLong(value.label)
          ? this.shownAs.notDefined || value.label : value.label,
        whole: value.label,
        metrics: this.metrics,
      }));
      const total = this.pivot.total || {};
      const others = this.metrics.filter((metric) => `${metric.id}__p_others` in total);
      if (this.pivot.others && others.length) {
        const title = translate('General_Others');
        groups.push({
          key: 'p_others', title, whole: title, metrics: others,
        });
      }
      const all = translate('General_Total');
      const totalGroup = {
        key: 'total', title: all, whole: all, metrics: this.metrics,
      };
      // the rows are sorted by the Total: on a phone, and wherever the table scrolls sideways, it
      // comes right after the dimensions, so it is in view beside them
      const phone = this.boxWidth > 0 && this.boxWidth < NARROW_WIDTH;
      return phone || this.scrolls ? [totalGroup, ...groups] : [...groups, totalGroup];
    },
    /** what each count's bar is measured against: its column's largest value */
    barMaxima(): Record<string, number> {
      const maxima: Record<string, number> = {};
      this.groups.forEach((group) => {
        group.metrics.filter((metric) => hasShare(metric.id)).forEach((metric) => {
          const key = this.cellKey(group.key, metric.id);
          maxima[key] = barMaximum(this.pivot.rows, [key]);
        });
      });
      return maxima;
    },
    sortedRows(): ResultRow[] {
      return rowsInOrder(this.pivot.rows, this.state, tableLimit(this.state), Matomo.language);
    },
    formatters(): Formatters {
      return {
        number: (v) => NumberFormatter.formatNumber(v, 2, 0),
        percent: (v) => NumberFormatter.formatPercent(v, 2, 0),
        currency: (v) => NumberFormatter.formatCurrency(v, this.currencySymbol, 2, 2),
        duration: (v) => formatDuration(v),
      };
    },
  },
  methods: {
    tableLimit,
    /** a long value that a click shows in full (not while every value shows in full) */
    opensCell(row: Record<string, unknown>, key: string): boolean {
      return !this.state.fullValues && this.cellKeys(key)
        .some((part) => opensOnClick(shownValue(row, part, this.shownAs)));
    },
    /** the values a dimension cell shows: its own, or on a phone every dimension of the row */
    cellKeys(key: string): string[] {
      return this.joined ? this.valueKeys : [key];
    },
    titleText,
    cellTitle(row: Record<string, unknown>, key: string): string {
      return titleText(this.cellKeys(key).map((part) => String(row[part])).join(LABEL_JOIN));
    },
    /** what a dimension heading sorts by: the joined one by joinedSortKey */
    sortKey(key: string): string {
      return this.joined ? joinedSortKey(this.state.sort, this.valueKeys) : key;
    },
    sortLabel(dimension: { key: string, label: string }): string {
      return this.joined
        ? this.dimensionNames[this.valueKeys.indexOf(this.sortKey(dimension.key))]
        : dimension.label;
    },
    translate,
    rowCountKey,
    /** the column of a metric in a group: the plain metric is the row's Total */
    cellKey(group: string, metric: string): string {
      return group === 'total' ? metric : `${metric}__${group}`;
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(row: Record<string, unknown>, group: string, metric: string) {
      return fewVisitsMark(rateFewVisits(row, metric, group === 'total' ? '' : `__${group}`), translate);
    },
    /** a cell without a value (a rate without visits) stays empty, not "0 %" */
    format(metricId: string, value: unknown): string {
      if (value === null || value === undefined || value === '') {
        return '';
      }
      return formatMetric(metricId, Number(value), this.formatters);
    },
    formatNumber(value: number): string {
      return NumberFormatter.formatNumber(value, 0, 0);
    },
    onLayout(layout: TableLayout): void {
      const { length } = this.state.dimensions;
      const { crowded } = this;
      this.crowded = crowdedAfter(crowded, length, layout, this.boxWidth);
      this.wraps = wrapsAfter(this.wraps, this.crowded === crowded, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.scrolls = layout.overflow;
      this.$nextTick(this.measureCut);
    },
    isLong(value: unknown): boolean {
      return headAndTail(String(value))[1] !== '';
    },
    /** a long value's parts with a break chance between them; a short value whole */
    fullValueParts(value: unknown): string[] {
      const text = String(value);
      return headAndTail(text)[1] !== '' ? breakParts(text) : [text];
    },
    /**
     * one long value in full on a click or tap, shortened again on the next; not while
     * selecting text. A phone's joined cell opens (or shortens) every long value of its row.
     */
    toggleValue(row: Record<string, unknown>, key: string, event: Event): void {
      if (!this.opensCell(row, key) || selectingIn(event.currentTarget)) {
        return;
      }
      this.openValues = toggleOpened(
        this.openValues,
        row,
        this.valueKeys,
        this.cellKeys(key),
        shownRows([row], this.shownAs)[0],
      );
      // only the scroller re-renders: look again whether another value is cut
      this.$nextTick(this.measureCut);
    },
    /**
     * whether a shortened value is cut on screen; measured after each
     * render and layout change, kept while the values show in full
     */
    measureCut(): void {
      if (this.state.fullValues || this.holdCut) {
        return;
      }
      const cut = anyValueCut(this.$el)
        || this.groups.some((group) => group.title !== group.whole)
        || anyNotDefinedShort(this.pivot.rows, LABEL_COLUMNS, this.shownAs);
      if (cut !== this.valuesCut) {
        this.valuesCut = cut;
      }
    },
    /** back from full values the link stays where it was (focus) until the next measurement */
    toggleFullValues(): void {
      if (this.state.fullValues) {
        // keeps the focused link until the rows or the width change
        this.valuesCut = true;
        this.holdCut = true;
      }
      this.$emit('full-values', !this.state.fullValues);
    },
    barStyle(key: string, row: ResultRow): Record<string, string>|null {
      if (!(key in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[key], this.barMaxima[key]);
      return width === null ? null : { '--fwde-bar': `${width}%` };
    },
    rowLabel(row: ResultRow): string {
      return LABEL_COLUMNS.filter((column) => row[column] !== undefined)
        .map((column) => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row: ResultRow): string {
      return canFilterTo(row) ? '' : translate('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row: ResultRow): string {
      const reason = visitsReason(row, this.visitsLogEnabled, this.visitsLogTakesRow);
      return reason ? translate(`FeinwerkDataExploration_${reason}`) : '';
    },
    ariaSort(key: string): 'none'|'ascending'|'descending' {
      if (this.state.sort !== key) {
        return 'none';
      }
      return this.state.sortOrder === 'asc' ? 'ascending' : 'descending';
    },
  },
});
</script>
