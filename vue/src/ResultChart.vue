<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div
    ref="root"
    class="fwde-chart"
  >
    <div class="fwde-chart__header">
      <label class="fwde-chart__metric">
        <span class="fwde-field__label">
          {{ translate('FeinwerkDataExploration_ChartMetric') }}
        </span>
        <select
          class="browser-default fwde-select"
          :value="metric"
          @change="onMetric"
        >
          <option
            v-for="option in metricOptions"
            :key="option.id"
            :value="option.id"
          >{{ option.name }}</option>
        </select>
      </label>
      <SegmentedSwitch
        v-if="showTypeSwitch"
        class="fwde-chart__type"
        :options="typeSwitch"
        :model-value="chartType"
        :label="translate('FeinwerkDataExploration_ChartType')"
        @update:model-value="$emit('chart-type', $event)"
      />
      <p
        v-if="note"
        class="fwde-chart__note"
      >{{ note }}</p>
    </div>
    <!-- as high as the chart it stands for: the table below does not jump -->
    <div
      v-if="chartType === 'trend' && trendLoading"
      class="fwde-chart__loading"
    >
      <ActivityIndicator
        :loading="true"
        :loading-message="translate('FeinwerkDataExploration_LoadingTrend')"
      />
    </div>
    <p
      v-else-if="noPointArchived"
      class="fwde-chart__none"
    >
      {{ translate(noPointArchived) }}
      <template v-if="showTypeSwitch">
        {{ translate('FeinwerkDataExploration_TrendNoneBars') }}
      </template>
    </p>
    <div
      v-else-if="chartType === 'donut'"
      class="fwde-chart__donut"
    >
      <svg
        class="fwde-chart__donut-svg"
        viewBox="0 0 200 200"
        width="200"
        height="200"
        role="img"
        :aria-label="donutLabel"
      >
        <path
          v-for="(slice, index) in donut.slices"
          :key="index"
          :class="['fwde-chart__slice', sliceColour(slice, index)]"
          :d="donutPath(index)"
        ><title>{{ sliceTitle(slice) }}</title></path>
        <text
          class="fwde-chart__donut-total"
          x="100"
          y="93"
          text-anchor="middle"
          dominant-baseline="central"
        >{{ format(donut.total) }}</text>
        <text
          class="fwde-chart__donut-metric"
          x="100"
          y="118"
          text-anchor="middle"
          dominant-baseline="central"
        >{{ metricName }}</text>
      </svg>
      <ul class="fwde-chart__donut-legend">
        <li
          v-for="(slice, index) in donut.slices"
          :key="index"
        >
          <span
            :class="['fwde-chart__swatch', sliceColour(slice, index)]"
            aria-hidden="true"
          />
          <span
            class="fwde-chart__donut-name"
            :title="titleText(sliceName(slice))"
          >{{ sliceName(slice) }}</span>
          <span class="fwde-chart__donut-value">{{ format(slice.value) }}</span>
          <span class="fwde-chart__donut-share">{{ sharePercent(slice.share) }}</span>
        </li>
      </ul>
    </div>
    <div
      v-else-if="chartType !== 'trend' || model.series.length"
      class="fwde-chart__plot"
    >
      <!-- the bars name URLs by their paths: their host once, as the table's heading does -->
      <p
        v-if="hostCaption"
        class="fwde-chart__host"
      >{{ hostCaption }}</p>
      <svg
        class="fwde-chart__svg"
        :width="width"
        :height="height"
        :viewBox="`0 0 ${width} ${height}`"
        role="img"
        :aria-label="ariaLabel"
        :tabindex="model.type === 'line' ? 0 : undefined"
        @mouseleave="hoverIndex = null"
        @blur="hoverIndex = null"
        @focus="onFocus"
        @keydown="onKey"
      >
        <g v-if="model.type === 'bar'">
          <g
            v-for="tick in model.scale.ticks"
            :key="`grid${tick}`"
          >
            <line
              class="fwde-chart__grid"
              :x1="barX(tick)"
              :x2="barX(tick)"
              :y1="TOP"
              :y2="barAreaBottom"
            />
            <text
              class="fwde-chart__tick"
              :x="barX(tick)"
              :y="barAreaBottom + 16"
              text-anchor="middle"
            >{{ formatTick(tick) }}</text>
          </g>
          <template v-if="model.series.length > 1">
            <g
              v-for="(category, index) in model.categories"
              :key="`group${index}`"
              class="fwde-chart__group"
            >
              <text
                class="fwde-chart__category"
                :x="labelX"
                :y="labelsAbove ? barY(index) + LABEL_MIDDLE : barY(index) + bandHeight / 2"
                :text-anchor="labelsAbove ? 'start' : 'end'"
                dominant-baseline="central"
              >{{ shownLabels[index] }}</text>
              <text
                v-if="firstLine"
                class="fwde-chart__category-more"
                :x="labelX"
                :y="barY(index) + LABEL_MIDDLE + MORE_LINE"
                dominant-baseline="central"
              >{{ moreLabels[index] }}</text>
              <g
                v-for="(series, seriesIndex) in model.series"
                :key="`group${index}-${seriesIndex}`"
              >
                <title>{{ groupTitle(series, series.points[index]) }}</title>
                <template v-if="series.points[index].value !== null">
                  <rect
                    :class="['fwde-chart__bar', ...seriesClasses(seriesIndex, series)]"
                    :data-name="seriesColourName(seriesIndex, series)"
                    :x="Math.min(barX(0), barX(series.points[index].value || 0))"
                    :y="groupBarY(index, seriesIndex)"
                    :width="Math.max(1, Math.abs(barX(series.points[index].value || 0) - barX(0)))"
                    :height="GROUP_BAR_HEIGHT - 2"
                    rx="2"
                  />
                  <text
                    class="fwde-chart__value fwde-chart__value--grouped"
                    :x="Math.max(barX(0), barX(series.points[index].value || 0)) + 6"
                    :y="groupBarY(index, seriesIndex) + (GROUP_BAR_HEIGHT - 2) / 2"
                    dominant-baseline="central"
                  >{{ format(series.points[index].value) }}</text>
                </template>
              </g>
            </g>
          </template>
          <g
            v-for="(point, index) in model.series.length > 1 ? [] : model.series[0].points"
            :key="`bar${index}`"
          >
            <title>{{ point.label }}: {{ format(point.value) }}</title>
            <text
              class="fwde-chart__category"
              :x="labelX"
              :y="labelsAbove ? barY(index) + LABEL_MIDDLE : barY(index) + BAR_HEIGHT / 2"
              :text-anchor="labelsAbove ? 'start' : 'end'"
              dominant-baseline="central"
            >{{ shownLabels[index] }}</text>
            <text
              v-if="firstLine"
              class="fwde-chart__category-more"
              :x="labelX"
              :y="barY(index) + LABEL_MIDDLE + MORE_LINE"
              dominant-baseline="central"
            >{{ moreLabels[index] }}</text>
            <rect
              class="fwde-chart__bar fwde-chart__series-1"
              :x="Math.min(barX(0), barX(point.value || 0))"
              :y="barTop(index) + 3"
              :width="Math.max(1, Math.abs(barX(point.value || 0) - barX(0)))"
              :height="BAR_HEIGHT - 6"
              rx="2"
            />
            <text
              class="fwde-chart__value"
              :x="Math.max(barX(0), barX(point.value || 0)) + 6"
              :y="barTop(index) + BAR_HEIGHT / 2"
              dominant-baseline="central"
            >{{ format(point.value) }}</text>
          </g>
        </g>
        <g v-else>
          <g
            v-for="tick in model.scale.ticks"
            :key="`grid${tick}`"
          >
            <line
              class="fwde-chart__grid"
              :x1="LINE_LEFT"
              :x2="width - LINE_RIGHT"
              :y1="lineY(tick)"
              :y2="lineY(tick)"
            />
            <text
              class="fwde-chart__tick fwde-chart__value-tick"
              :x="LINE_LEFT - 8"
              :y="lineY(tick)"
              text-anchor="end"
              dominant-baseline="central"
            >{{ formatTick(tick) }}</text>
          </g>
          <text
            v-for="(category, index) in model.categories"
            v-show="axis.ticks.includes(index)"
            :key="`cat${index}`"
            class="fwde-chart__tick fwde-chart__category-tick"
            :x="axisLabelPlace(lineX(index), axisLabel(category), width).x"
            :y="LINE_HEIGHT - 10"
            :text-anchor="axisLabelPlace(lineX(index), axisLabel(category), width).anchor"
          >{{ axisLabel(category) }}</text>
          <template
            v-for="(category, index) in model.categories"
            :key="`daygrid${index}`"
          >
            <line
              v-if="axis.ticks.includes(index)"
              class="fwde-chart__grid fwde-chart__day-grid"
              :x1="lineX(index)"
              :x2="lineX(index)"
              :y1="LINE_TOP"
              :y2="LINE_HEIGHT - LINE_BOTTOM"
            />
          </template>
          <!-- from here on the points are counted the new way -->
          <g
            v-if="change"
            class="fwde-chart__change"
          >
            <line
              :x1="change.x"
              :x2="change.x"
              :y1="LINE_TOP"
              :y2="LINE_HEIGHT - LINE_BOTTOM"
            />
            <text
              :x="axisLabelPlace(change.x, change.date, width).x"
              :y="LINE_TOP - 3"
              :text-anchor="axisLabelPlace(change.x, change.date, width).anchor"
            >{{ change.date }}</text>
          </g>
          <g
            v-for="(series, seriesIndex) in model.series"
            :key="`series${seriesIndex}`"
            :class="seriesClasses(seriesIndex, series)"
            :data-name="seriesColourName(seriesIndex, series)"
          >
            <path
              :class="{ 'fwde-chart__line': true, 'fwde-chart__line--dashed': series.dashed }"
              :d="paths[seriesIndex].whole"
            />
            <path
              v-if="paths[seriesIndex].partial"
              class="fwde-chart__line fwde-chart__line--partial"
              :d="paths[seriesIndex].partial"
            />
            <template
              v-for="(point, index) in series.points"
              :key="`point${index}`"
            >
              <circle
                v-if="point.value !== null && showsDot(series.points, index)"
                class="fwde-chart__point"
                :cx="lineX(index)"
                :cy="lineY(point.value)"
                r="3.5"
              />
            </template>
          </g>
          <rect
            v-for="(category, index) in model.categories"
            :key="`hover${index}`"
            class="fwde-chart__hover"
            :x="hoverX(index)"
            :y="LINE_TOP"
            :width="hoverWidth"
            :height="LINE_HEIGHT - LINE_TOP - LINE_BOTTOM"
            tabindex="-1"
            @mouseenter="hoverIndex = index"
            @focus="hoverIndex = index"
          />
        </g>
      </svg>
      <div
        v-if="model.type === 'line' && hoverIndex !== null && tooltipRows.length"
        class="ui-tooltip fwde-chart__tooltip"
        :style="tooltipStyle"
        role="presentation"
      >
        <div class="ui-tooltip-content">
          <h3 class="evolution-tooltip-header">
            {{ tooltipTitle }}
          </h3>
          <div
            v-for="row in tooltipRows"
            :key="row.key"
            class="fwde-chart__tooltip-row"
          >
            <span
              :class="[...row.classes, 'tooltip-series-color']"
              :data-name="row.colourName"
            /> <strong>{{ row.value }}</strong> {{ row.label }}
          </div>
        </div>
      </div>
    </div>
    <p
      v-if="axisTitle && model.type === 'line' && !(chartType === 'trend' && trendLoading)"
      class="fwde-chart__axis-title"
    >{{ axisTitle }}</p>
    <ul
      v-if="showsLegend && !noPointArchived && !(chartType === 'trend' && trendLoading)"
      class="fwde-chart__legend"
    >
      <li
        v-for="(series, seriesIndex) in model.series"
        :key="`${seriesIndex}-${series.label}`"
        class="fwde-chart__legend-item"
      >
        <span
          :class="[
            ...seriesClasses(seriesIndex, series),
            'fwde-chart__swatch',
            { 'fwde-chart__swatch--dashed': series.dashed },
          ]"
          :data-name="seriesColourName(seriesIndex, series)"
          aria-hidden="true"
        />
        {{ series.label }}
      </li>
    </ul>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import {
  ActivityIndicator, ComparisonsStoreInstance, Matomo, NumberFormatter, translate,
} from 'CoreHome';
import {
  Catalog, ChartType, ComparisonColumn, ExplorationState,
} from './types';
import { ResultRow, TrendRow } from './api';
import { changeAt, compareTimeModel, trendModel } from './trend';
import { columnLabel } from './comparison';
import { PivotValue } from './pivot';
import SegmentedSwitch from './SegmentedSwitch.vue';
import {
  formatDay, formatDuration, formatHour, formatMetric, Formatters, formatTrendPoint, trendPointSpan,
  TrendUnit,
} from './format';
import {
  axisLabelPlace, axisTicks, canTrend, ChartModel, chartModel, ChartPoint, ChartSeries,
  compareBarModel,
  donutArc, DonutModel, donutModel, DonutSlice, firstLineDimensions, linePaths, TIME_DIMENSIONS,
  truncateLabel, truncateLabels,
} from './chart';
import { LABEL_JOIN, NARROW_PAGE_QUERY, NARROW_WIDTH } from './labels';
import { titleText } from './tooltip';
import { tableLimit } from './state';
import { sharedHosts } from './urlHost';
import { dayColumns, ShownAs } from './shownValue';

