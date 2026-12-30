<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-table">
    <TableScroller @layout="onLayout">
      <table
        class="dataTable fwde-table__table"
        :class="{
          'fwde-table__table--natural': natural,
          'fwde-table__table--full': state.fullValues,
          'fwde-table__table--joined': joined,
          'fwde-table__table--crowded': crowded && !hostWraps,
          'fwde-table__table--wraps': wraps,
        }"
      >
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              :class="{
                sortable: true,
                columnSorted: state.sort === sortKey(column),
                'fwde-table__number': column.isMetric,
                'fwde-table__metric': column.isMetric,
                label: !column.isMetric,
                'fwde-table__dimension': !column.isMetric,
                'fwde-table__dimension-last': column.key === lastDimension,
                'fwde-table__dimension--fit': fitting.includes(column.key),
                'fwde-table__joined': joined && !column.isMetric,
              }"
              :aria-sort="ariaSort(sortKey(column))"
            >
              <button
                type="button"
                class="fwde-table__sort"
                :title="titleText(translate('FeinwerkDataExploration_SortBy', sortLabel(column)))"
                @click="$emit('sort', sortKey(column))"
              >
                <DimensionHeading
                  v-if="!column.isMetric"
                  :label="column.label"
                  :second="column.second"
                  :host="column.host"
                  :second-host="column.secondHost"
                  :wraps="hostWraps"
                />
                <span v-else>{{ column.label }}</span>
                <span
                  v-if="state.sort === sortKey(column)"
                  :class="`sortIcon ${state.sortOrder}`"
                  aria-hidden="true"
                />
              </button>
            </th>
            <th class="fwde-table__menu">
              <span class="fwde-visually-hidden">
                {{ translate('FeinwerkDataExploration_RowActions') }}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <SummaryRow
            v-if="showTotal"
            class="fwde-table__total"
            :label="translate('General_Total')"
            :values="total"
            :state="totalState"
            :layout="summaryLayout"
            @calculate="$emit('total-calculate')"
          />
          <tr
            v-for="(row, index) in sortedRows"
            :key="index"
          >
            <template
              v-for="column in columns"
              :key="column.key"
            >
              <td
                v-if="column.isMetric"
                :class="{
                  'fwde-table__number': true,
                  'fwde-table__metric': true,
                  'fwde-cellbar': barStyle(column.key, row) !== null,
                }"
                :style="barStyle(column.key, row) || undefined"
                v-bind="fewMark(column.key, row)"
              >{{ format(column.key, row[column.key]) }}</td>
              <td
                v-else
                :class="{
                  label: true,
                  'fwde-table__label': true,
                  'fwde-table__dimension': true,
                  'fwde-table__dimension-last': column.key === lastDimension,
                  'fwde-table__dimension--fit': fitting.includes(column.key),
                  'fwde-table__dimension--opens': opensCell(row, column.key),
                  'fwde-table__joined': joined,
                }"
                :title="cellTitle(row, column.key)"
                @click="toggleValue(row, column.key, $event)"
              >
                <DimensionValues
                  :row="row"
                  :keys="cellKeys(column.key)"
                  :value-keys="valueKeys"
                  :full-values="state.fullValues"
                  :opened="openValues"
                  :shown-as="shownAs"
                  :cut-ends="cutEnds"
                />
              </td>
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
          <SummaryRow
            v-if="showOthers"
            class="fwde-table__others"
            :title="translate('FeinwerkDataExploration_OthersTitle')"
            :label="translate('General_Others')"
            :values="others"
            :state="othersState"
            :layout="summaryLayout"
            @calculate="$emit('others-calculate')"
          />
        </tbody>
      </table>
    </TableScroller>
    <p
      v-if="overcountKey"
      class="fwde-table__overcount"
    >{{ translate(overcountKey) }}</p>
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
      {{ translate(rowCountKey(dataRows.length), formatNumber(dataRows.length)) }}{{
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
      v-if="dataRows.length >= tableLimit(state)"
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
import { Catalog, ExplorationState, OthersState } from './types';
import { ResultRow } from './api';
import {
  formatDuration, formatMetric, Formatters, rowCountKey,
} from './format';
import { rowsInOrder } from './sorting';
import DimensionHeading from './DimensionHeading.vue';
import DimensionValues from './DimensionValues.vue';
import FewVisitsNote from './FewVisitsNote.vue';
import RowMenu from './RowMenu.vue';
import SummaryRow, { SummaryLayout } from './SummaryRow.vue';
import TableScroller from './TableScroller.vue';
import {
  crowdedAfter, mayCrowd, roomyAfter, TableLayout, wrapsAfter,
} from './scrollEdges';
import { canFilterTo, visitsReason } from './rows';
import {
  barMaximum, cellBarWidth, fittingDimensions, headAndTail, naturalWidth,
} from './cellBars';
import { LABEL_COLUMNS, LABEL_JOIN } from './labels';
import {
  joinedHeading, joinedSortKey, joinsDimensions, onPhone, toggleOpened,
} from './joinedLabels';
import {
  cutAtEnd, headingHosts, joinedHosts, sharedHosts,
} from './urlHost';
import {
  anyNotDefinedShort, dayColumns, ShownAs, shownRows, shownValue,
} from './shownValue';
import { anyValueCut, opensOnClick, selectingIn } from './valueCut';
import { LIVE_LIMITS } from './setupLimits';
import { tableLimit } from './state';
import { titleText } from './tooltip';
import { addsUp, overcountUnit } from './additivity';
import { hasNumberCondition } from './filterGroups';

export interface Column {
  key: string;
  label: string;
  /** the joined dimension column's second heading line (the other dimensions' names) */
  second?: string;
  /** the host all its URLs share, named below the name (or the joined column's first line) */
  host?: string;
  /** the host under the joined column's second line */
  secondHost?: string;
  isMetric: boolean;
}

export default defineComponent({
  components: {
    DimensionHeading, DimensionValues, FewVisitsNote, RowMenu, SummaryRow, TableScroller,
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
    /** why no row can be filtered or broken down here (an archived result); '' when rows can */
    filterBlocked: { type: String, default: '' },
    /** rows were cut (row limit reached or a number filter): the exact rest can be asked for */
    cut: { type: Boolean, default: false },
    /** the exact rest by metric id ("Others", on demand), null until calculated */
    others: { type: Object as PropType<Record<string, number|null>|null>, default: null },
    othersState: { type: String as PropType<OthersState>, default: 'idle' },
    /** the table has a total row (from the start, so the rows do not move when it is there) */
    showTotal: { type: Boolean, default: false },
    /** the total by metric id, null until it is there */
    total: { type: Object as PropType<Record<string, number|null>|null>, default: null },
    totalState: { type: String as PropType<OthersState>, default: 'idle' },
  },
  emits: [
    'sort', 'row-filter', 'row-breakdown', 'row-visits', 'others-calculate', 'total-calculate',
    'full-values', 'add-visits',
  ],
  data() {
    return {
      /** two dimensions: the first at its natural width while the table fits */
      roomy: true,
      /** the scroller's last width; a shrunk table tries again only when it widens */
      boxWidth: 0,
      /** the dimensions share one column, their own left no room for a number (crowdedAfter) */
      crowded: false,
      /** the headings of the number columns take several lines (wrapsAfter) */
      wraps: false,
      /** a shortened value is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {} as Record<string, boolean>,
    };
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
      const shown = shownRows(this.dataRows, this.shownAs);
      return this.state.fullValues || (this.valuesCut && shown.some((row) => keys.some(
        (key) => row[key] !== undefined && headAndTail(String(row[key]))[1] !== '',
      )));
    },
    fullValuesLabel(): string {
      return translate(this.state.fullValues
        ? 'FeinwerkDataExploration_ShortenValues'
        : 'FeinwerkDataExploration_ShowFullValues');
    },
    /** "Others" only below a cut table whose rows add up */
    showOthers(): boolean {
      // the server may find no rest after all (a final answer without values): then no row
      const noRest = this.othersState === 'done' && !this.others;
      return this.cut && !noRest && addsUp(this.state, this.catalog);
    },
    /** the total row counts the rows a number condition hides: say so */
    totalsNote(): boolean {
      return this.showTotal && hasNumberCondition(this.state.filters);
    },
    /** what the total and the "Others" row share: the table's columns and formats */
    summaryLayout(): SummaryLayout {
      return {
        dimensionColumns: this.dimensionColumns,
        metricColumns: this.metricColumns,
        lastDimension: this.lastDimension,
        fitting: this.fitting,
        format: this.formatRest,
        mark: this.fewMark,
      };
    },
    /** a rate in grey is in the table: the line below says what grey means */
    marksFewVisits(): boolean {
      const rows: Record<string, unknown>[] = [...this.dataRows];
      if (this.showTotal && this.total) {
        rows.push(this.total);
      }
      if (this.showOthers && this.others) {
        rows.push(this.others);
      }
      return hasFewVisits(rows, this.state.metrics, ['']);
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
    dimensionColumns(): Column[] {
      return this.columns.filter((column) => !column.isMetric);
    },
    metricColumns(): Column[] {
      return this.columns.filter((column) => column.isMetric);
    },
    /** why the rows can add up to more than the total, '' when they add up */
    overcountKey(): string {
      const unit = overcountUnit(this.state, this.catalog);
      if (!unit) {
        return '';
      }
      return unit === 'visitor'
        ? 'FeinwerkDataExploration_OvercountHintVisitor'
        : 'FeinwerkDataExploration_OvercountHintVisit';
    },
    columns(): Column[] {
      const names = this.joined
        ? [joinedHeading(this.dimensionNames)]
        : this.dimensionNames.map((name) => [name, '']);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      const columns: Column[] = names.map(([name, second], i) => ({
        key: LABEL_COLUMNS[i],
        label: name,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : '',
        isMetric: false,
      }));
      this.state.metrics.forEach((id) => {
        const metric = this.catalog.metrics.find((m) => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope
          ? metric.nameInActionScope
          : metric?.name || id;
        columns.push({ key: id, label, isMetric: true });
      });
      return columns;
    },
    /** the dimension columns only as wide as their values (all but the last) */
    fitting(): string[] {
      return fittingDimensions(
        this.shownRows,
        this.dimensionColumns.map((column) => column.key),
        this.roomy && !mayCrowd(this.state.dimensions.length),
        this.state.fullValues,
      );
    },
    /** long values of those columns shown on one line at their natural width */
    natural(): boolean {
      return naturalWidth(
        this.shownRows,
        this.dimensionColumns.map((column) => column.key),
        this.roomy && !mayCrowd(this.state.dimensions.length),
        this.state.fullValues,
      );
    },
    /** the key of the last dimension column: a line separates the dimensions from the metrics */
    lastDimension(): string {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /** what each count's bar is measured against: the column's largest value (not the sorting) */
    barMaxima(): Record<string, number> {
      const maxima: Record<string, number> = {};
      this.state.metrics.filter((id) => hasShare(id)).forEach((id) => {
        maxima[id] = barMaximum(this.dataRows, [id]);
      });
      return maxima;
    },
    /** the rows without a total row: one stays from a comparison until the new result arrives */
    dataRows(): ResultRow[] {
      return this.rows.filter((row) => !row.fwde_total);
    },
    sortedRows(): ResultRow[] {
      return rowsInOrder(this.dataRows, this.state, tableLimit(this.state), Matomo.language);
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
  watch: {
    // a new result tries the natural width again
    rows() {
      this.roomy = true;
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
    /** what a heading sorts by: the joined one by joinedSortKey */
    sortKey(column: Column): string {
      return this.joined && !column.isMetric
        ? joinedSortKey(this.state.sort, this.valueKeys)
        : column.key;
    },
    sortLabel(column: Column): string {
      return this.joined && !column.isMetric
        ? this.dimensionNames[this.valueKeys.indexOf(this.sortKey(column))]
        : column.label;
    },
    onLayout(layout: TableLayout) {
      const { natural, crowded } = this;
      this.roomy = roomyAfter(this.roomy, natural, layout, this.boxWidth);
      const { length } = this.state.dimensions;
      this.crowded = crowdedAfter(crowded, length, layout, this.boxWidth);
      const isSettled = this.natural === natural && this.crowded === crowded;
      this.wraps = wrapsAfter(this.wraps, isSettled, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.$nextTick(this.measureCut);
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
        || anyNotDefinedShort(this.rows, LABEL_COLUMNS, this.shownAs);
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
    /** the cell's bar behind a count or sum; null for rates, averages and empty values */
    barStyle(metricId: string, row: ResultRow): Record<string, string>|null {
      if (!(metricId in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[metricId], this.barMaxima[metricId]);
      return width === null ? null : { '--fwde-bar': `${width}%` };
    },
    rowLabel(row: ResultRow): string {
      return LABEL_COLUMNS.filter((column) => row[column] !== undefined)
        .map((column) => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row: ResultRow): string {
      if (this.filterBlocked) {
        return this.filterBlocked;
      }
      return canFilterTo(row) ? '' : translate('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row: ResultRow): string {
      const reason = visitsReason(row, this.visitsLogEnabled, this.visitsLogTakesRow);
      return reason ? translate(`FeinwerkDataExploration_${reason}`) : '';
    },
    translate,
    rowCountKey,
    formatNumber(value: number): string {
      return NumberFormatter.formatNumber(value, 0, 0);
    },
    format(metricId: string, value: string|number): string {
      return formatMetric(metricId, Number(value), this.formatters);
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(metricId: string, row: Record<string, unknown>) {
      return fewVisitsMark(rateFewVisits(row, metricId), translate);
    },
    /** a rate or average of an empty rest has no value: an empty cell, not "0 %" */
    formatRest(metricId: string, value: number|null|undefined): string {
      return value === null || value === undefined ? '' : this.format(metricId, value);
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
