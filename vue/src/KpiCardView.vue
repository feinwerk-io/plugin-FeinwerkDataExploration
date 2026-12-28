<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div :class="['fwde-page', 'fwde-kpi', { 'fwde-kpi--in-widget': hasHeader }]">
    <div
      v-if="!hasHeader"
      class="fwde-kpi__title"
      :title="titleText(card.metricName)"
    >{{ card.title }}</div>
    <div
      v-if="showMetric"
      class="fwde-kpi__metric"
    >{{ card.metricName }}</div>
    <div class="fwde-kpi__main">
      <span class="fwde-kpi__value">{{ valueText }}</span>
      <span
        v-if="card.partial"
        class="fwde-kpi__partial"
      >{{ translate('FeinwerkDataExploration_KpiSoFar', card.until || '') }}</span>
    </div>
    <div
      v-if="card.valueNote"
      class="fwde-kpi__note"
    >{{ card.valueNote }}</div>
    <div
      v-if="card.comparison"
      class="fwde-kpi__compare"
    >
      <span
        v-if="change"
        :class="['fwde-kpi__change', `fwde-kpi__change--${tone}`]"
      >{{ change }}</span>
      <span
        class="fwde-kpi__baseline"
        :title="baselineTitle"
      >{{ label }}</span>
    </div>
    <div
      v-else-if="card.comparisonNote"
      class="fwde-kpi__note"
    >{{ card.comparisonNote }}</div>
    <template v-if="card.line && card.line.length > 1">
      <div
        class="fwde-kpi__spark"
        :title="numberCovers || undefined"
      >
        <svg
          :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
          preserveAspectRatio="none"
          role="img"
          :aria-label="lineLabel"
        >
          <!-- the days the number does not cover stay in the background -->
          <path
            v-if="paths.before"
            class="fwde-kpi__line fwde-kpi__line--before"
            :d="paths.before"
          />
          <path
            v-if="paths.number"
            class="fwde-kpi__line fwde-kpi__line--number"
            :d="paths.number"
          />
        </svg>
        <!-- round dots over the stretched line: the compared days hollow, the last value filled -->
        <span
          v-for="dot in dots"
          :key="dot.day"
          :class="['fwde-kpi__dot', `fwde-kpi__dot--${dot.kind}`]"
          :style="{ left: `${dot.left}%`, top: `${dot.top}%` }"
          :title="dot.title"
        />
      </div>
      <div
        v-if="lineCaption"
        class="fwde-kpi__caption"
      >{{ lineCaption }}</div>
      <!-- the line's title for screens without a mouse; its label has it for screen readers -->
      <div
        v-if="numberCovers"
        class="fwde-kpi__covers"
        aria-hidden="true"
      >{{ numberCovers }}</div>
    </template>
    <div
      v-else-if="card.lineNote"
      class="fwde-kpi__note"
    >{{ card.lineNote }}</div>
    <div
      v-if="!embedded && (exploreUrl || feedback.enabled)"
      class="fwde-kpi__footer"
    >
      <a
        v-if="exploreUrl"
        class="fwde-kpi__open"
        :href="exploreUrl"
      >{{ translate('FeinwerkDataExploration_OpenInExploration') }}</a>
      <FeedbackBar
        :id-site="idSite"
        topic="kpi_card"
        :question="translate('FeinwerkDataExploration_FeedbackQuestion_kpi_card')"
        :feedback="feedback"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Matomo, NumberFormatter, translate } from 'CoreHome';
import FeedbackBar from './FeedbackBar.vue';
import { embeddedPage } from './embed';
import { FeedbackSettings } from './feedback';
import { formatDuration, formatMetric, Formatters } from './format';
import { linePath } from './chart';
import { titleText } from './tooltip';
import {
  changeText, changeTone, comparisonLabel, KpiCardData,
} from './kpi';

const WIDTH = 300;
const HEIGHT = 44;
const PAD = 3;

/** a day of the card (YYYY-MM-DD) in words in Matomo's language, e.g. "Wed, Nov 4" */
function dayText(day: string): string {
  try {
    return new Intl.DateTimeFormat(Matomo.language || 'en', {
      weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC',
    }).format(new Date(`${day}T00:00:00Z`));
  } catch (e) {
    return day;
  }
}

/** one day, or the first and the last of several */
function daysText(firstDay: string, lastDay: string): string {
  return firstDay === lastDay
    ? dayText(firstDay)
    : translate('FeinwerkDataExploration_RawCoverageRange', dayText(firstDay), dayText(lastDay));
}

/**
 * A KPI card: its title, the number for the dashboard's period ("so far" when it
 * includes today), the change against its comparison, the line of the last days with the days of
 * the number strong and the comparison days marked, and the footer (Open in exploration, the
 * feedback thumbs; no support link, the dashboard widget rule).
 */
