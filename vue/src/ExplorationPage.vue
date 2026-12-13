<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-page">
    <ActivityIndicator
      v-if="!catalog && !loadError"
      :loading="true"
    />
    <Alert
      v-if="loadError"
      severity="danger"
    >{{ loadError }}</Alert>
    <div
      v-if="catalog && state"
      :class="['fwde-page__layout', {
        'fwde-page__layout--setup-open': setupOpen,
        'fwde-page__layout--folded': setupFolded,
      }]"
    >
      <!-- narrow screens: the result comes first, the setup opens with this button above it -->
      <button
        type="button"
        class="fwde-button fwde-setup-toggle"
        aria-controls="fwde-setup"
        :aria-expanded="setupOpen ? 'true' : 'false'"
        @click="setupOpen = !setupOpen"
      >
        <span
          class="icon-configure"
          aria-hidden="true"
        />
        {{ translate('FeinwerkDataExploration_Setup') }}
        <span
          :class="setupOpen ? 'icon-chevron-up' : 'icon-chevron-down'"
          aria-hidden="true"
        />
      </button>
      <aside
        id="fwde-setup"
        :class="['fwde-card', 'fwde-sidebar', { 'fwde-sidebar--closed': !setupOpen }]"
        :aria-label="translate('FeinwerkDataExploration_Setup')"
      >
        <!-- what the source chip's title says, for touch and keyboard too: where it is needed -->
        <p
          v-if="archived"
          class="fwde-section fwde-setup__archived"
        >
          {{ archivedSetupNote }}
          <button
            v-if="suggestedPeriod && suggestedPeriod.date"
            type="button"
            class="fwde-chip__link fwde-setup__shorter"
            @click="showFrom(suggestedPeriod.date)"
          >{{ suggestedPeriodLabel }}</button>
        </p>
        <section
          v-if="savedLoaded"
          class="fwde-section fwde-section--saved"
        >
          <SavedPicker
            :saved="saved"
            :current="currentSaved"
            :login="login"
            :can-copy="canCopy"
            :menu-sections="menuSections"
            @open="openSaved"
            @deleted="savedDeleted($event)"
            @changed="loadSavedList()"
          />
        </section>
        <section class="fwde-section">
          <h3 class="fwde-section__title">
            {{ translate('FeinwerkDataExploration_Dimensions') }}
            <span class="fwde-section__count">
              {{ translate(
                'FeinwerkDataExploration_MetricsCount', state.dimensions.length, MAX_DIMENSIONS,
              ) }}
            </span>
          </h3>
          <DimensionPicker
            ref="dimensionPicker"
            :catalog="catalog"
            :state="state"
            @change="update({ dimensions: $event })"
          />
          <PivotPicker
            :catalog="catalog"
            :state="state"
            :comparing="comparing"
            @change="update($event)"
          />
        </section>
        <section class="fwde-section">
          <h3 class="fwde-section__title">
            {{ translate('FeinwerkDataExploration_Metrics') }}
            <span class="fwde-section__count">
              {{ metricsCount }}
            </span>
          </h3>
          <MetricPicker
            :catalog="catalog"
            :state="state"
            :action-scope="actionScope"
            :left-out="leftOutMetrics"
            @change="update({ metrics: $event })"
          />
        </section>
        <section class="fwde-section">
          <h3 class="fwde-section__title">{{ translate('FeinwerkDataExploration_Filters') }}</h3>
          <ul
            v-if="filterLines.length"
            class="fwde-filtersummary"
          >
            <li
              v-for="(line, i) in filterLines"
              :key="i"
              :class="['fwde-filtersummary__item', { 'fwde-filtersummary__match': line.join }]"
            >{{ line.text }}</li>
          </ul>
          <button
            type="button"
            class="fwde-button fwde-filters__edit"
            aria-haspopup="dialog"
            @click="filtersOpen = true"
          >
            <span
              :class="filterLines.length ? 'icon-edit' : 'icon-add'"
              aria-hidden="true"
            />
            {{ translate(filterLines.length
              ? 'FeinwerkDataExploration_EditFilters'
              : 'FeinwerkDataExploration_AddFilter') }}
          </button>
          <FilterPanel
            v-model:open="filtersOpen"
            :catalog="catalog"
            :state="state"
            :action-scope="actionScope"
            @apply="update($event)"
          />
        </section>
        <!-- narrow screens: while the setup is open, a bar at the bottom of the screen
             leads back to the result -->
        <div class="fwde-setup-done">
          <button
            type="button"
            class="fwde-button fwde-setup-done__button"
            @click="showResult"
          >{{ translate('FeinwerkDataExploration_ShowResult') }}</button>
        </div>
      </aside>
      <div class="fwde-page__content">
        <section class="fwde-card fwde-main">
          <header class="fwde-card__header">
            <div class="fwde-card__heading">
              <!-- wide screens: folds the setup column away, so the result gets the whole width -->
              <button
                type="button"
                class="fwde-button fwde-setup-fold"
                aria-controls="fwde-setup"
                :aria-expanded="setupFolded ? 'false' : 'true'"
                @click="toggleSetupFold"
              >
                <span
                  class="icon-configure"
                  aria-hidden="true"
                />
                {{ translate('FeinwerkDataExploration_Setup') }}
                <span
                  :class="setupFolded ? 'icon-chevron-right' : 'icon-chevron-left'"
                  aria-hidden="true"
                />
              </button>
              <h2 class="fwde-card__title">{{ title }}</h2>
              <span
                v-if="savedChanged"
                class="fwde-card__changed"
              >{{ translate('FeinwerkDataExploration_SavedChanged') }}</span>
            </div>
            <ExplorationToolbar
              class="fwde-card__actions"
              :state="state"
              :view="view"
              :can-chart="canChart"
              :export-url-for="exportUrlFor()"
              @view="update({ view: $event })"
            >
              <SaveDialog
                v-if="savedLoaded"
                ref="saveDialog"
                class="fwde-card__save"
                :current="currentSaved"
                :suggested-name="resultName"
                :can-share="canShare"
                :busy="saveBusy"
                :error="saveError"
                :menu-sections="menuSections"
                :metrics="saveMetrics"
                :history-lost-from="historyLostFrom"
                :segment-choice="segmentChoice"
                :archivable="archivableSetup"
                :daily-sum="dailySumOffer"
                @open="saveError = ''"
                @add-daily-sum="addDailySum"
                @save="saveExploration"
                @delete="deleteCurrent"
              />
            </ExplorationToolbar>
          </header>
          <!-- what the open saved exploration is for, in its owner's words -->
          <p
            v-if="savedText"
            class="fwde-card__description"
          >{{ savedText }}</p>
          <div
            v-if="chips || filterChip"
            :class="['fwde-card__chips', { 'fwde-card__chips--narrow': !chips }]"
          >
            <template v-if="chips">
              <span class="fwde-chip fwde-chip--period">
                <span
                  class="icon-calendar"
                  aria-hidden="true"
                />{{ chips.period }}
              </span>
              <span class="fwde-chip fwde-chip--segment">
                <span
                  class="icon-segment"
                  aria-hidden="true"
                />{{ chips.segment }}
              </span>
              <!-- a period the page refuses, answered by the saved exploration's report -->
              <span
                v-if="archivedView && archivedView.source"
                class="fwde-chip fwde-archived-result"
                :title="archivedChipTitle"
              >
                <span
                  class="icon-archive"
                  aria-hidden="true"
                />{{ translate('FeinwerkDataExploration_ArchivedChip') }}<template
                  v-if="suggestedPeriod && suggestedPeriod.date"
                > · <button
                  type="button"
                  class="fwde-chip__link fwde-suggested-period"
                  @click="showFrom(suggestedPeriod.date)"
                >{{ suggestedPeriodLabel }}</button></template>
              </span>
            </template>
            <button
              v-if="filterChip"
              type="button"
              class="fwde-chip fwde-chip--filters"
              :title="filterChip.title"
              aria-haspopup="dialog"
              @click="filtersOpen = true"
            >
              <span
                class="icon-funnel"
                aria-hidden="true"
              />{{ filterChip.text }}
            </button>
          </div>
          <div class="fwde-card__body">
            <RawCoverageWarning
              v-if="!archived"
              :warning="coverageWarning"
              :cut="coverageCutButton"
              @cut="showCompleteDays"
            />
            <Alert
              v-if="largePeriodHint && !archived"
              severity="warning"
            >{{ largePeriodHint }}</Alert>
            <Alert
              v-if="shortenedNote"
              severity="info"
            >{{ shortenedNote }}</Alert>
            <!-- an empty archive while its history is built: said once, with the shorter period -->
            <Alert
              v-if="archivedView && archivedView.pending"
              severity="info"
              class="fwde-archived-pending"
            >
              {{ archivedView.pending }}
              <button
                v-if="suggestedPeriod && suggestedPeriod.date"
                type="button"
                class="fwde-alert-link fwde-suggested-period"
                @click="showFrom(suggestedPeriod.date)"
              >{{ suggestedPeriodLabel }}</button>
              <template v-else-if="suggestedPeriod">{{ translate(noSmallerPeriodKey) }}</template>
            </Alert>
            <!-- the report's notes in one box, a list when there are several -->
            <Alert
              v-if="archivedView && archivedView.notes.length"
              severity="warning"
              class="fwde-archived-notes"
            >
              <ul
                :class="['fwde-archived-notes__list', {
                  'fwde-archived-notes__list--one': archivedView.notes.length === 1,
                }]"
              >
                <li
                  v-for="(note, n) in archivedView.notes"
                  :key="`archived-note-${n}`"
                  class="fwde-archived-note"
                >
                  {{ note.text }}
                  <!-- the daily sum adds up: added and saved through the save panel, which says
                       what its history keeps -->
                  <button
                    v-if="note.type === 'left_out' && dailySumFromArchive"
                    type="button"
                    class="fwde-alert-link fwde-archived-dailysum"
                    aria-haspopup="dialog"
                    @click="addDailySumAndSave"
                  >{{ translate('FeinwerkDataExploration_ArchivedAddDailySum') }}</button>
                </li>
              </ul>
            </Alert>
            <!-- a period the page cannot explore is no failure: a calm box with the way out -->
            <Alert
              v-if="error"
              :severity="refusal.severity"
            >
              {{ error }}
              <button
                v-if="canRetry"
                type="button"
                class="fwde-alert-link fwde-retry"
                @click="run"
              >{{ translate('FeinwerkDataExploration_TryAgain') }}</button>
              <!-- refused for its period, an archived saved exploration's report covers it:
                   one click instead of an error -->
              <div
                v-if="archivedAction"
                class="fwde-archived-hint"
              >
                <button
                  v-if="archivedAction === 'open'"
                  type="button"
                  class="fwde-alert-link fwde-archived-report"
                  @click="openArchivedReport"
                >{{ translate('FeinwerkDataExploration_ArchivedOpenReport') }}</button>
                <button
                  v-else
                  type="button"
                  class="fwde-alert-link fwde-archived-show"
                  :disabled="placingArchived"
                  @click="showArchivedReport"
                >{{ translate(
                  'FeinwerkDataExploration_ArchivedShowAndOpen',
                  translate('FeinwerkDataExploration_Explorations'),
                ) }}</button>
              </div>
              <!-- a change the archive does not hold: back to the saved setup, same period -->
              <div
                v-if="savedSetupBack"
                class="fwde-archived-hint"
              >
                <button
                  type="button"
                  class="fwde-alert-link fwde-back-to-saved"
                  @click="backToSavedSetup"
                >{{ translate('FeinwerkDataExploration_ArchivedBackToSaved') }}</button>
              </div>
              <!-- or a period the exploration covers, in the same box -->
              <div
                v-if="refusal.shorter && suggestedPeriod"
                class="fwde-archived-hint"
              >
                <template v-if="refusal.shorter === 'offer' && suggestedPeriod.date">
                  {{ translate('FeinwerkDataExploration_SmallerPeriodHint') }}
                  <button
                    type="button"
                    class="fwde-alert-link fwde-suggested-period"
                    @click="showFrom(suggestedPeriod.date)"
                  >{{ suggestedPeriodLabel }}</button>
                </template>
                <template v-else>{{ translate(noSmallerPeriodKey) }}</template>
              </div>
              <div
                v-if="refusal.place"
                class="fwde-archived-hint"
              >
                <span class="fwde-archived-place">{{
                  translate('FeinwerkDataExploration_ArchivedPlaceInMenu') }}</span>
              </div>
            </Alert>
            <Alert
              v-if="slowHint && !archived"
              severity="info"
            >{{ slowHint }}</Alert>
            <!-- the archived result's own line offers the shorter period -->
            <Alert
              v-if="suggestedPeriod && refusal.separate && !archived"
              severity="info"
            >
              <template v-if="suggestedPeriod.date">
                {{ translate('FeinwerkDataExploration_SmallerPeriodHint') }}
                <button
                  type="button"
                  class="fwde-alert-link fwde-suggested-period"
                  @click="showFrom(suggestedPeriod.date)"
                >{{ suggestedPeriodLabel }}</button>
              </template>
              <template v-else>{{ translate(noSmallerPeriodKey) }}</template>
              <!-- archived saved explorations: their report covers any
                   period; on its own line (in the error's box when it offers it) -->
              <div
                v-if="archivedHint && !archivedAction"
                class="fwde-archived-hint"
              >
                <button
                  v-if="archivedHint === 'open'"
                  type="button"
                  class="fwde-alert-link fwde-archived-report"
                  @click="openArchivedReport"
                >{{ translate('FeinwerkDataExploration_ArchivedOpenReport') }}</button>
                <button
                  v-else-if="archivedHint === 'show'"
                  type="button"
                  class="fwde-alert-link fwde-archived-show"
                  :disabled="placingArchived"
                  @click="showArchivedReport"
                >{{ translate(
                  'FeinwerkDataExploration_ArchivedShowAndOpen',
                  translate('FeinwerkDataExploration_Explorations'),
                ) }}</button>
                <span
                  v-else
                  class="fwde-archived-place"
                >{{ translate('FeinwerkDataExploration_ArchivedPlaceInMenu') }}</span>
              </div>
            </Alert>
            <ActivityIndicator
              :loading="loading"
              :loading-message="translate('FeinwerkDataExploration_LoadingExploration')"
            />
            <Alert
              v-if="comparing && comparison.cut"
              severity="info"
            >{{ compareLimitText }}</Alert>
            <Alert
              v-for="(message, n) in columnErrors"
              :key="`column-${n}`"
              severity="warning"
            >{{ message }}</Alert>
            <div
              v-if="!loading && !error && ownRows && !ownRows.length
                && (!archivedView || archivedView.emptyLine)"
              class="pk-emptyDataTable fwde-empty"
            >
              <p class="fwde-empty__message">{{ translate(empty.message) }}</p>
              <button
                v-if="empty.editFilters"
                type="button"
                class="fwde-button fwde-empty__edit"
                aria-haspopup="dialog"
                @click="filtersOpen = true"
              >{{ translate('FeinwerkDataExploration_EditFilters') }}</button>
            </div>
            <p
              v-if="comparing && compareHint && !error && ownRows && ownRows.length
                && view !== 'table'"
              class="fwde-compare__hint"
            >{{ translate(compareHint) }}</p>
            <template v-if="showsTrend">
              <Alert
                v-if="trendError"
                severity="warning"
              >{{ trendError }}</Alert>
              <Alert
                v-for="(message, n) in trendErrors"
                :key="`trend-${n}`"
                severity="warning"
              >{{ message }}</Alert>
            </template>
            <ResultChart
              v-if="!error && ownRows && ownRows.length && view !== 'table'"
              :rows="fullRows && fullRowsKey === lastDefinition ? fullRows : ownRows"
              :row-limit="fullRows && fullRowsKey === lastDefinition ? maxRows : 0"
              :state="shownState || state"
              :catalog="catalog"
              :metric="chartMetric"
              :action-scope="actionScope"
              :currency-symbol="currencySymbol"
              :hour-labels="hourLabels"
              :period-days="periodDays"
              :chart-type="chartType"
              :show-type-switch="showTypeSwitch"
              :trend-rows="trendRows"
              :trend-loading="trendLoading"
              :trend-unit="trendUnit"
              :trend-missing="trendMissing"
              :trend-cut="trendCut"
              :max-lines="maxTrendLines"
              :compare-columns="chartCompareColumns"
              :donut-reason="donutReason"
              :others-value="donutOthers"
              :others-note="donutOthersNote"
              :pivot-values="pivotValues"
              :class="{ 'fwde-main__stale': loading }"
              @metric="update({ chartMetric: $event })"
              @chart-type="update({ chartType: $event })"
            />
            <!-- a chart alone: the row limit at its foot (with a table, in the table's footer) -->
            <p
              v-if="!error && ownRows && ownRows.length && view === 'chart'"
              class="fwde-table__footer fwde-chart__footer"
            >
              <RowLimit
                :limit="state.limit"
                :max-rows="maxRows"
                @limit="update({ limit: $event })"
              />
            </p>
            <CompareTable
              v-if="comparing && !error && rows && ownRows && ownRows.length && view !== 'chart'"
              :rows="rows"
              :state="state"
              :catalog="catalog"
              :columns="comparison.columns"
              :column-errors="columnErrors"
              :column-warnings="coverageColumnWarnings"
              :action-scope="actionScope"
              :currency-symbol="currencySymbol"
              :visits-log-enabled="visitsLogEnabled"
              :class="{ 'fwde-main__stale': loading }"
              @sort="sortBy"
              @full-values="update({ fullValues: $event })"
              @row-filter="filterToRow"
              @row-breakdown="breakDownRow"
              @row-visits="showRowVisits"
            >
              <template #limit>
                <RowLimit
                  :limit="state.limit"
                  :max-rows="maxRows"
                  @limit="update({ limit: $event })"
                />
              </template>
            </CompareTable>
            <PivotTable
              v-if="pivoting && !error && rows && ownRows && ownRows.length && view !== 'chart'"
              :rows="rows"
              :state="state"
              :catalog="catalog"
              :action-scope="actionScope"
              :currency-symbol="currencySymbol"
              :visits-log-enabled="visitsLogEnabled"
              :class="{ 'fwde-main__stale': loading }"
              @sort="sortBy"
              @full-values="update({ fullValues: $event })"
              @row-filter="filterToRow"
              @row-breakdown="breakDownRow"
              @row-visits="showRowVisits"
            >
              <template #limit>
                <RowLimit
                  :limit="state.limit"
                  :max-rows="maxRows"
                  @limit="update({ limit: $event })"
                />
              </template>
            </PivotTable>
            <ResultTable
              v-if="!comparing && !pivoting && !error && rows && rows.length && view !== 'chart'"
              :rows="rows"
              :state="shownState || state"
              :catalog="catalog"
              :action-scope="actionScope"
              :currency-symbol="currencySymbol"
              :visits-log-enabled="visitsLogEnabled"
              :cut="tableCut"
              :others="others"
              :others-state="othersState"
              :filter-blocked="archived
                ? translate('FeinwerkDataExploration_ArchivedNoRowFilter') : ''"
              :class="{ 'fwde-main__stale': loading }"
              @sort="sortBy"
              @full-values="update({ fullValues: $event })"
              @row-filter="filterToRow"
              @row-breakdown="breakDownRow"
              @row-visits="showRowVisits"
              @others-calculate="calculateOthers"
            >
              <template #limit>
                <RowLimit
                  :limit="state.limit"
                  :max-rows="maxRows"
                  @limit="update({ limit: $event })"
                />
              </template>
            </ResultTable>
            <FeedbackBar
              v-if="!error && rows"
              :id-site="idSite"
              topic="free_form_table"
              :question="translate('FeinwerkDataExploration_FeedbackQuestion_free_form_table')"
              :feedback="feedback"
            />
            <PromoLine
              v-if="!error && rows"
              :promo="promo"
              :dismiss-label="translate('FeinwerkDataExploration_PromoDismiss')"
            />
          </div>
        </section>
        <PremiumBanner
          :premium="premium"
          :label="translate('FeinwerkDataExploration_PremiumLabel')"
          :more-label="translate('FeinwerkDataExploration_PremiumMore')"
          :dismiss-label="translate('FeinwerkDataExploration_PremiumDismiss')"
        />
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw, PropType } from 'vue';
import {
  ActivityIndicator, Alert, ComparisonsStoreInstance, Matomo, MatomoUrl, translate,
} from 'CoreHome';
import {
  RUN_DELAY_MS, needsSmallerPeriod, RefusalBox, refusalBox, shortenedDays,
} from './hints';
import {
  browserStorage, rememberSetupFolded, setupFolded as storedSetupFolded,
} from './setupFold';
import { MID_PAGE_QUERY } from './labels';
import { matchesMedia, watchMedia } from './mediaQuery';
import {
  largePeriodHint, noSmallerPeriodKeyForUser, periodRefused, retryAllowed, slowHint,
  suggestedPeriodLabel,
} from './pageHints';
import RawCoverageWarning from './RawCoverageWarning.vue';
import RowLimit from './RowLimit.vue';
import {
  columnWarnings, coverageLine, coverageLines, CoverageRequest, coverageRequests,
  createCoverageLoader, cutButton, cutDays, cutHash,
} from './rawCoverage';
import DimensionPicker from './DimensionPicker.vue';
import MetricPicker from './MetricPicker.vue';
import FilterPanel from './FilterPanel.vue';
import { filterChip, filterSummaryLines, SummaryLine } from './filterSummary';
import { viewChips } from './viewChips';
import { emptyState } from './emptyState';
import ResultTable from './ResultTable.vue';
import CompareTable from './CompareTable.vue';
import PivotTable from './PivotTable.vue';
import PivotPicker from './PivotPicker.vue';
import { parsePivotResult, PivotValue } from './pivot';
import {
  comparisonColumns, isComparing, mergeColumn, remainingColumns, requestColumns,
  withoutComparisonColumns,
} from './comparison';
import { archivedExportUrl, exportUrl } from './exportLink';
import ExplorationToolbar from './ExplorationToolbar.vue';
import SavedPicker from './SavedPicker.vue';
import {
  archivable, archivedReportHint, archivedResultFits, historyLostFrom, reportPageHash, stillShowing,
} from './archiveShape';
import { DailySumOffer, dailySumOffer, withDailySum } from './dailySum';
import {
  ArchivedLayout, archivedLayout, foldOnArchived, offersDailySum, offersSavedSetup,
} from './archivedView';
import { metricReasons } from './availability';
import { formatLongDate, TrendUnit } from './format';
import SaveDialog from './SaveDialog.vue';
import FeedbackBar from './FeedbackBar.vue';
import PromoLine, { PromoVariables } from './PromoLine.vue';
import PremiumBanner from './PremiumBanner.vue';
import { PremiumProps } from './premium';
import { FeedbackSettings } from './feedback';
import {
  archiveShapeChanged, CardSettings, differsFromSaved, findSaved, linkNamesOnlySaved,
  savedHashParams, savedKind, savedDescription, STATE_KEYS, stateToSave,
  withArchiveSegments, withCard, withDescription, withMenu,
} from './saved';
import ResultChart from './ResultChart.vue';
import {
  Catalog, ChartType, ChartView, ComparisonColumn, ExplorationState, OthersState, RawCoverage,
} from './types';
import {
  MAX_DIMENSIONS, MAX_METRICS, NUMBER_OPERATORS, parseState, STATE_HASH_KEYS, toDefinition,
  toHashParams,
} from './state';
import {
  canChart, chartMetricFor, compareChartHint, donutBlocker, donutNeedsOthers, effectiveChartType,
  effectiveView, needsFullTimeRows, othersAnswered, resultTitle,
} from './chart';
import {
  canTrend, mergeTrendLines, needsOwnLine, trendColumns, trendIsCurrent, withOwnLine,
} from './trend';
import { combinedSegment, rowFilterState } from './rows';
import { periodDays as daysOfPeriod } from './period';
import { createRequestGuard } from './requestGuard';
import { createRunQueue } from './runQueue';
import {
  addSaved, ArchivedResult, deleteSaved, errorText, loadArchivedExploration,
  loadArchivedTrend, loadCatalog,
  loadPeriodVisits,
  loadRawCoverage, loadSaved,
  loadSuggestedPeriod, menuLoaded, MenuSection, PeriodVisits, ResultRow, runComparison,
  runExploration, runOthers, runTrend,
  SavedExploration, SegmentChoice, setSavedMenu, SuggestedPeriod, TrendRow, updateSaved,
} from './api';

/** no metric left out: one array for every render */
const NONE_LEFT_OUT: string[] = [];

const HASH_KEYS = STATE_HASH_KEYS.concat([
  // Matomo's comparison of segments and periods
  'compareSegments', 'comparePeriods', 'compareDates',
]);

/** Globals of Matomo's Live plugin (segmented visits log). */
interface WindowWithLive {
  piwik?: { visitorLogEnabled?: boolean, hasSuperUserAccess?: boolean|number, userLogin?: string };
  SegmentedVisitorLog?: {
    show(apiMethod: string, segment: string, params: Record<string, unknown>): void,
  };
}

/** The part of DimensionPicker the page opens. */
interface PickerRef {
  openSlot: number|null;
  $el?: HTMLElement;
}

interface Data {
  MAX_DIMENSIONS: number;
  saved: SavedExploration[];
  savedLoaded: boolean;
  /** the first load of the saved list (a refused period waits for it before it asks the archive) */
  savedListLoad: Promise<void>|null;
  saveBusy: boolean;
  saveError: string;
  catalog: Catalog|null;
  state: ExplorationState|null;
  rows: ResultRow[]|null;
  /** what the saved exploration's report adds to rows it answered for a period the page refuses */
  archived: Omit<ArchivedResult, 'rows'>|null;
  /** the saved exploration whose archive that is (or was last) */
  archivedId: number;
  loading: boolean;
  error: string;
  loadError: string;
  /** the filter panel is open */
  filtersOpen: boolean;
  /** the archived exploration is being placed under Explorations before its report opens */
  placingArchived: boolean;
  /** a saved exploration the page asks its refused period again for, once the link names it */
  rerunFor: number;
  /** narrow screens: the setup column is open (it starts closed, below the result) */
  setupOpen: boolean;
  setupFolded: boolean;
  /** the archived view folded the setup itself (its remembered choice stays) */
  setupAutoFolded: boolean;
  /** ends watching the width (watchMedia) */
  stopWatching: () => void;
  /** the definition of the last request, as JSON: view and chart changes need no new request */
  lastDefinition: string;
  /** the period's visits and limits, null until known (or when they cannot be read) */
  periodVisits: PeriodVisits|null;
  /** how long the last request took, for the hint on slow explorations */
  elapsedMs: number|null;
  /** the most recent days that fit, when the period is too large; null while not asked for */
  suggestedPeriod: SuggestedPeriod|null;
  runTimer: number;
  abortController: AbortController|null;
  guard: ReturnType<typeof createRequestGuard>;
  /** the exact rest of the shown table ("Others", on demand), null until calculated */
  others: Record<string, number|null>|null;
  othersState: OthersState;
  /** a new run or a newer "Calculate" drops the answer of an older one */
  othersGuard: ReturnType<typeof createRequestGuard>;
  queue: ReturnType<typeof createRunQueue>;
  unmounted: boolean;
  /** by comparison column index: why that column could not be computed */
  columnErrors: Record<number, string>;
  /** the trend's lines, null until loaded */
  trendRows: TrendRow[]|null;
  trendLoading: boolean;
  /** an archived result's trend: its points, and how many of them the archive lacks */
  trendUnit: TrendUnit;
  trendMissing: number;
  /** a row is not among those the archive keeps at some of its points */
  trendCut: boolean;
  /** why the trend could not be loaded (without comparing) */
  trendError: string;
  /** by comparison column index: why its trend line could not be computed */
  trendErrors: Record<number, string>;
  /** the definition the trend was asked for ('' none): the same setup needs no new request */
  trendKey: string;
  trendSequence: number;
  trendAbort: AbortController|null;
  /**
   * every row of an exploration with a time dimension, for the chart's lines when the table is cut
   * at its row limit; null until loaded
   */
  fullRows: ResultRow[]|null;
  /** the definition fullRows belong to ('' none) */
  fullRowsKey: string;
  fullRowsAbort: AbortController|null;
  /** the raw data check by coverage request key ('own' first), only periods answered so far */
  coverage: Record<string, RawCoverage>;
  coverageLoader: ReturnType<typeof createCoverageLoader>|null;
}

export default defineComponent({
  inheritAttrs: false,
  components: {
    ActivityIndicator,
    Alert,
    RawCoverageWarning,
    RowLimit,
    DimensionPicker,
    MetricPicker,
    FilterPanel,
    ResultTable,
    PivotTable,
    PivotPicker,
    CompareTable,
    ResultChart,
    ExplorationToolbar,
    SavedPicker,
    SaveDialog,
    FeedbackBar,
    PromoLine,
    PremiumBanner,
  },
  props: {
    idSite: { type: Number, required: true },
    maxRows: { type: Number, required: true },
    defaultRows: { type: Number, required: true },
    /** at least write access to the site: may share saved explorations */
    canShare: { type: Boolean, default: false },
    canCopy: { type: Boolean, default: false },
    /** Matomo's sections a saved exploration can show in as a report */
    menuSections: { type: Array as PropType<MenuSection[]>, default: () => [] },
    archiveHistoryFrom: { type: String, default: null },
    /** archiving for the website's pre-processed segments (Archive/SegmentChoice) */
    segmentChoice: { type: Object as PropType<SegmentChoice|null>, default: null },
    promo: {
      type: Object as PropType<PromoVariables|null>,
      default: null,
    },
    /** the premium banner below the result (PremiumPromo); null: none, the tip line may show */
    premium: {
      type: Object as PropType<PremiumProps|null>,
      default: null,
    },
    feedback: {
      type: Object as PropType<FeedbackSettings>,
      default: () => ({ enabled: false, supportUrl: '', version: '' }),
    },
    maxDays: { type: Number, required: true },
    /** the funnel page's warning; the raw data check replaces it here (declared: no attribute) */
    rawDataFrom: { type: String, default: null },
    currencySymbol: { type: String, default: '' },
    hourLabels: { type: Array as PropType<string[]>, default: () => [] },
    /** columns per metric when comparing, the own one included (free: 4) */
    maxCompareColumns: { type: Number, default: 4 },
    /** lines of a line chart (free: 5) */
    maxTrendLines: { type: Number, default: 5 },
  },
  data(): Data {
    return {
      MAX_DIMENSIONS,
      saved: [],
      savedLoaded: false,
      savedListLoad: null,
      saveBusy: false,
      saveError: '',
      catalog: null,
      state: null,
      rows: null,
      archived: null,
      archivedId: 0,
      loading: false,
      error: '',
      loadError: '',
      filtersOpen: false,
      /** narrow screens only: whether the setup shows above the result */
      setupOpen: false,
      setupFolded: storedSetupFolded(browserStorage(), matchesMedia(MID_PAGE_QUERY)),
      setupAutoFolded: false,
      stopWatching: () => undefined,
      placingArchived: false,
      rerunFor: 0,
      lastDefinition: '',
      periodVisits: null,
      elapsedMs: null,
      suggestedPeriod: null,
      runTimer: 0,
      abortController: null,
      guard: createRequestGuard(),
      others: null,
      othersState: 'idle',
      othersGuard: createRequestGuard(),
      queue: createRunQueue(),
      unmounted: false,
      columnErrors: {},
      trendRows: null,
      trendLoading: false,
      trendUnit: 'day',
      trendMissing: 0,
      trendCut: false,
      trendError: '',
      trendErrors: {},
      trendKey: '',
      trendSequence: 0,
      trendAbort: null,
      fullRows: null,
      fullRowsKey: '',
      fullRowsAbort: null,
      coverage: {},
      coverageLoader: null,
    };
  },
  created() {
    // the browser's width crosses into or out of the widths where the setup starts folded
    this.stopWatching = watchMedia(MID_PAGE_QUERY, (squeezed) => {
      if (!this.archived) {
        this.setupFolded = storedSetupFolded(browserStorage(), squeezed);
      }
    });
    this.savedListLoad = markRaw(this.loadSavedList(true));
    loadCatalog().then((catalog) => {
      this.catalog = catalog;
      this.readState();
    }).catch((e) => {
      this.loadError = errorText(e);
    });
    // warnings only: without them the page works as before
    this.coverageLoader = createCoverageLoader(loadRawCoverage, (results) => {
      this.coverage = results;
    });
    this.coverageLoader.update(this.coverageRequestList);
    loadPeriodVisits().then((periodVisits) => {
      this.periodVisits = periodVisits;
      this.offerSmallerPeriod(false);
    }).catch(() => {
      this.offerSmallerPeriod(true);
    });
  },
  beforeUnmount() {
    this.unmounted = true;
    this.stopWatching();
    window.clearTimeout(this.runTimer);
    if (this.abortController) {
      this.abortController.abort();
    }
    if (this.trendAbort) {
      this.trendAbort.abort();
    }
    if (this.coverageLoader) {
      this.coverageLoader.stop();
    }
  },
  computed: {
    /** "n of 10" chosen metrics */
    metricsCount(): string {
      const chosen = this.state ? this.state.metrics.length : 0;
      return translate('FeinwerkDataExploration_MetricsCount', String(chosen), String(MAX_METRICS));
    },
    /** the table was cut: the row limit is reached or a number filter removed rows */
    tableCut(): boolean {
      // an archived result has no rest to calculate (the page's own run is refused for the period)
      if (!this.state || !this.rows || this.archived) {
        return false;
      }
      const shown = this.rows.filter((row) => !row.fwde_total).length;
      return shown >= this.state.limit
        || this.state.filters.some((filter) => NUMBER_OPERATORS.includes(filter.operator));
    },
    hashState(): string {
      const hash = MatomoUrl.hashParsed.value;
      return HASH_KEYS.map((key) => String(hash[key] ?? '')).join('|');
    },
    /** Matomo's comparison controls: the table's columns (the own one first) */
    comparison(): { columns: ComparisonColumn[], cut: boolean } {
      return comparisonColumns(
        ComparisonsStoreInstance.getSegmentComparisons(),
        ComparisonsStoreInstance.getPeriodComparisons(),
        this.maxCompareColumns,
        translate('General_Unknown'),
      );
    },
    comparing(): boolean {
      return isComparing(this.comparison.columns);
    },
    /** a pivot applies: chosen and Matomo does not compare */
    pivoting(): boolean {
      return !!this.state && !!this.state.pivot && !this.comparing;
    },
    /** unique visitors without their daily sum: the save panel offers it */
    dailySumOffer(): DailySumOffer|null {
      const { catalog, state } = this;
      if (!catalog || !state) {
        return null;
      }
      return dailySumOffer(state.metrics, catalog.metrics, {
        actionScope: this.actionScope,
        reasons: metricReasons(state, catalog),
      });
    },
    /** the exploration's metrics with the names the table shows: a KPI card picks one of them */
    /** whether Matomo would archive the setup once it is saved */
    archivableSetup(): boolean {
      return !this.state || archivable(this.state.metrics, this.state.filters);
    },
    saveMetrics(): { id: string, name: string }[] {
      const { catalog, state } = this;
      if (!catalog || !state) {
        return [];
      }
      return state.metrics.map((id) => {
        const metric = catalog.metrics.find((m) => m.id === id);
        const name = metric && this.actionScope && metric.nameInActionScope
          ? metric.nameInActionScope
          : metric?.name || id;
        return { id, name };
      });
    },
    /** the pivot's values of the result, for the chart */
    pivotValues(): PivotValue[] {
      return this.pivoting && this.rows ? parsePivotResult(this.rows).values : [];
    },
    compareLimitText(): string {
      return translate('FeinwerkDataExploration_CompareLimit', String(this.maxCompareColumns));
    },
    /** the rows without the total row */
    ownRows(): ResultRow[]|null {
      return this.rows ? this.rows.filter((row) => !row.fwde_total) : null;
    },
    actionScope(): boolean {
      const { catalog, state } = this;
      if (!catalog || !state) {
        return false;
      }
      return catalog.dimensions.some((d) => state.dimensions.includes(d.id) && d.scope === 'action')
        || catalog.metrics.some((m) => state.metrics.includes(m.id) && m.scope === 'action');
    },
    /** an empty result says what to do: with filters set, edit them */
    empty(): { message: string, editFilters: boolean } {
      return emptyState(this.state ? this.state.filters.length : 0);
    },
    /** period and segment of the result; none while comparing */
    chips(): { period: string, segment: string } | null {
      return viewChips(
        ComparisonsStoreInstance.getSegmentComparisons(),
        ComparisonsStoreInstance.getPeriodComparisons(),
        translate('General_Unknown'),
      );
    },
    /** "2 filters" in the result header, for narrow screens where the setup starts closed */
    filterChip(): { text: string, title: string } | null {
      if (!this.state || !this.catalog) {
        return null;
      }
      return filterChip(this.state, this.catalog, this.actionScope, translate);
    },
    /** the applied filters for the left column (with filter groups) */
    filterLines(): SummaryLine[] {
      if (!this.state || !this.catalog) {
        return [];
      }
      return filterSummaryLines(this.state, this.catalog, this.actionScope, translate);
    },
    view(): ChartView {
      const rowCount = this.ownRows ? this.ownRows.length : 0;
      return this.state ? effectiveView(this.state, rowCount) : 'table';
    },
    canChart(): boolean {
      return this.state ? canChart(this.ownRows ? this.ownRows.length : 0, this.state) : false;
    },
    chartType(): ChartType {
      return this.state
        ? effectiveChartType(
          this.state,
          this.ownRows ? this.ownRows.length : 0,
          this.donutReason,
          this.pivoting,
        )
        : 'bar';
    },
    /**
     * "Bars | Trend | Donut": two rows or more where a trend is possible; with a time dimension the
     * chart is already a line over time (one row: its trend)
     */
    showTypeSwitch(): boolean {
      return !!this.state && canTrend(this.state) && !!this.ownRows
        && this.ownRows.length >= 2;
    },
    /** why the donut cannot show the chart metric (a lang key), null when it can */
    donutReason(): string|null {
      // its rest ("Others") would run on the raw data
      if (this.archived) {
        return 'FeinwerkDataExploration_DonutNotFromArchive';
      }
      return this.state && this.catalog
        ? donutBlocker(this.state, this.catalog, this.chartMetric, this.comparing)
        : 'FeinwerkDataExploration_DonutNeedsCount';
    },
    /** the donut of a cut table needs the exact rest: asked automatically while the donut shows */
    donutNeedsOthers(): boolean {
      return donutNeedsOthers({
        chartType: this.chartType,
        view: this.view,
        cut: this.tableCut,
        othersState: this.othersState,
        loading: this.loading,
      });
    },
    /** the exact rest of the chart metric for the donut, null until calculated */
    donutOthers(): number|null {
      if (!this.tableCut || !this.others || this.othersState !== 'done') {
        return null;
      }
      const value = this.others[this.chartMetric];
      return typeof value === 'number' ? value : null;
    },
    /** why the donut's "Others" lacks the cut rows, '' when it is complete */
    donutOthersNote(): string {
      if (!this.tableCut || this.othersState === 'done') {
        return '';
      }
      return this.othersState === 'failed'
        ? 'FeinwerkDataExploration_OthersFailed'
        : 'FeinwerkDataExploration_OthersLoading';
    },
    showsTrend(): boolean {
      return !this.error && !!this.ownRows && this.ownRows.length > 0 && this.view !== 'table'
        && this.chartType === 'trend';
    },
    /** the comparison columns for the chart: lines of a time dimension, grouped bars otherwise */
    chartCompareColumns(): ComparisonColumn[] {
      return this.comparing ? this.comparison.columns : [];
    },
    /** the hint above a compared chart; none for grouped bars (they show every column) */
    compareHint(): string {
      const { state, chartType, chartCompareColumns } = this;
      return state ? compareChartHint(state, chartType, chartCompareColumns.length) : '';
    },
    /** the setup the visible trend needs, '' while none is visible or the table still loads */
    trendRequestKey(): string {
      return this.showsTrend && !this.loading ? this.lastDefinition : '';
    },
    /** the definition whose every row the chart's time lines need ('' none) */
    fullRowsRequestKey(): string {
      if (!this.state || this.loading || this.error || !this.ownRows || this.view === 'table'
        || this.archived) {
        return '';
      }
      const { length } = this.ownRows;
      return needsFullTimeRows(this.state, length, this.maxRows, this.comparing, this.pivoting)
        ? this.lastDefinition
        : '';
    },
    chartMetric(): string {
      return this.shownState ? chartMetricFor(this.shownState) : '';
    },
    /** the setup as the result shows it: without the metrics an archived result leaves out */
    shownState(): ExplorationState|null {
      const { state, archived } = this;
      if (!state || !archived || !archived.leftOut.length) {
        return state;
      }
      const metrics = state.metrics.filter((metric) => !archived.leftOut.includes(metric));
      return metrics.length ? { ...state, metrics } : state;
    },
    /** the archived result's boxes: source line, pending box, notes, empty line */
    archivedView(): ArchivedLayout|null {
      const { archived } = this;
      return archived ? archivedLayout(this.rows ? this.rows.length : 0, archived.notes) : null;
    },
    /** the left-out note offers to add the daily sum and save (through the save panel) */
    dailySumFromArchive(): boolean {
      return !!this.archived
        && offersDailySum(this.currentSaved, this.archived.leftOut, this.dailySumOffer);
    },
    /** a changed setup the archive does not hold: the way back to the saved one */
    savedSetupBack(): boolean {
      return offersSavedSetup(
        this.currentSaved,
        this.archiveShapeDiffers,
        this.comparing,
        !!this.error && periodRefused(this.error),
      );
    },
    isArchived(): boolean {
      return !!this.archived;
    },
    /** the archive chip's tooltip: what it is and how the setup can change again */
    /** above the setup: the result comes from the archive, a change of the setup leaves it */
    archivedSetupNote(): string {
      const { suggestedPeriod } = this;
      const parts = [translate('FeinwerkDataExploration_ArchivedResultNote')];
      if (suggestedPeriod) {
        // the shorter period's link follows this sentence
        parts.push(translate(suggestedPeriod.date
          ? 'FeinwerkDataExploration_ArchivedResultShorter' : this.noSmallerPeriodKey));
      }
      return parts.join(' ');
    },
    archivedChipTitle(): string {
      const { suggestedPeriod } = this;
      const parts = [translate('FeinwerkDataExploration_ArchivedResultNote')];
      if (suggestedPeriod && suggestedPeriod.date) {
        parts.push(translate('FeinwerkDataExploration_ArchivedResultShorter'), this.suggestedPeriodLabel);
      } else if (suggestedPeriod) {
        parts.push(translate(this.noSmallerPeriodKey));
      }
      return parts.join(' ');
    },
    /** the metrics the archived result leaves out, for the metric list */
    leftOutMetrics(): string[] {
      return this.archived ? this.archived.leftOut : NONE_LEFT_OUT;
    },
    /**
     * the open saved exploration answers a period the page refuses from its archive: an archived
     * table without a pivot, nothing compared, and a setup that keeps what its archive holds
     */
    archivedFits(): boolean {
      return archivedResultFits(this.currentSaved, this.archiveShapeDiffers, this.comparing);
    },
    /** the setup changes what the open saved exploration's archive holds (not sort or view) */
    archiveShapeDiffers(): boolean {
      if (!this.currentSaved || !this.state || !this.catalog) {
        return true;
      }
      const limits = { defaultRows: this.defaultRows, maxRows: this.maxRows };
      return archiveShapeChanged(
        this.currentSaved,
        toHashParams(this.state),
        String(MatomoUrl.parsed.value.segment || ''),
        this.catalog,
        limits,
      );
    },
    /** "Open in exploration" shortened a report's period: say so while the page shows that range */
    shortenedNote(): string {
      const days = shortenedDays(MatomoUrl.parsed.value as Record<string, unknown>);
      return days > 0 ? translate('FeinwerkDataExploration_OpenedShortened', String(days)) : '';
    },
    largePeriodHint(): string {
      return largePeriodHint(this.periodVisits);
    },
    slowHint(): string {
      return slowHint(this.elapsedMs, this.periodVisits, this.loading, this.error);
    },
    suggestedPeriodLabel(): string {
      return suggestedPeriodLabel(this.suggestedPeriod?.days || 0);
    },
    canRetry(): boolean {
      return retryAllowed(this.error);
    },
    noSmallerPeriodKey(): string {
      return noSmallerPeriodKeyForUser();
    },
    visitsLogEnabled(): boolean {
      const { piwik } = window as unknown as WindowWithLive;
      return !!(piwik && piwik.visitorLogEnabled);
    },
    title(): string {
      return this.currentSaved ? this.currentSaved.name : this.resultName;
    },
    resultName(): string {
      return this.catalog && this.state ? resultTitle(this.state, this.catalog) : '';
    },
    /** the open saved exploration's description, '' without one */
    savedText(): string {
      return this.currentSaved ? savedDescription(this.currentSaved) : '';
    },
    currentSaved(): SavedExploration|null {
      // a KPI card opens as its exploration on this page
      return findSaved(this.saved, String(MatomoUrl.parsed.value.fwdeSaved || ''), ['table', 'kpi']);
    },
    /** The page shows another setup than the open saved exploration (changed, or an older link). */
    savedChanged(): boolean {
      if (!this.currentSaved || !this.state || !this.catalog) {
        return false;
      }
      const limits = { defaultRows: this.defaultRows, maxRows: this.maxRows };
      const segment = String(MatomoUrl.parsed.value.segment || '');
      return differsFromSaved(
        this.currentSaved,
        toHashParams(this.state),
        segment,
        this.catalog,
        limits,
      );
    },
    login(): string {
      const { piwik } = window as unknown as WindowWithLive;
      return String((piwik && piwik.userLogin) || '');
    },
    periodDays(): string[]|null {
      const parsed = MatomoUrl.parsed.value;
      const today = new Date().toISOString().substring(0, 10);
      return daysOfPeriod(String(parsed.period), String(parsed.date), today);
    },
    /** the periods of the raw data check: the own one, then each distinct compared period */
    coverageRequestList(): CoverageRequest[] {
      const parsed = MatomoUrl.parsed.value;
      return coverageRequests(
        { period: String(parsed.period || ''), date: String(parsed.date || '') },
        this.comparing ? this.comparison.columns : [],
      );
    },
    coverageRequestKey(): string {
      return JSON.stringify(
        this.coverageRequestList.map((request) => [request.period, request.date]),
      );
    },
    /** each request's warning line ('' when complete or not answered yet) */
    coverageLineByKey(): Record<string, string> {
      const periods = ComparisonsStoreInstance.getPeriodComparisons();
      const lines: Record<string, string> = {};
      this.coverageRequestList.forEach((request) => {
        const result = this.coverage[request.key];
        if (result) {
          lines[request.key] = coverageLine(
            { title: this.coverageTitle(request, periods), own: request.key === 'own', result },
            Matomo.language,
            translate,
          );
        }
      });
      return lines;
    },
    coverageWarning(): { intro: string, lines: string[], beforeData: string|null } {
      const periods = ComparisonsStoreInstance.getPeriodComparisons();
      const entries = this.coverageRequestList
        .filter((request) => this.coverage[request.key])
        .map((request) => ({
          title: this.coverageTitle(request, periods),
          own: request.key === 'own',
          result: this.coverage[request.key],
        }));
      return coverageLines(entries, Matomo.language, translate);
    },
    /** days the button cuts from every period; null without an answer for each period */
    coverageCut(): number|null {
      const results = this.coverageRequestList.map((request) => this.coverage[request.key]);
      return results.every((result) => result) ? cutDays(results) : null;
    },
    /** the cut button's label and title, null when no cut is offered */
    coverageCutButton(): { label: string, title: string }|null {
      if (this.coverageCut === null) {
        return null;
      }
      const results = this.coverageRequestList.map((request) => this.coverage[request.key]);
      return cutButton(results, this.coverageCut, Matomo.language, translate);
    },
    coverageColumnWarnings(): Record<number, string> {
      return columnWarnings(this.coverageRequestList, this.coverageLineByKey);
    },
    /** a refusal for the period stands calm, with the shorter period in its box */
    refusal(): RefusalBox {
      return refusalBox(periodRefused(this.error), this.suggestedPeriod, this.archivedHint);
    },
    /**
     * The archived report's one click in the error's box, which is calm then: the exploration was
     * refused for its period and its saved version's report covers any period.
     */
    archivedAction(): ''|'open'|'show' {
      const hint = this.archivedHint;
      return (hint === 'open' || hint === 'show') && periodRefused(this.error) ? hint : '';
    },
    /**
     * the archived exploration's report hint for a period it cannot cover (archived reports); none
     * while the setup differs from the saved one, which its report holds
     */
    archivedHint(): ''|'open'|'show'|'place' {
      return archivedReportHint(this.currentSaved, this.savedChanged);
    },
    /**
     * the first day a changed archived exploration rebuilds (archive_history_months or the raw
     * data's start): a change of what shapes its archive starts its history again (the panel warns)
     */
    historyLostFrom(): string {
      const hash = MatomoUrl.hashParsed.value as Record<string, unknown>;
      const from = historyLostFrom(this.currentSaved, hash, String(hash.segment || ''), this.archiveHistoryFrom);
      return from ? formatLongDate(from, Matomo.language) : '';
    },
  },
  watch: {
    /** a new exploration saved after a refusal: its period is asked again (saveExploration) */
    currentSaved(saved: SavedExploration|null, before: SavedExploration|null) {
      if (saved && this.rerunFor && saved.id === this.rerunFor) {
        this.rerunFor = 0;
        if (this.error && periodRefused(this.error)) {
          this.run();
        }
      }
      // another exploration than the one whose archive shows, or one whose archive can answer the
      // period refused before: once its setup is read (a changed one runs by itself)
      const other = (saved ? saved.id : 0) !== (before ? before.id : 0);
      this.$nextTick(() => {
        this.leaveOtherArchive();
        if (other && !this.unmounted && !this.loading && this.error && periodRefused(this.error)
          && this.archivedFits) {
          this.run();
        }
      });
    },
    /** wide screens: the archived view starts with the setup folded (foldOnArchived) */
    isArchived(isArchived: boolean, wasArchived: boolean) {
      const fold = foldOnArchived(
        wasArchived,
        isArchived,
        { folded: this.setupFolded, auto: this.setupAutoFolded },
        storedSetupFolded(browserStorage(), matchesMedia(MID_PAGE_QUERY)),
      );
      // the setup folds away under the focus (a metric chosen back): it goes to the Setup button
      const active = document.activeElement;
      const inSetup = !!active && !!(this.$el as HTMLElement).querySelector('#fwde-setup')?.contains(active);
      this.setupFolded = fold.folded;
      this.setupAutoFolded = fold.auto;
      if (fold.folded && inSetup) {
        this.$nextTick(() => this.focusSetupButton());
      }
    },
    donutNeedsOthers(needed: boolean) {
      if (needed) {
        this.calculateOthers();
      }
    },
    hashState() {
      // back/forward or a pasted link changed the exploration parameters
      this.readState();
    },
    trendRequestKey(key: string) {
      if (key !== '' && key !== this.trendKey) {
        this.loadTrend(key);
      }
    },
    coverageRequestKey() {
      if (this.coverageLoader) {
        this.coverageLoader.update(this.coverageRequestList);
      }
    },
    fullRowsRequestKey(key: string) {
      if (key !== '' && key !== this.fullRowsKey) {
        this.loadFullRows(key);
      }
    },
  },
  methods: {
    translate,
    readState() {
      if (!this.catalog) {
        return;
      }
      const limits = { defaultRows: this.defaultRows, maxRows: this.maxRows };
      const state = parseState(MatomoUrl.parsed.value, this.catalog, limits);
      this.state = state;
      // "Explore this row" from a report: open the second-dimension picker once
      if (MatomoUrl.parsed.value.fwdeBreakdown === '1') {
        this.openNextDimension();
        MatomoUrl.updateHash({ ...MatomoUrl.hashParsed.value, fwdeBreakdown: '' });
      }
      const definition = JSON.stringify([
        toDefinition(state, this.comparing),
        this.comparing ? this.comparison.columns : [],
      ]);
      if (definition !== this.lastDefinition) {
        const first = this.lastDefinition === '';
        this.lastDefinition = definition;
        // a trend of the old setup is void: its open and further requests stop
        if (this.trendAbort) {
          this.trendAbort.abort();
        }
        // an unfinished one is asked again when this setup comes back
        if (this.trendLoading) {
          this.trendKey = '';
        }
        // so are the chart's full rows
        if (this.fullRowsAbort) {
          this.fullRowsAbort.abort();
        }
        this.fullRows = null;
        this.fullRowsKey = '';
        // a short pause, so a few quick changes start one request; the table is dimmed meanwhile
        window.clearTimeout(this.runTimer);
        if (first) {
          this.run();
        } else {
          this.loading = true;
          this.runTimer = window.setTimeout(() => this.run(), RUN_DELAY_MS);
        }
      }
    },
    /** a change of the exploration: validated, then into the URL hash (which runs it) */
    update(change: Partial<ExplorationState>) {
      if (!this.state || !this.catalog) {
        return;
      }
      const next = { ...this.state, ...change };
      const limits = { defaultRows: this.defaultRows, maxRows: this.maxRows };
      // re-validate: e.g. a removed dimension makes filters and the sort column on it invalid
      const valid = parseState(toHashParams(next), this.catalog, limits);
      MatomoUrl.updateHash({
        ...MatomoUrl.hashParsed.value, ...toHashParams(valid), fwdeBreakdown: '',
      });
    },
    /** Asks for the most recent days that fit when the period is too large or too long. */
    offerSmallerPeriod(countFailed: boolean) {
      if (!needsSmallerPeriod(this.periodVisits, countFailed)) {
        return;
      }
      loadSuggestedPeriod().then((suggestion) => {
        this.suggestedPeriod = suggestion || {};
      }).catch(() => undefined);
    },
    /**
     * The archived result belongs to one saved exploration: another one with the same setup (a
     * copy, one chosen from the list) asks its own archive, and none is left when it is deleted. A
     * KPI card or a copy that is not archived keeps the result it was saved from.
     */
    leaveOtherArchive() {
      const id = this.currentSaved ? this.currentSaved.id : 0;
      if (!this.unmounted && this.archived && !this.loading && id !== this.archivedId
        && (id === 0 || this.archivedFits)) {
        this.run();
      }
    },
    /** The archived exploration's own menu page, for the same period (archived reports). */
    openArchivedReport() {
      const saved = this.currentSaved;
      if (saved && saved.menu) {
        this.openReportPage(saved.menu, saved.id);
      }
    },
    /**
     * Places the archived exploration under Explorations and opens its report there once Matomo's
     * menu has loaded again (opening the page cancels a reload still running, and the new page is
     * then never found).
     */
    showArchivedReport() {
      const saved = this.currentSaved;
      if (!saved || this.placingArchived) {
        return;
      }
      const menu = 'FeinwerkDataExploration_Explorations';
      this.placingArchived = true;
      setSavedMenu(saved.id, menu)
        .then(() => menuLoaded())
        .then(() => {
          const hash = MatomoUrl.hashParsed.value as Record<string, unknown>;
          if (stillShowing(saved.id, hash, this.unmounted)) {
            this.openReportPage(menu, saved.id);
          }
        })
        .catch((e) => {
          this.error = errorText(e);
        })
        .finally(() => {
          this.placingArchived = false;
        });
    },
    /** the save panel's offer: the daily sum right after unique visitors (the table runs again) */
    addDailySum() {
      if (this.state) {
        this.update({ metrics: withDailySum(this.state.metrics) });
      }
    },
    /**
     * The archived view's left-out note: the daily sum added, then the save panel, which names
     * what the exploration's history keeps and offers to save it as a new one
     */
    addDailySumAndSave() {
      this.addDailySum();
      const dialog = this.$refs.saveDialog as { open: boolean, toggle(): void }|undefined;
      if (dialog && !dialog.open) {
        dialog.toggle();
      }
    },
    /**
     * back to the saved exploration's setup after a change, for the page's period; the focus
     * goes to the Setup button (the box with this link goes with the refusal)
     */
    backToSavedSetup() {
      if (this.currentSaved) {
        this.focusSetupButton();
        this.openSaved(this.currentSaved);
      }
    },
    /** the Setup button the screen shows: the fold on wide screens, the toggle on narrow ones */
    focusSetupButton() {
      const root = this.$el as HTMLElement;
      const button = [...root.querySelectorAll<HTMLElement>('.fwde-setup-fold, .fwde-setup-toggle')]
        .find((el) => el.offsetParent !== null);
      if (button) {
        button.focus();
      }
    },
    openReportPage(menu: string, id: number) {
      const saved = this.saved.find((one) => one.id === id);
      const hash = MatomoUrl.hashParsed.value as Record<string, unknown>;
      MatomoUrl.updateHash(saved
        ? reportPageHash(hash, saved, menu)
        : { ...hash, category: menu, subcategory: `fwdeSaved${id}` });
    },
    /** A period's name in the raw data warning: Matomo's title of the period as compared. */
    coverageTitle(request: CoverageRequest, periods: { title: string }[]): string {
      if (request.key === 'own') {
        return periods.length ? periods[0].title : '';
      }
      const column = this.comparison.columns[request.columns[0] - 1];
      return column ? (column.periodTitle || column.title) : request.date;
    },
    /** Every period from the same later day on, so all are complete and equally long. */
    showCompleteDays() {
      const { own } = this.coverage;
      if (!own || this.coverageCut === null) {
        return;
      }
      const compared: Record<string, RawCoverage> = {};
      this.coverageRequestList.forEach((request) => {
        if (request.key !== 'own' && this.coverage[request.key]) {
          compared[`${request.period}|${request.date}`] = this.coverage[request.key];
        }
      });
      MatomoUrl.updateHash(cutHash(MatomoUrl.hashParsed.value, own, compared, this.coverageCut));
    },
    /** Another period for the same exploration: a range of days (the page reloads its widget). */
    showFrom(range: string) {
      MatomoUrl.updateHash({ ...MatomoUrl.hashParsed.value, period: 'range', date: range });
    },
    /**
     * The saved explorations the user may open; without them the page works as before.
     *
     * @param openFromLink a link that names only a saved exploration (a bookmark) opens its setup
     */
    loadSavedList(openFromLink = false): Promise<void> {
      return loadSaved().then((list) => {
        this.saved = list;
        this.savedLoaded = true;
        const linked = this.currentSaved;
        if (openFromLink && linked && linkNamesOnlySaved(MatomoUrl.hashParsed.value)) {
          this.openSaved(linked);
        }
      }).catch(() => undefined);
    },
    /**
     * A delete in the manage panel: the list again, and the open exploration, when it was the one,
     * stays on screen as a new one, as after a delete in the save panel (deleteCurrent).
     */
    savedDeleted(id: number) {
      this.loadSavedList().then(() => {
        const hash = MatomoUrl.hashParsed.value;
        if (String(hash.fwdeSaved || '') === String(id)) {
          MatomoUrl.updateHash({ ...hash, fwdeSaved: '' });
        }
      });
    },
    /** Opens a saved exploration (its state and segment), or a new one with the default state. */
    openSaved(saved: SavedExploration|null) {
      const hash = { ...MatomoUrl.hashParsed.value };
      if (saved) {
        MatomoUrl.updateHash({ ...hash, ...savedHashParams(saved) });
        return;
      }
      STATE_KEYS.forEach((key) => {
        hash[key] = '';
      });
      MatomoUrl.updateHash({ ...hash, fwdeSaved: '' });
    },
    saveExploration(event: {
      name: string, shared: boolean, asNew: boolean, menu: string, description: string,
      card?: CardSettings, archiveSegments?: boolean,
    }) {
      if (!this.state) {
        return;
      }
      const explored = stateToSave(toHashParams(this.state));
      const fields = {
        name: event.name,
        // the menu place, the segment choice and the description go into the saved state, never
        // into the link (saved reports); a KPI card keeps its settings instead of the first two
        state: withDescription(
          event.card
            ? withCard(explored, event.card)
            : withArchiveSegments(withMenu(explored, event.menu), !!event.archiveSegments),
          event.description,
        ),
        segment: String(MatomoUrl.parsed.value.segment || ''),
        shared: event.shared,
      };
      const current = this.currentSaved;
      // a saved funnel is never overwritten by a table, a table never by a card (and back)
      const request = current && current.canEdit && !event.asNew
        && savedKind(current) === (event.card ? 'kpi' : 'table')
        ? updateSaved(current.id, fields).then(() => current.id)
        : addSaved(fields).then((result) => Number(result.id));
      this.saveBusy = true;
      this.saveError = '';
      request.then((id) => this.loadSavedList().then(() => {
        const hash = MatomoUrl.hashParsed.value;
        const same = String(hash.fwdeSaved || '') === String(id);
        // a period refused for the changed setup is asked again, now that a saved exploration
        // holds it (its archive answers, or its history is prepared): at once when the link stays
        // the same, else once it names the new exploration (watcher currentSaved)
        if (this.error && periodRefused(this.error)) {
          if (same) {
            this.run();
          } else {
            this.rerunFor = Number(id);
          }
        }
        MatomoUrl.updateHash({ ...hash, fwdeSaved: String(id) });
      })).catch((e) => {
        this.saveError = errorText(e);
      }).finally(() => {
        this.saveBusy = false;
      });
    },
    deleteCurrent() {
      const current = this.currentSaved;
      if (!current) {
        return;
      }
      this.saveBusy = true;
      this.saveError = '';
      deleteSaved(current.id)
        .then(() => this.loadSavedList())
        .then(() => {
          MatomoUrl.updateHash({ ...MatomoUrl.hashParsed.value, fwdeSaved: '' });
        })
        .catch((e) => {
          this.saveError = errorText(e);
        })
        .finally(() => {
          this.saveBusy = false;
        });
    },
    filterToRow(row: ResultRow) {
      if (this.state) {
        this.update(rowFilterState(this.state, row));
      }
    },
    breakDownRow(row: ResultRow) {
      this.filterToRow(row);
      this.openNextDimension();
    },
    /**
     * Narrow screens: close the setup and bring the result into view, the focus on the setup
     * button above it.
     */
    showResult() {
      this.setupOpen = false;
      this.$nextTick(() => {
        const toggle = (this.$el as HTMLElement).querySelector<HTMLElement>('.fwde-setup-toggle');
        if (toggle) {
          toggle.scrollIntoView({ block: 'start' });
          toggle.focus({ preventScroll: true });
        }
      });
    },
    /** wide screens: the setup column folded away or shown, remembered for the next visit */
    toggleSetupFold() {
      this.setupFolded = !this.setupFolded;
      this.setupAutoFolded = false;
      // the archived view's choice lasts for the view: the one remembered stays
      if (!this.archived) {
        rememberSetupFolded(browserStorage(), this.setupFolded);
      }
    },
    /** the dimension picker's next empty slot ("break down", "Explore this row") */
    openNextDimension() {
      this.setupOpen = true;
      // shown for this step, the remembered choice stays
      this.setupFolded = false;
      this.setupAutoFolded = false;
      this.$nextTick(() => {
        const picker = this.$refs.dimensionPicker as PickerRef|undefined;
        if (picker) {
          const chosen = this.state ? this.state.dimensions.length : 1;
          picker.openSlot = Math.min(MAX_DIMENSIONS - 1, chosen);
          if (picker.$el) {
            picker.$el.scrollIntoView({ block: 'nearest' });
          }
        }
      });
    },
    /** Matomo's segmented visits log: the row's visits within the page's segment. */
    showRowVisits(row: ResultRow) {
      const segment = combinedSegment(
        String(MatomoUrl.parsed.value.segment || ''),
        row.segment ? String(row.segment) : null,
      );
      const log = (window as unknown as WindowWithLive).SegmentedVisitorLog;
      if (segment && log) {
        log.show('FeinwerkDataExploration.getExploration', segment, {});
      }
    },
    sortBy(column: string) {
      if (!this.state) {
        return;
      }
      const isDescending = this.state.sort === column && this.state.sortOrder === 'desc';
      const sortOrder = isDescending ? 'asc' : 'desc';
      this.update({ sort: column, sortOrder });
    },
    run() {
      if (!this.state) {
        return;
      }
      this.loading = true;
      this.error = '';
      // one exploration at a time: a change while one runs starts when it ends (see runQueue)
      if (this.queue.request()) {
        this.start();
      }
    },
    /**
     * The comparison table, column by column: first the own view with its
     * total and shares (asked as its own column 1), then each comparison in its own request; a
     * column that fails gets a hint, the others stay.
     */
    runCompared(
      state: ExplorationState,
      latest: () => boolean,
      abortController: AbortController,
    ): Promise<void> {
      const { columns } = this.comparison;
      return runComparison(state, columns[0], abortController).then((first) => {
        if (!latest()) {
          return undefined;
        }
        this.rows = withoutComparisonColumns(first);
        this.columnErrors = {};
        return requestColumns(
          remainingColumns(this.rows, columns),
          (n) => runComparison(state, columns[n], abortController),
          () => latest() && !abortController.signal.aborted,
          (n, rows) => {
            if (this.rows) {
              this.rows = mergeColumn(this.rows, rows, n);
            }
          },
          (n, e) => {
            this.columnErrors = { ...this.columnErrors, [n]: errorText(e) };
          },
        );
      });
    },
    /**
     * The trend: only while it is visible, after the table; without comparing one
     * request for the first rows, otherwise one per comparison column. A newer setup makes older
     * answers void; a failing column keeps the other lines.
     */
    loadTrend(key: string) {
      if (!this.state) {
        return;
      }
      if (this.trendAbort) {
        this.trendAbort.abort();
      }
      const abortController = new AbortController();
      this.trendAbort = abortController;
      this.trendSequence += 1;
      const sequence = this.trendSequence;
      const latest = () => !this.unmounted && trendIsCurrent({ sequence, key }, {
        sequence: this.trendSequence,
        definition: this.lastDefinition,
        aborted: abortController.signal.aborted,
      });
      const { state } = this;
      const { columns } = this.comparison;
      this.trendKey = key;
      this.trendRows = null;
      this.trendError = '';
      this.trendErrors = {};
      this.trendLoading = true;
      this.trendUnit = 'day';
      this.trendMissing = 0;
      this.trendCut = false;
      if (this.archived) {
        this.loadTrendFromArchive(this.archivedId, latest, abortController);
        return;
      }
      let lines: TrendRow[] = [];
      requestColumns(
        trendColumns(columns),
        (n) => runTrend(state, n === 0 ? null : columns[n], abortController),
        latest,
        (n, rows) => {
          lines = mergeTrendLines(lines, rows as TrendRow[], n);
          this.trendRows = lines;
        },
        (n, e) => {
          if (n === 0) {
            this.trendError = errorText(e);
            // the same setup may be asked again (switch away and back)
            this.trendKey = '';
          } else {
            this.trendErrors = { ...this.trendErrors, [n]: errorText(e) };
          }
        },
      ).then(() => {
        // every comparison failed: the own line still shows
        if (!latest() || !needsOwnLine(lines, columns)) {
          return undefined;
        }
        return runTrend(state, columns[0], abortController).then((rows) => {
          if (latest()) {
            lines = withOwnLine(lines, rows as TrendRow[]);
            this.trendRows = lines;
          }
        }).catch(() => undefined);
      }).finally(() => {
        if (latest()) {
          this.trendLoading = false;
        }
      });
    },
    /** The trend of an archived result: its weeks or months (days up to three) from the archive. */
    loadTrendFromArchive(
      idSaved: number,
      latest: () => boolean,
      abortController: AbortController,
    ) {
      const { sort, sortOrder } = this.state as ExplorationState;
      loadArchivedTrend(idSaved, { sort, order: sortOrder }, abortController).then((trend) => {
        if (latest()) {
          this.trendRows = trend.rows;
          this.trendUnit = trend.unit;
          this.trendMissing = trend.missing;
          this.trendCut = trend.cut > 0;
        }
      }).catch((e) => {
        if (latest()) {
          this.trendError = errorText(e);
          this.trendKey = '';
        }
      }).finally(() => {
        if (latest()) {
          this.trendLoading = false;
        }
      });
    },
    /**
     * Every row of the exploration (the largest row limit) for the chart's time lines: the table
     * keeps its limit. On failure the chart stays with the table's rows and its hint.
     */
    loadFullRows(key: string) {
      if (!this.state) {
        return;
      }
      if (this.fullRowsAbort) {
        this.fullRowsAbort.abort();
      }
      const abortController = new AbortController();
      this.fullRowsAbort = abortController;
      this.fullRowsKey = key;
      this.fullRows = null;
      runExploration({ ...this.state, limit: this.maxRows }, abortController).then((rows) => {
        if (!this.unmounted && !abortController.signal.aborted && this.lastDefinition === key) {
          this.fullRows = rows;
        }
      }).catch(() => {
        if (this.lastDefinition === key) {
          // the same setup may be asked again later
          this.fullRowsKey = '';
        }
      });
    },
    /** the export: the saved report's for an archived result, all columns while comparing */
    exportUrlFor(): ((format: 'CSV'|'TSV') => string)|undefined {
      if (this.archived) {
        return this.archivedExport;
      }
      return this.comparing ? this.compareExportUrl : undefined;
    },
    archivedExport(format: 'CSV'|'TSV'): string {
      return archivedExportUrl(this.archivedId, format);
    },
    compareExportUrl(format: 'CSV'|'TSV'): string {
      return this.state ? exportUrl(this.state, format, this.comparison.columns) : '';
    },
    /** the exact rest of the shown table, asked by "Calculate" (on demand) */
    calculateOthers() {
      if (!this.state) {
        return;
      }
      const id = this.othersGuard.start();
      this.othersState = 'loading';
      runOthers(this.state).then((others) => {
        if (this.othersGuard.isLatest(id)) {
          ({ others: this.others, othersState: this.othersState } = othersAnswered(others));
        }
      }).catch(() => {
        if (this.othersGuard.isLatest(id)) {
          this.othersState = 'failed';
        }
      });
    },
    start() {
      if (!this.state || this.unmounted) {
        this.queue.finish();
        return;
      }
      // a new table: an earlier rest no longer belongs to it, and a pending one is dropped
      this.othersGuard.start();
      this.others = null;
      this.othersState = 'idle';
      const abortController = new AbortController();
      this.abortController = abortController;
      const id = this.guard.start();
      const started = Date.now();
      this.elapsedMs = null;
      const latest = () => this.guard.isLatest(id) && !this.queue.isPending();
      const current = this.state;
      // a setup the archive does not hold runs on its own: the archived view ends now
      if (this.archived && !this.archivedFits) {
        this.archived = null;
        this.rows = null;
      }
      const own = this.comparing
        ? this.runCompared(current, latest, abortController)
        : runExploration(current, abortController).then((rows) => {
          if (latest()) {
            this.rows = rows;
          }
        });
      const request = own.then(() => {
        if (latest()) {
          this.archived = null;
        }
      }).catch((e) => {
        // a period the page refuses: an archived saved exploration answers it from its report
        // (once the saved list is there); if that fails too, the page's own refusal stays
        if (!periodRefused(errorText(e))) {
          throw e;
        }
        return (this.savedListLoad || Promise.resolve()).then(() => {
          const saved = this.currentSaved;
          if (!saved || !this.archivedFits || !latest() || abortController.signal.aborted) {
            throw e;
          }
          const { sort, sortOrder, limit } = current;
          const shown = { sort, order: sortOrder, limit };
          return loadArchivedExploration(saved.id, shown, abortController).then((result) => {
            if (latest()) {
              this.rows = result.rows;
              // another exploration's archive has a trend of its own
              if (this.archivedId !== saved.id) {
                this.trendKey = '';
              }
              this.archivedId = saved.id;
              this.archived = {
                source: result.source, leftOut: result.leftOut || [], notes: result.notes || [],
              };
            }
          }, () => {
            throw e;
          });
        });
      });
      request.then(() => {
        if (latest()) {
          this.elapsedMs = Date.now() - started;
        }
      }).catch((e) => {
        if (this.guard.isLatest(id) && !this.queue.isPending() && !abortController.signal.aborted) {
          this.error = errorText(e);
          this.archived = null;
        }
      }).finally(() => {
        if (this.queue.finish()) {
          this.start();
        } else if (this.guard.isLatest(id)) {
          this.loading = false;
          // another exploration was chosen meanwhile
          this.leaveOtherArchive();
        }
      });
    },
  },
});
</script>