const TOP = 8;
const BAR_HEIGHT = 26;
/** grouped bars while comparing: one bar per comparison column, a gap between the rows */
const GROUP_BAR_HEIGHT = 16;
const GROUP_GAP = 10;
const AXIS_HEIGHT = 26;
/** the height of a label's own line, its text nearer to its own bar than to the one above */
const LABEL_LINE = 24;
const LABEL_MIDDLE = 15;
/** what a label's second line adds */
const MORE_LINE = 17;
/** the free space at the end of such a line: wide letters take more than CHAR_WIDTH */
const LABEL_MARGIN = 8;
/** where the labels and bars start on a narrow chart */
const NARROW_LEFT = 4;
// Matomo's evolution graph: a flat plot, three value ticks, a date label about every 150 pixels
const LINE_HEIGHT = 210;
const LINE_TICKS = 2;
const LINE_LEFT = 64;
const LINE_RIGHT = 16;
const LINE_TOP = 12;
const LINE_BOTTOM = 34;
const VALUE_SPACE = 80;
const CHAR_WIDTH = 7;
/** the labels beside the bars take at most this share of the chart, at least LABEL_MIN pixels */
const LABEL_SHARE = 0.45;
const LABEL_MIN = 60;
/** the most a tooltip takes of a wide chart, as Matomo's own tooltips */
const TOOLTIP_WIDTH = 600;
/** colours of lines and legend (--fwde-series-1 to -10, with dark variants) */
const SERIES_COLOURS = 10;