export default defineComponent({
  components: { FeedbackBar },
  props: {
    card: { type: Object as PropType<KpiCardData>, required: true },
    idSite: { type: Number, required: true },
    /** "Open in exploration"; empty in an embed, which shows no footer */
    exploreUrl: { type: String, required: true },
    /** the website's currency symbol */
    currencySymbol: { type: String, default: '' },
    feedback: {
      type: Object as PropType<FeedbackSettings>,
      default: () => ({ enabled: false, supportUrl: '', version: '' }),
    },
  },
  data() {
    // an embedded dashboard loads the card with its own module: the page's address tells
    return {
      WIDTH, HEIGHT, embedded: embeddedPage(window.location.search), hasHeader: false,
    };
  },
  mounted() {
    // on a dashboard Matomo's widget header names the card (the widget would look crowded with
    // the name twice); an embed of the card alone has no header and keeps the name
    const widget = (this.$el as HTMLElement).closest ? (this.$el as HTMLElement).closest('.widget') : null;
    this.hasHeader = !!(widget && widget.querySelector('.widgetTop'));
  },
  computed: {
    /**
     * the metric above the number, unless the card's name (in the card or in the dashboard's
     * header) already is its name
     */
    showMetric(): boolean {
      const fold = (text: string) => text.trim().toLocaleLowerCase();
      return fold(this.card.metricName) !== '' && fold(this.card.title) !== fold(this.card.metricName);
    },
    formatters(): Formatters {
      return {
        number: (v) => NumberFormatter.formatNumber(v, 2, 0),
        percent: (v) => NumberFormatter.formatPercent(v, 2, 0),
        currency: (v) => NumberFormatter.formatCurrency(v, this.currencySymbol, 2, 2),
        duration: (v) => formatDuration(v),
      };
    },
    valueText(): string {
      return this.card.value === null
        ? translate('FeinwerkDataExploration_KpiNoValue')
        : formatMetric(this.card.metric, this.card.value, this.formatters);
    },
    change(): string {
      return changeText(this.card, this.formatters);
    },
    tone(): string {
      return changeTone(this.card);
    },
    label(): string {
      return comparisonLabel(this.card, translate);
    },
    /** the baseline's value and its days, for the tooltip */
    baselineTitle(): string {
      const { comparison } = this.card;
      if (!comparison) {
        return '';
      }
      const days = comparison.spans.filter((span) => span.value !== null)
        .map((span) => daysText(span.firstDay, span.lastDay));
      // a date has a comma of its own ("Mon, Nov 9")
      return `${formatMetric(this.card.metric, comparison.baseline, this.formatters)} (${days.join('; ')})`;
    },
    values(): (number|null)[] {
      return (this.card.line || []).map((point) => point.value);
    },
    scale(): { min: number, max: number } {
      const numbers = this.values.filter((v): v is number => v !== null);
      const min = numbers.length ? Math.min(...numbers) : 0;
      const max = numbers.length ? Math.max(...numbers) : 1;
      return { min, max: max === min ? min + 1 : max };
    },
    /** where the days of the number begin on the line: 0 when all of it belongs to them */
    numberFrom(): number {
      const line = this.card.line || [];
      const at = line.findIndex((point) => point.day >= this.card.firstDay);
      return at < 0 ? line.length : at;
    },
    /**
     * the line in two parts, before and in the days of the number; the way to its first day belongs
     * to the days before. A number of one day has no part of its own: the dot at the end is it.
     */
    paths(): { before: string, number: string } {
      const { values, numberFrom } = this;
      const part = (from: number, to: number) => (to > from ? linePath(
        values.map((value, i) => (i >= from && i <= to ? value : null)),
        this.x,
        this.y,
      ) : '');
      return { before: part(0, numberFrom), number: part(numberFrom, values.length - 1) };
    },
    /**
     * in words which days of the line the number covers, '' when it covers all of them: up to the
     * line's end, as a period that is not over yet goes on after it
     */
    numberCovers(): string {
      const { firstDay, lastDay, line } = this.card;
      const end = line && line.length ? line[line.length - 1].day : lastDay;
      return this.numberFrom > 0
        ? translate('FeinwerkDataExploration_KpiLineNumber', daysText(firstDay, end < firstDay ? lastDay : end))
        : '';
    },
    /**
     * the compared days (hollow) and the last value of the number's days (filled), in percent of
     * the line's box
     */
    dots(): { day: string, kind: string, left: number, top: number, title: string }[] {
      const line = this.card.line || [];
      let last = line.length - 1;
      while (last > this.numberFrom && line[last].value === null) {
        last -= 1;
      }
      return line.map((point, i) => ({ point, i }))
        .filter(({ point, i }) => point.value !== null && (point.baseline || i === last))
        .map(({ point, i }) => ({
          day: point.day,
          kind: i === last ? 'end' : 'day',
          left: Math.round((this.x(i) / WIDTH) * 10000) / 100,
          top: Math.round((this.y(point.value as number) / HEIGHT) * 10000) / 100,
          title: `${dayText(point.day)}: ${formatMetric(this.card.metric, point.value as number, this.formatters)}`,
        }));
    },
    /** a line shorter than the card's period says which days it covers */
    lineCaption(): string {
      const line = this.card.line || [];
      return line.length && line[0].day > this.card.firstDay
        ? translate('FeinwerkDataExploration_KpiLineLastDays', String(line.length))
        : '';
    },
    lineLabel(): string {
      const line = this.card.line || [];
      return line.length
        ? [`${this.card.metricName}: ${daysText(line[0].day, line[line.length - 1].day)}`, this.numberCovers]
          .filter(Boolean).join('; ')
        : '';
    },
  },
  methods: {
    titleText,
    translate,
    x(index: number): number {
      const count = Math.max(1, (this.card.line || []).length - 1);
      return PAD + (index * (WIDTH - 2 * PAD)) / count;
    },
    y(value: number): number {
      const { min, max } = this.scale;
      return HEIGHT - 6 - ((value - min) / (max - min)) * (HEIGHT - 6 - PAD);
    },
  },
});
</script>
