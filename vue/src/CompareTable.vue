<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->
<template>
  <div class="fwde-table fwde-compare">
    <TableScroller @layout="onLayout">
      <table
        class="dataTable fwde-table__table fwde-compare__table"
        :class="{
          'fwde-table__table--natural': natural,
          'fwde-table__table--full': state.fullValues,
          'fwde-table__table--joined': joined,
          'fwde-table__table--phone': hostWraps,
        }"
      >
        <thead>
          <tr>
            <th
              v-for="dimension in dimensionColumns"
              :key="dimension.key"
              :class="{
                label: true,
                'fwde-table__dimension': true,
                'fwde-table__dimension-last': dimension.key === lastDimension,
                'fwde-table__dimension--fit': fitting.includes(dimension.key),
                'fwde-table__joined': joined,
              }"
              rowspan="2"
            ><DimensionHeading
              :label="dimension.label"
              :second="dimension.second"
              :host="dimension.host"
              :second-host="dimension.secondHost"
              :wraps="hostWraps"
            /></th>
            <th
              v-for="metric in metricColumns"
              :key="metric.key"
              :colspan="columns.length"
              :class="{
                'fwde-compare__group': true,
                sortable: true,
                columnSorted: state.sort === metric.key,
              }"
              :aria-sort="ariaSort(metric.key)"
            >
              <button
                type="button"
                class="fwde-table__sort"
                :title="translate('FeinwerkDataExploration_SortBy', metric.label)"
                @click="$emit('sort', metric.key)"
              >
                <span>{{ metric.label }}</span>
                <span
                  v-if="state.sort === metric.key"
                  :class="`sortIcon ${state.sortOrder}`"
                  aria-hidden="true"
                />
              </button>
            </th>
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
              v-for="metric in metricColumns"
              :key="metric.key"
            >
              <th
                v-for="(column, n) in columns"
                :key="`${metric.key}-${n}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__column': true,
                  'fwde-compare__group-start': n === 0,
                }"
                :title="column.title"
              >
                <span
                  :class="dotClasses(n)"
                  :data-name="dotName(n)"
                  aria-hidden="true"
                />
                <span class="fwde-compare__segment">{{ column.segmentTitle || column.title }}</span>
                <span
                  v-if="column.periodTitle"
                  class="fwde-compare__period"
                ><template
                  v-for="(word, w) in column.periodTitle.split(/\s+/)"
                  :key="w"
                >{{ w > 0 ? ' ' : '' }}<span
                  class="fwde-compare__word"
                >{{ word }}</span></template></span>
                <span
                  v-if="columnWarnings[n]"
                  class="fwde-compare__rawmark icon-warning"
                  role="img"
                  :aria-label="translate('FeinwerkDataExploration_RawCoverageColumnMark')"
                  :title="columnWarnings[n]"
                />
              </th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr
            v-if="total"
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
            >{{ dimension.key === 'label' ? total.label : '' }}</td>
            <template
              v-for="metric in metricColumns"
              :key="metric.key"
            >
              <td
                v-for="(column, n) in columns"
                :key="`${metric.key}-${n}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__cell': true,
                  'fwde-compare__group-start': n === 0,
                }"
                v-bind="columnErrors[n] ? {} : fewMark(total, metric.key, n)"
              >{{ columnErrors[n] ? '' : value(total, metric.key, n) }}</td>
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
                :hosts="hosts"
                :cut-ends="cutEnds"
              />
            </td>
            <template
              v-for="metric in metricColumns"
              :key="metric.key"
            >
              <td
                v-for="(column, n) in columns"
                :key="`${metric.key}-${n}`"
                :class="{
                  'fwde-table__number': true,
                  'fwde-compare__cell': true,
                  'fwde-compare__group-start': n === 0,
                  'fwde-cellbar': barStyle(row, metric.key, n) !== null,
                }"
                :style="barStyle(row, metric.key, n) || undefined"
              >
                <template v-if="!columnErrors[n]">
                  <span
                    class="fwde-compare__value"
                    v-bind="fewMark(row, metric.key, n)"
                  >{{ value(row, metric.key, n) }}</span>
                  <span
                    v-if="extra(row, metric.key, column, n)"
                    class="fwde-compare__extra"
                    v-bind="fewChangeMark(row, metric.key, n)"
                  >{{ extra(row, metric.key, column, n) }}</span>
                </template>
              </td>
            </template>
            <td class="fwde-table__menu">
              <RowMenu
                :label="rowLabel(row)"
                :can-break-down="state.dimensions.length < MAX_DIMENSIONS"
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
      v-if="totalsNote"
      class="fwde-table__overcount fwde-table__totals-note"
    >{{ translate('FeinwerkDataExploration_TotalsNumberConditions') }}</p>
    <FewVisitsNote
      v-if="showsFewNote"
      :visits-to-add="visitsToAdd"
      @add="$emit('add-visits')"
    />
    <p class="fwde-table__footer">
      {{ translate(rowCountKey(dataRows.length), formatNumber(dataRows.length)) }}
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
      v-if="dataRows.length >= state.limit"
      class="fwde-table__limit"
    >{{ translate('FeinwerkDataExploration_LimitReached') }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import {
  ComparisonsStoreInstance, Matomo, NumberFormatter, translate,
} from 'CoreHome';
import {
  changeFewVisits, fewVisitsMark, hasFewVisits, rateFewVisits,
} from './fewVisits';
import { hasShare } from './metricMeta';
import { Catalog, ComparisonColumn, ExplorationState } from './types';
import { ResultRow } from './api';
import {
  formatDuration, formatMetric, Formatters, rowCountKey,
} from './format';
import { shouldSortClientSide, sortByLabel } from './sorting';
import DimensionHeading from './DimensionHeading.vue';
import DimensionValues from './DimensionValues.vue';
import FewVisitsNote from './FewVisitsNote.vue';
import RowMenu from './RowMenu.vue';
import TableScroller from './TableScroller.vue';
import { roomyAfter, TableLayout } from './scrollEdges';
import { canFilterTo } from './rows';
import { hasNumberCondition } from './filterGroups';
import {
  changeKey, shareKey, valueKey,
} from './comparison';
import {
  barMaximum, cellBarWidth, fittingDimensions, headAndTail, naturalWidth,
} from './cellBars';
import { LABEL_COLUMNS, LABEL_JOIN } from './labels';
import {
  joinedHeading, joinsDimensions, onPhone, toggleOpened,
} from './joinedLabels';
import {
  cutAtEnd, headingHosts, joinedHosts, sharedHosts, shownRows, withoutHost,
} from './urlHost';
import { anyValueCut, opensOnClick, selectingIn } from './valueCut';
import { MAX_DIMENSIONS } from './state';
import { overcountUnit } from './additivity';

/** colours of the column dots: the plugin's series; Matomo's comparison colour wins */
const SERIES_COLOURS = 10;

export interface HeaderColumn {
  key: string;
  label: string;
  /** the joined dimension column's second heading line (the other dimensions' names) */
  second?: string;
  /** the host all its URLs share, named below the name (or the joined column's first line) */
  host?: string;
  /** the host under the joined column's second line */
  secondHost?: string;
}

/**
 * The free-form table while comparing: one column group per metric, one
 * column per comparison, the total row first; counts and sums with their share and a bar, period
 * columns with the change of the page's period against them.
 */
export default defineComponent({
  components: {
    DimensionHeading, DimensionValues, FewVisitsNote, RowMenu, TableScroller,
  },
  props: {
    /** the total row (fwde_total) first, then the own rows */
    rows: { type: Array as PropType<ResultRow[]>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    catalog: { type: Object as PropType<Catalog>, required: true },
    columns: { type: Array as PropType<ComparisonColumn[]>, required: true },
    /** by column index: the message of a column that could not be computed */
    columnErrors: { type: Object as PropType<Record<number, string>>, default: () => ({}) },
    /** by comparison column index: the raw data warning of the column's period */
    columnWarnings: { type: Object as PropType<Record<number, string>>, default: () => ({}) },
    actionScope: { type: Boolean, required: true },
    currencySymbol: { type: String, required: true },
    visitsLogEnabled: { type: Boolean, default: false },
    /** the metric the note of the grey values offers to add ('' = none) */
    visitsToAdd: { type: String, default: '' },
  },
  emits: ['sort', 'row-filter', 'row-breakdown', 'row-visits', 'full-values', 'add-visits'],
  data() {
    return {
      MAX_DIMENSIONS,
      /** two dimensions: the first at its natural width while the table fits */
      roomy: true,
      /** the scroller's last width; a shrunk table tries again only when it widens */
      boxWidth: 0,
      /** a shortened value is cut on screen (measureCut) */
      valuesCut: false,
      /** the link stays after shortening again (toggleFullValues) */
      holdCut: false,
      /** values opened by a click or tap, by valueCellKey (toggleValue) */
      openValues: {} as Record<string, boolean>,
      /** the line on grey values stood there last */
      fewNoted: false,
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
      const shown = shownRows(this.dataRows, this.hosts);
      return this.state.fullValues || (this.valuesCut && shown.some((row) => keys.some(
        (key) => row[key] !== undefined && headAndTail(String(row[key]))[1] !== '',
      )));
    },
    fullValuesLabel(): string {
      return translate(this.state.fullValues
        ? 'FeinwerkDataExploration_ShortenValues'
        : 'FeinwerkDataExploration_ShowFullValues');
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
    /** the host all values of a URL dimension share, by label column (shown once in the heading) */
    hosts(): Record<string, string> {
      const hosts = sharedHosts(this.rows, this.state.dimensions);
      return this.joined ? joinedHosts(hosts, this.valueKeys) : hosts;
    },
    /** the rows as their cells show them (paths where the heading names the host) */
    shownRows(): ResultRow[] {
      return shownRows(this.rows, this.hosts);
    },
    /** the dimension columns that key an opened value (valueCellKey) */
    valueKeys(): string[] {
      return LABEL_COLUMNS.slice(0, this.state.dimensions.length);
    },
    /** on a phone the dimensions of a row share one column (joinsDimensions) */
    joined(): boolean {
      return joinsDimensions(this.boxWidth, this.state.dimensions.length);
    },
    cutEnds(): string[] {
      return cutAtEnd(onPhone(this.boxWidth), this.state.dimensions);
    },
    /** on a phone a heading's host may break, so it never sets the column's width */
    hostWraps(): boolean {
      return onPhone(this.boxWidth);
    },
    dimensionColumns(): HeaderColumn[] {
      const name = (id: string) => this.catalog.dimensions.find((d) => d.id === id)?.name || id;
      const names = this.state.dimensions.map(name);
      const lineHosts = headingHosts(this.hosts, this.valueKeys);
      return (this.joined ? [joinedHeading(names)] : names.map((label) => [label, ''])).map(([label, second], i) => ({
        key: LABEL_COLUMNS[i],
        label,
        second,
        host: this.joined ? lineHosts[0] : this.hosts[LABEL_COLUMNS[i]] || '',
        secondHost: this.joined ? lineHosts[1] : '',
      }));
    },
    metricColumns(): HeaderColumn[] {
      return this.state.metrics.map((id) => {
        const metric = this.catalog.metrics.find((m) => m.id === id);
        const label = metric && this.actionScope && metric.nameInActionScope
          ? metric.nameInActionScope
          : metric?.name || id;
        return { key: id, label };
      });
    },
    lastDimension(): string {
      return this.dimensionColumns[this.dimensionColumns.length - 1].key;
    },
    /** the dimension columns only as wide as their values (all but the last) */
    fitting(): string[] {
      return fittingDimensions(
        this.shownRows,
        this.dimensionColumns.map((column) => column.key),
        this.roomy,
        this.state.fullValues,
      );
    },
    /** long values of those columns shown on one line at their natural width */
    natural(): boolean {
      return naturalWidth(
        this.shownRows,
        this.dimensionColumns.map((column) => column.key),
        this.roomy,
        this.state.fullValues,
      );
    },
    /**
     * What each count's bars are measured against: the metric's largest value in all its columns,
     * so a smaller segment shows smaller bars (sorting does not change it).
     */
    barMaxima(): Record<string, number> {
      const maxima: Record<string, number> = {};
      this.state.metrics.filter((id) => hasShare(id)).forEach((id) => {
        maxima[id] = barMaximum(this.rows, this.columns.map((_, n) => valueKey(id, n)));
      });
      return maxima;
    },
    total(): ResultRow|null {
      return this.rows.find((row) => row.fwde_total) || null;
    },
    /** a rate or change in grey is in the table: the line below says what grey means */
    marksFewVisits(): boolean {
      const suffixes = this.columns.map((column, n) => (n === 0 ? '' : `__c${n}`))
        .filter((suffix, n) => !this.columnErrors[n]);
      // the total row shows no changes
      return hasFewVisits(this.dataRows, this.state.metrics, suffixes)
        || (this.total !== null && suffixes.some((suffix) => this.state.metrics.some((metric) => (
          rateFewVisits(this.total as ResultRow, metric, suffix) !== null
        ))));
    },
    /** a compared column is still to come (they load one after another, after the own one) */
    columnsLoading(): boolean {
      return this.columns.some((column, n) => n > 0 && !this.columnErrors[n]
        && !this.rows.some((row) => this.state.metrics.some((id) => valueKey(id, n) in row)));
    },
    /** the line, which stays while the columns load again: it holds the focus of its own link */
    showsFewNote(): boolean {
      return this.marksFewVisits || (this.fewNoted && this.columnsLoading);
    },
    /** the total row and the shares count the rows a number condition hides: say so */
    totalsNote(): boolean {
      return this.total !== null && hasNumberCondition(this.state.filters);
    },
    dataRows(): ResultRow[] {
      return this.rows.filter((row) => !row.fwde_total);
    },
    sortedRows(): ResultRow[] {
      if (!shouldSortClientSide(this.dataRows.length, this.state.limit, this.state.sort)) {
        return this.dataRows;
      }
      return sortByLabel(this.dataRows, this.state.sort, this.state.sortOrder, Matomo.language);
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
      this.holdCut = false;
      this.openValues = {};
    },
    // full values on or off: values opened one by one follow (shortened again)
    'state.fullValues': function fullValuesChanged() {
      this.openValues = {};
    },
    showsFewNote: {
      immediate: true,
      handler(shown: boolean) {
        this.fewNoted = shown;
      },
    },
  },
  methods: {
    /** a long value that a click shows in full (not while every value shows in full) */
    opensCell(row: Record<string, unknown>, key: string): boolean {
      return !this.state.fullValues && this.cellKeys(key)
        .some((part) => opensOnClick(withoutHost(row[part], this.hosts[part])));
    },
    /** the values a dimension cell shows: its own, or on a phone every dimension of the row */
    cellKeys(key: string): string[] {
      return this.joined ? this.valueKeys : [key];
    },
    cellTitle(row: Record<string, unknown>, key: string): string {
      return this.cellKeys(key).map((part) => String(row[part])).join(LABEL_JOIN);
    },
    onLayout(layout: TableLayout) {
      this.roomy = roomyAfter(this.roomy, this.natural, layout, this.boxWidth);
      if (layout.width !== this.boxWidth) {
        this.holdCut = false;
      }
      this.boxWidth = layout.width;
      this.$nextTick(this.measureCut);
    },
    translate,
    rowCountKey,
    formatNumber(value: number): string {
      return NumberFormatter.formatNumber(value, 0, 0);
    },
    value(row: ResultRow, metric: string, n: number): string {
      const raw = row[valueKey(metric, n)];
      if (raw === null || raw === undefined || raw === '') {
        return '';
      }
      return formatMetric(metric, Number(raw), this.formatters);
    },
    /** grey with the reason on hover when few visits are behind a rate */
    fewMark(row: ResultRow, metric: string, n: number) {
      return fewVisitsMark(rateFewVisits(row, metric, n === 0 ? '' : `__c${n}`), translate);
    },
    /** the same for a change: the visits it rests on (changeFewVisits) */
    fewChangeMark(row: ResultRow, metric: string, n: number) {
      return fewVisitsMark(changeFewVisits(row, metric, n), translate);
    },
    /** a column of another period shows the change against it, every other one its shares */
    isChange(column: ComparisonColumn): boolean {
      return column.kind === 'period' || column.kind === 'both';
    },
    /** the share (own and segment columns, counts and sums) or the change (period columns) */
    extra(row: ResultRow, metric: string, column: ComparisonColumn, n: number): string {
      if (this.isChange(column)) {
        const change = row[changeKey(metric, n)];
        if (change === null || change === undefined) {
          return '';
        }
        const formatted = NumberFormatter.formatPercent(Number(change), 1, 0);
        return Number(change) > 0 ? `+${formatted}` : formatted;
      }
      const share = row[shareKey(metric, n)];
      if (!hasShare(metric) || share === null || share === undefined) {
        return '';
      }
      return NumberFormatter.formatPercent(Number(share), 1, 0);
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
        shownRows([row], this.hosts)[0],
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
      const cut = anyValueCut(this.$el);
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
    /** the cell's bar behind a count or sum of a column that has values; null otherwise */
    barStyle(row: ResultRow, metric: string, n: number): Record<string, string>|null {
      if (this.columnErrors[n] || row.fwde_total || !(metric in this.barMaxima)) {
        return null;
      }
      const width = cellBarWidth(row[valueKey(metric, n)], this.barMaxima[metric]);
      return width === null ? null : { '--fwde-bar': `${width}%` };
    },
    /** the dot of a column in Matomo's comparison colour (its comparison box, the trend's lines) */
    dotClasses(n: number): string[] {
      return [
        'fwde-compare__dot',
        'fwde-chart__series',
        `fwde-chart__series-${(n % SERIES_COLOURS) + 1}`,
        'comparison-series-color',
      ];
    },
    dotName(n: number): string {
      return ComparisonsStoreInstance.getSeriesColorName(n, 0);
    },
    rowLabel(row: ResultRow): string {
      return LABEL_COLUMNS.filter((column) => row[column] !== undefined)
        .map((column) => String(row[column])).join(LABEL_JOIN);
    },
    filterReason(row: ResultRow): string {
      return canFilterTo(row) ? '' : translate('FeinwerkDataExploration_NoFilterForRow');
    },
    visitsReason(row: ResultRow): string {
      if (!this.visitsLogEnabled) {
        return translate('FeinwerkDataExploration_VisitsLogDisabled');
      }
      return row.segment ? '' : translate('FeinwerkDataExploration_NoVisitsForRow');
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