export interface MetricOption {
  id: string;
  name: string;
}

export default defineComponent({
  components: { ActivityIndicator, SegmentedSwitch },
  props: {
    rows: { type: Array as PropType<ResultRow[]>, required: true },
    state: { type: Object as PropType<ExplorationState>, required: true },
    catalog: { type: Object as PropType<Catalog>, required: true },
    metric: { type: String, required: true },
    actionScope: { type: Boolean, required: true },
    currencySymbol: { type: String, required: true },
    hourLabels: { type: Array as PropType<string[]>, default: () => [] },
    periodDays: { type: Array as PropType<string[]|null>, default: null },
    /** days of the period whose figures are missing (a note above the chart says so) */
    missingDays: { type: Array as PropType<string[]>, default: () => [] },
    /** the same for the trend, with the days of compared periods: first and last day of each run */
    missingRuns: { type: Array as PropType<[string, string][]>, default: () => [] },
    /** while comparing, per column: the period's days at whose place its own day has none */
    columnMissingDays: { type: Array as PropType<string[][]>, default: () => [] },
    /** bars or the trend; the page decides (chartTypeFor) */
    chartType: { type: String as PropType<ChartType>, default: 'bar' },
    /** the "Bars | Trend" switch: a trend is possible and the table has two rows or more */
    showTypeSwitch: { type: Boolean, default: false },
    trendRows: { type: Array as PropType<TrendRow[]|null>, default: null },
    trendLoading: { type: Boolean, default: false },
    /** an archived result's trend: what its points are, and how many of them the archive lacks */
    trendUnit: { type: String as PropType<TrendUnit>, default: 'day' },
    trendMissing: { type: Number, default: 0 },
    /** ... and whether a row is not among those the archive keeps at some of them */
    trendCut: { type: Boolean, default: false },
    /** ... and the first day counted the new way after points counted the earlier way */
    trendChanged: { type: String as PropType<string|null>, default: null },
    /** lines of a line chart (free: 5) */
    maxLines: { type: Number, default: 5 },
    /**
     * the row limit of the rows given: the page's own request for every row of a time dimension
     * asks with the largest limit; 0 = the table's
     */
    rowLimit: { type: Number, default: 0 },
    /** comparison columns: one line per column (time dimension) or one bar per column and row */
    compareColumns: { type: Array as PropType<ComparisonColumn[]>, default: () => [] },
    /** why the donut cannot show the chart metric (a lang key), null when it can (donutBlocker) */
    donutReason: { type: String as PropType<string|null>, default: null },
    /** the exact rest of a cut table for the chart metric ("Others"), null when not calculated */
    othersValue: { type: Number as PropType<number|null>, default: null },
    /** lang key: why the donut's "Others" lacks the cut rows (loading, failed); '' when complete */
    othersNote: { type: String, default: '' },
    /** the pivot's values: one bar or line per value, bars only */
    pivotValues: { type: Array as PropType<PivotValue[]>, default: () => [] },
  },
  emits: ['metric', 'chart-type'],
  data() {
    return {
      width: 800,
      /** the page shows one column (NARROW_PAGE_QUERY), measured with the chart's width */
      narrowPage: false,
      observer: null as ResizeObserver|null,
      TOP,
      BAR_HEIGHT,
      GROUP_BAR_HEIGHT,
      MORE_LINE,
      LABEL_MIDDLE,
      LINE_HEIGHT,
      LINE_LEFT,
      LINE_RIGHT,
      LINE_TOP,
      LINE_BOTTOM,
      SERIES_COLOURS,
      /** the day (category) under the mouse: its tooltip and dots */
      hoverIndex: null as number|null,
    };
  },
  mounted() {
    const root = this.$refs.root as HTMLElement;
    this.measure(root);
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure(root));
      this.observer.observe(root);
    }
  },
  beforeUnmount() {
    if (this.observer) {
      this.observer.disconnect();
    }
  },
  computed: {
    model(): ChartModel {
      if (this.chartType === 'trend') {
        const trend = trendModel(this.trendRows || [], this.metric, {
          hourLabels: this.hourLabels,
          tableRows: this.rows.length,
          tickCount: LINE_TICKS,
          missingRuns: this.missingRuns,
          emptyLines: this.columnMissingDays.flatMap((days, n) => (days.length ? [n] : [])),
        });
        // comparison line n is column n: named as table and bars name it, not by the server
        const columns = this.compareColumns;
        return columns.length > 1 ? {
          ...trend,
          series: trend.series.map((series) => {
            const column = series.line === undefined ? undefined : columns[series.line];
            return series.comparison && column ? { ...series, label: columnLabel(column) } : series;
          }),
        } : trend;
      }
      // about 70 pixels per axis label; the line chart's axis is vertical and always fits five
      return this.rowsModel(this.state.dimensions.some((id) => TIME_DIMENSIONS.includes(id))
        ? LINE_TICKS
        : Math.min(5, Math.max(2, Math.floor(this.barPlotWidth / 70))));
    },
    /**
     * the labels of the bars drawn (the top rows only), from a model with any axis: the model's
     * axis reads the plot width, which the labels' width decides
     */
    drawnLabels(): string[] {
      return this.chartType === 'trend' ? [] : this.rowsModel(LINE_TICKS).categories;
    },
    /** URL columns whose values all share one host (bars name them by the path) */
    hosts(): Record<string, string> {
      return sharedHosts(this.rows, this.state.dimensions);
    },
    /** how the bars are named, as in the tables */
    shownAs(): ShownAs {
      return {
        hosts: this.hosts,
        notDefined: translate('FeinwerkDataExploration_NotDefinedShort'),
        days: dayColumns(this.state),
        language: Matomo.language,
      };
    },
    /** the host the bars leave out of their labels, '' where they keep the whole URLs */
    hostCaption(): string {
      if (this.chartType === 'donut' || this.model.type !== 'bar') {
        return '';
      }
      const hosts = Object.values(this.hosts);
      return hosts.filter((host, i) => hosts.indexOf(host) === i).join(' · ');
    },
    /** lines of several rows, values or comparison columns: a legend and the line's name */
    showsLegend(): boolean {
      if (this.model.type === 'bar') {
        return this.model.series.length > 1;
      }
      return this.state.dimensions.length > 1 || this.pivotValues.length > 0
        || this.chartType === 'trend' || this.compareColumns.length > 1;
    },
    /** the height of one row: a single bar, or one bar per comparison column */
    bandHeight(): number {
      const count = this.model.series.length;
      const bars = count > 1 ? count * GROUP_BAR_HEIGHT + GROUP_GAP : BAR_HEIGHT;
      return bars + this.labelSpace;
    },
    /**
     * a bar chart on a phone or tablet (or narrower than a phone line anywhere), or one of more
     * than three dimensions: each label on its own line above its bar or group of bars (decided
     * without the chart's model, which reads the plot width; line charts ignore it)
     */
    labelsAbove(): boolean {
      return this.chartType !== 'trend' && (this.narrowPage || this.width < NARROW_WIDTH
        || this.state.dimensions.length > 3);
    },
    /** the height of a label above its bars, 0 beside them */
    labelSpace(): number {
      if (!this.labelsAbove) {
        return 0;
      }
      return this.firstLine ? LABEL_LINE + MORE_LINE : LABEL_LINE;
    },
    /**
     * a label of four or five dimensions that does not fit on its line gets two: how many
     * dimensions stand on the first one, 0 = one line
     */
    firstLine(): number {
      const count = this.state.dimensions.length;
      return this.labelsAbove && count > 3
        ? firstLineDimensions(this.drawnLabels, this.labelChars, count) : 0;
    },
    labelX(): number {
      return this.labelsAbove ? NARROW_LEFT : this.labelWidth;
    },
    /** where the value axis starts */
    plotLeft(): number {
      return this.labelsAbove ? NARROW_LEFT : this.labelWidth + 12;
    },
    /** the donut disabled with its reason as tooltip */
    typeSwitch(): { value: string, label: string, disabled: boolean, title?: string }[] {
      return this.typeOptions.map((option) => ({
        value: option.type,
        label: option.label,
        disabled: option.reason !== null,
        title: option.reason ? translate(option.reason) : undefined,
      }));
    },
    typeOptions(): { type: ChartType, label: string, reason: string|null }[] {
      const options: { type: ChartType, label: string, reason: string|null }[] = [
        { type: 'bar', label: translate('FeinwerkDataExploration_ChartTypeBars'), reason: null },
      ];
      if (canTrend(this.state)) {
        options.push({
          type: 'trend',
          label: translate('FeinwerkDataExploration_ChartTypeTrend'),
          // with a pivot the chart offers bars only
          reason: this.pivotValues.length ? 'FeinwerkDataExploration_ReasonNotWithPivot' : null,
        });
      }
      options.push({
        type: 'donut',
        label: translate('FeinwerkDataExploration_ChartTypeDonut'),
        reason: this.donutReason,
      });
      return options;
    },
    /** the donut of the chart metric: the largest rows and "Others" */
    donut(): DonutModel {
      return donutModel(this.rows, this.metric, this.othersValue, 9);
    },
    donutLabel(): string {
      const option = this.metricOptions.find((o) => o.id === this.metric);
      const name = translate('FeinwerkDataExploration_ChartTypeDonut');
      return option ? `${name}: ${option.name}` : name;
    },
    metricOptions(): MetricOption[] {
      return this.state.metrics.map((id) => {
        const metric = this.catalog.metrics.find((m) => m.id === id);
        const name = metric && this.actionScope && metric.nameInActionScope
          ? metric.nameInActionScope
          : metric?.name || id;
        return { id, name };
      });
    },
    metricName(): string {
      return this.metricOptions.find((m) => m.id === this.metric)?.name || this.metric;
    },
    height(): number {
      if (this.model.type === 'line') {
        return LINE_HEIGHT;
      }
      return TOP + this.model.categories.length * this.bandHeight + AXIS_HEIGHT;
    },
    /** the width of the labels beside the bars: the longest one drawn, at most LABEL_SHARE */
    labelWidth(): number {
      const longest = Math.max(0, ...this.drawnLabels.map((label) => label.length));
      const wanted = Math.max(LABEL_MIN, longest * CHAR_WIDTH + 8);
      return Math.min(Math.round(this.width * LABEL_SHARE), wanted);
    },
    /** the bars' labels, shortened per dimension alike in every row where they do not fit */
    shownLabels(): string[] {
      const { categories } = this.model;
      if (!this.firstLine) {
        return truncateLabels(categories, this.labelChars, this.state.dimensions.length);
      }
      const lines = categories.map((category) => this.labelLine(category, 0));
      return truncateLabels(lines, this.labelChars, this.firstLine);
    },
    /** the second lines of the bars' labels */
    moreLabels(): string[] {
      const count = this.state.dimensions.length - this.firstLine;
      const lines = this.model.categories.map((category) => this.labelLine(category, 1));
      return truncateLabels(lines, this.labelChars, count);
    },
    labelChars(): number {
      if (this.labelsAbove) {
        return Math.max(4, Math.floor((this.width - NARROW_LEFT - LABEL_MARGIN) / CHAR_WIDTH));
      }
      return Math.max(4, Math.floor((this.labelWidth - 8) / CHAR_WIDTH));
    },
    barPlotWidth(): number {
      return Math.max(40, this.width - this.plotLeft - VALUE_SPACE);
    },
    barAreaBottom(): number {
      return TOP + this.model.categories.length * this.bandHeight;
    },
    /** what the time axis shows: days, the hours of a day, or other values (weekdays) */
    axisKind(): 'day'|'hour'|'other' {
      const { categories } = this.model;
      // weeks and months: a label every few of them, in any step
      if (!categories.length || this.longUnit) {
        return 'other';
      }
      if (categories.every((c) => /^\d{4}-\d{2}-\d{2}$/.test(c))) {
        return 'day';
      }
      const isHour = (c: string) => this.hourLabels.includes(c) || /^\d{1,2}$/.test(c);
      return categories.every(isHour) ? 'hour' : 'other';
    },
    /** the points are weeks or months */
    longUnit(): boolean {
      return this.chartType === 'trend' && this.trendUnit !== 'day';
    },
    /** the one day whose hours the axis shows, '' otherwise */
    hoursOfDay(): string {
      const days = this.periodDays || [];
      return this.axisKind === 'hour' && days.length === 1 ? days[0] : '';
    },
    /** under the axis: whose hours it shows, or that a point is a week or a month */
    axisTitle(): string {
      if (this.longUnit) {
        const isDrawn = this.model.series.some((line) => line.points.some((p) => p.value !== null));
        const isWeek = this.trendUnit === 'week';
        const title = isDrawn ? translate(isWeek
          ? 'FeinwerkDataExploration_TrendWeeks' : 'FeinwerkDataExploration_TrendMonths') : '';
        // what a dotted line means, where the chart draws one
        return this.paths.some((path) => path.partial !== '') ? `${title} ${translate(isWeek
          ? 'FeinwerkDataExploration_TrendPartialWeek'
          : 'FeinwerkDataExploration_TrendPartialMonth')}` : title;
      }
      return this.hoursOfDay
        ? translate('FeinwerkDataExploration_TrendHours', this.dayLabel(this.hoursOfDay, true))
        : '';
    },
    /** each line's ways, the one to a week or month that is not complete apart */
    paths(): { whole: string, partial: string }[] {
      return this.model.series.map((series) => linePaths(series.points, this.lineX, this.lineY));
    },
    /** the line before the first point counted the new way, and its date */
    change(): { index: number, x: number, date: string }|null {
      const index = this.chartType === 'trend'
        ? changeAt(this.trendRows || [], this.trendChanged) : null;
      return index === null ? null : {
        index,
        x: (this.lineX(index - 1) + this.lineX(index)) / 2,
        date: formatTrendPoint(this.trendChanged || '', 'week', Matomo.language),
      };
    },
    /** how the earlier points are counted, and that a row without a line has no figures there */
    earlierNotes(): string[] {
      const hasValue = (index: number) => this.model.series
        .some((line) => !!line.points[index] && line.points[index].value !== null);
      const earlier = this.model.categories.map((_day, index) => index)
        .filter((index) => this.isEarlier(index) && hasValue(index));
      if (!earlier.length) {
        return [];
      }
      const notCounted = this.model.series.some((line) => line.points
        .some((point) => point.value !== null)
        && earlier.every((index) => !line.points[index] || line.points[index].value === null));
      // a day that could not be calculated again can stand between two that were
      const { change } = this;
      const isBefore = !!change && !this.model.series.some((line) => line.points
        .slice(0, change.index)
        .some((point, index) => point.value !== null && !this.isEarlier(index)));
      // every point counted so: the note above the result says it already
      const isAll = this.model.series.every((line) => line.points
        .every((point, index) => point.value === null || this.isEarlier(index)));
      return [
        ...(change && isBefore ? [translate('FeinwerkDataExploration_TrendEarlierBefore', change.date)] : []),
        ...((change && isBefore) || isAll ? [] : [translate('FeinwerkDataExploration_TrendEarlierNote')]),
        ...(notCounted ? [translate('FeinwerkDataExploration_TrendEarlierRows')] : []),
      ];
    },
    tooltipTitle(): string {
      const index = this.hoverIndex === null ? 0 : this.hoverIndex;
      const category = this.model.categories[index] || '';
      const row = (this.trendRows || [])[index];
      const span = this.spanText(category, String(row?.until || category));
      const text = span
        || (this.longUnit || this.axisKind !== 'hour' ? this.dayLabel(category, true) : '');
      if (text !== '') {
        // the lines of one archived trend share their points, so each note holds for all of them
        const notes = [
          ...(this.isPartial(0, index) ? [translate('General_IncompletePeriod')] : []),
          ...(this.isEarlier(index) ? [translate('FeinwerkDataExploration_TrendEarlierWay')] : []),
        ];
        return notes.length ? `${text} (${notes.join(', ')})` : text;
      }
      const hour = formatHour(category);
      return this.hoursOfDay ? `${this.dayLabel(this.hoursOfDay, true)}, ${hour}` : hour;
    },
    /** which days (hours, values) the axis labels: readable steps that fit, months over a year */
    axis(): { ticks: number[], months: boolean } {
      const { categories } = this.model;
      // about 6.5 pixels per character at 11 pixels, and a gap
      const room = (labels: string[]) => Math.max(0, ...labels.map((l) => l.length)) * 6.5 + 16;
      const isMonths = this.longUnit && this.trendUnit === 'month';
      const kind = isMonths ? 'month' : this.axisKind;
      return axisTicks(
        categories,
        this.width - LINE_LEFT - LINE_RIGHT,
        room(categories.map((category) => this.categoryLabel(category))),
        kind === 'day' || isMonths ? room(categories.map((c) => this.monthLabel(c))) : 0,
        kind,
      );
    },
    /** an archived result's trend without any value yet (a lang key), '' otherwise */
    noPointArchived(): string {
      const { series } = this.model;
      if (this.chartType !== 'trend' || this.trendMissing === 0 || !series.length
        || series.some((line) => line.points.some((point) => point.value !== null))) {
        return '';
      }
      return {
        day: 'FeinwerkDataExploration_TrendNoneDays',
        week: 'FeinwerkDataExploration_TrendNoneWeeks',
        month: 'FeinwerkDataExploration_TrendNoneMonths',
      }[this.trendUnit];
    },
    note(): string {
      if (this.noPointArchived) {
        return '';
      }
      if (this.chartType === 'donut') {
        return this.othersNote ? translate(this.othersNote) : '';
      }
      if (this.chartType === 'trend') {
        const notes = [];
        if (this.model.omittedRows > 0) {
          notes.push(translate(
            'FeinwerkDataExploration_TrendFirstRows',
            String(this.model.series.length),
            String(this.rows.length),
          ));
        }
        if (this.trendMissing > 0 && this.model.categories.length > 0) {
          notes.push(translate(
            {
              day: 'FeinwerkDataExploration_TrendMissingDays',
              week: 'FeinwerkDataExploration_TrendMissingWeeks',
              month: 'FeinwerkDataExploration_TrendMissingMonths',
            }[this.trendUnit],
            String(this.trendMissing),
            String(this.model.categories.length),
          ));
        }
        if (this.model.missingDays) {
          notes.push(translate('FeinwerkDataExploration_ChartMissingDays'));
        }
        if (this.trendCut && this.model.categories.length > 0) {
          notes.push(translate('FeinwerkDataExploration_TrendCutRows'));
        }
        notes.push(...this.earlierNotes);
        return notes.join(' ');
      }
      if (this.model.incomplete) {
        return translate('FeinwerkDataExploration_ChartIncomplete');
      }
      if (this.model.missingDays || this.model.gaps) {
        return [
          this.model.missingDays ? translate('FeinwerkDataExploration_ChartMissingDays') : '',
          this.model.gaps ? translate('FeinwerkDataExploration_ChartGaps') : '',
        ].filter(Boolean).join(' ');
      }
      if (this.model.omittedRows > 0) {
        return translate(
          'FeinwerkDataExploration_ChartOmittedRows',
          String(this.model.categories.length),
        );
      }
      if (this.model.omittedSeries > 0) {
        const dimension = this.catalog.dimensions.find((d) => d.id === this.state.dimensions[1]);
        return translate(
          'FeinwerkDataExploration_ChartOmittedSeries',
          String(this.model.series.length),
          dimension?.name || '',
        );
      }
      return '';
    },
    ariaLabel(): string {
      return translate(
        'FeinwerkDataExploration_ChartLabel',
        this.metricName,
        String(this.model.categories.length),
      );
    },
    /** the width of the hover area of one day */
    hoverWidth(): number {
      const count = this.model.categories.length;
      const plotWidth = this.width - LINE_LEFT - LINE_RIGHT;
      return count < 2 ? plotWidth : plotWidth / (count - 1);
    },
    /** the hovered day's value of every line that has one, as Matomo's tooltip lists them */
    tooltipRows(): {
      key: string, label: string, value: string, classes: string[], colourName?: string,
    }[] {
      const index = this.hoverIndex;
      if (index === null) {
        return [];
      }
      return this.model.series.flatMap((series, seriesIndex) => {
        const point = series.points[index];
        if (!point || point.value === null) {
          return [];
        }
        // the title says it of the page's own week or month, not of a compared one of other days
        const isNamed = this.isPartial(seriesIndex, index)
          && (!!point.date || !this.isPartial(0, index));
        const notes = [
          ...(point.date ? [this.pointDate(point.date, point.until)] : []),
          ...(isNamed ? [translate('General_IncompletePeriod')] : []),
        ];
        return [{
          key: `${seriesIndex}`,
          label: notes.length ? `${series.label} (${notes.join(', ')})` : series.label,
          value: this.format(point.value),
          classes: this.seriesClasses(seriesIndex, series),
          colourName: this.seriesColourName(seriesIndex, series),
        }];
      });
    },
    /**
     * next to the hovered day, on its left in the right half of the chart; no wider than the room
     * there (a week's two days and long names wrap on a phone)
     */
    tooltipStyle(): Record<string, string> {
      const index = this.hoverIndex === null ? 0 : this.hoverIndex;
      const x = this.lineX(index);
      const top = `${LINE_TOP}px`;
      const onLeft = x > this.width / 2;
      const room = Math.floor((onLeft ? x : this.width - x) - 12);
      const maxWidth = `${Math.min(TOOLTIP_WIDTH, room)}px`;
      return onLeft
        ? {
          right: `${Math.ceil(this.width - x + 12)}px`, top, left: 'auto', maxWidth,
        }
        : { left: `${Math.ceil(x + 12)}px`, top, maxWidth };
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
    /** a slice's colour: the series in turn, all other rows a neutral grey (no row of its own) */
    sliceColour(slice: { others?: boolean }, index: number): string {
      return slice.others ? 'fwde-chart__rest' : `fwde-chart__series-${(index % SERIES_COLOURS) + 1}`;
    },
    translate,
    /** the chart's model of the rows with an axis of tickCount values (bars, or lines over time) */
    rowsModel(tickCount: number): ChartModel {
      const weekdays = [1, 2, 3, 4, 5, 6, 7]
        .map((day) => translate(`Intl_Day_Long_StandAlone_${day}`));
      const options = {
        weekdayNames: weekdays,
        hourLabels: this.hourLabels,
        periodDays: this.periodDays,
        missingDays: this.missingDays,
        columnMissingDays: this.columnMissingDays,
        complete: this.rows.length < (this.rowLimit || tableLimit(this.state)),
        tickCount,
        maxSeries: this.maxLines,
        pivotValues: this.pivotValues,
        metricName: this.metricName,
        shownAs: this.shownAs,
      };
      if (this.compareColumns.length > 1) {
        const { dimensions } = this.state;
        if (TIME_DIMENSIONS.includes(dimensions[0]) && dimensions.length === 1) {
          return compareTimeModel(this.rows, this.compareColumns, this.state, this.metric, options);
        }
        if (!dimensions.some((id) => TIME_DIMENSIONS.includes(id))) {
          return compareBarModel(this.rows, this.compareColumns, this.metric, {
            maxBars: 10,
            tickCount,
            shownAs: this.shownAs,
          });
        }
      }
      return chartModel(this.rows, this.state, this.metric, options);
    },
    measure(root: HTMLElement) {
      const width = Math.round(root.clientWidth);
      if (width > 0 && width !== this.width) {
        this.width = width;
      }
      // the chart's width changes when the page crosses its breakpoint, so this follows it too
      this.narrowPage = typeof window.matchMedia === 'function'
        && window.matchMedia(NARROW_PAGE_QUERY).matches;
    },
    onMetric(event: Event) {
      this.$emit('metric', (event.target as HTMLSelectElement).value);
    },
    donutPath(index: number): string {
      const before = this.donut.slices.slice(0, index).reduce((sum, slice) => sum + slice.share, 0);
      return donutArc(before, this.donut.slices[index].share, 90, 56, 100);
    },
    titleText,
    sliceName(slice: DonutSlice): string {
      return slice.others ? translate(slice.label) : slice.label;
    },
    sharePercent(share: number): string {
      return NumberFormatter.formatPercent(Math.round(share * 1000) / 10);
    },
    sliceTitle(slice: DonutSlice): string {
      const share = this.sharePercent(slice.share);
      return `${this.sliceName(slice)}: ${this.format(slice.value)} (${share})`;
    },
    format(value: number|null): string {
      return value === null ? '' : formatMetric(this.metric, value, this.formatters);
    },
    formatTick(value: number): string {
      return formatMetric(this.metric, value, this.formatters);
    },
    isPartial(series: number, index: number): boolean {
      return !!this.model.series[series]?.points[index]?.partial;
    },
    /** any line's point: one without a value there does not say how it was counted */
    isEarlier(index: number): boolean {
      return this.model.series.some((series) => !!series.points[index]?.earlier);
    },
    /** a week or month in full, '' where a point is a day or an hour */
    spanText(first: string, last: string): string {
      const span = this.longUnit
        ? trendPointSpan(first, last, this.trendUnit, Matomo.language) : null;
      return Array.isArray(span)
        ? translate('General_DateRangeFromTo', span[0], span[1]) : (span || '');
    },
    /** a compared line's own day, or the days of its week or month, at a point */
    pointDate(date: string, until = date): string {
      return this.spanText(date, until)
        || (this.longUnit ? formatTrendPoint(date, 'week', Matomo.language) : this.dayLabel(date));
    },
    dayLabel(value: string, full = false): string {
      return formatDay(value, Matomo.language, full);
    },
    /** a label of the time axis: a short day, an hour as a time of day, or the value */
    axisLabel(category: string): string {
      return this.axis.months ? this.monthLabel(category) : this.categoryLabel(category);
    },
    monthLabel(category: string): string {
      return formatTrendPoint(category, 'month', Matomo.language);
    },
    categoryLabel(category: string): string {
      if (this.longUnit) {
        return formatTrendPoint(category, this.trendUnit, Matomo.language);
      }
      return this.axisKind === 'hour'
        ? formatHour(category)
        : truncateLabel(this.dayLabel(category), 16);
    },
    axisLabelPlace,
    /** a dot on the hovered day, and on points without a line (no neighbour) */
    showsDot(points: ChartPoint[], index: number): boolean {
      return points[index].value !== null
        && (index === this.hoverIndex || this.isolated(points, index));
    },
    /** a point without a neighbour has no line: it keeps its dot */
    isolated(points: ChartPoint[], index: number): boolean {
      const before = index > 0 ? points[index - 1].value : null;
      const after = index < points.length - 1 ? points[index + 1].value : null;
      return points[index].value !== null && before === null && after === null;
    },
    /** colours: the plugin's series (Matomo's palette), or Matomo's colours of a comparison */
    seriesClasses(seriesIndex: number, series: ChartSeries): string[] {
      const colour = (this.colourIndex(seriesIndex, series) % SERIES_COLOURS) + 1;
      const classes = ['fwde-chart__series', `fwde-chart__series-${colour}`];
      return series.comparison ? [...classes, 'comparison-series-color'] : classes;
    },
    seriesColourName(seriesIndex: number, series: ChartSeries): string|undefined {
      return series.comparison
        ? ComparisonsStoreInstance.getSeriesColorName(this.colourIndex(seriesIndex, series), 0)
        : undefined;
    },
    /** a comparison line keeps its column's colour, also when a line before it is missing */
    colourIndex(seriesIndex: number, series: ChartSeries): number {
      return series.comparison && series.line !== undefined ? series.line : seriesIndex;
    },
    /** keyboard: the tooltip starts at the first day */
    onFocus() {
      if (this.model.type === 'line' && this.hoverIndex === null && this.model.categories.length) {
        this.hoverIndex = 0;
      }
    },
    /** keyboard: the arrow keys move the tooltip from day to day, Escape closes it */
    onKey(event: KeyboardEvent) {
      if (this.model.type !== 'line' || this.hoverIndex === null) {
        return;
      }
      const last = this.model.categories.length - 1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        const step = event.key === 'ArrowRight' ? 1 : -1;
        this.hoverIndex = Math.min(last, Math.max(0, this.hoverIndex + step));
        event.preventDefault();
      } else if (event.key === 'Escape') {
        this.hoverIndex = null;
      }
    },
    hoverX(index: number): number {
      return Math.max(LINE_LEFT, this.lineX(index) - this.hoverWidth / 2);
    },
    barX(value: number): number {
      const { min, max } = this.model.scale;
      return this.plotLeft + ((value - min) / (max - min)) * this.barPlotWidth;
    },
    barY(index: number): number {
      return TOP + index * this.bandHeight;
    },
    /** the first or the second line (0, 1) of a label of two lines */
    labelLine(label: string, line: number): string {
      const parts = label.split(LABEL_JOIN);
      return (line ? parts.slice(this.firstLine) : parts.slice(0, this.firstLine)).join(LABEL_JOIN);
    },
    /** the top of a row's bars, below its label on a narrow chart */
    barTop(index: number): number {
      return this.barY(index) + this.labelSpace;
    },
    /** the top of a comparison column's bar in its row */
    groupBarY(index: number, seriesIndex: number): number {
      return this.barTop(index) + GROUP_GAP / 2 + seriesIndex * GROUP_BAR_HEIGHT;
    },
    /** a grouped bar's tooltip: column, row, value, and a compared period's change */
    groupTitle(series: ChartSeries, point: ChartPoint): string {
      const value = point.value === null ? '' : this.format(point.value);
      let title = `${series.label} · ${point.label}: ${value}`;
      if (point.change !== undefined && point.change !== null) {
        const change = NumberFormatter.formatPercent(point.change, 1, 0);
        title += ` (${point.change > 0 ? `+${change}` : change})`;
      }
      return title;
    },
    lineX(index: number): number {
      const plotWidth = this.width - LINE_LEFT - LINE_RIGHT;
      const count = this.model.categories.length;
      return count < 2 ? LINE_LEFT + plotWidth / 2 : LINE_LEFT + (index * plotWidth) / (count - 1);
    },
    lineY(value: number): number {
      const { min, max } = this.model.scale;
      const plotHeight = LINE_HEIGHT - LINE_TOP - LINE_BOTTOM;
      return LINE_TOP + ((max - value) / (max - min)) * plotHeight;
    },
  },
});
</script>
