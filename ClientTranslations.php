<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration;

/**
 * The plugin's translation keys the browser code uses (vue/src, javascripts), in the order of lang/en.json. Matomo puts
 * every client-side key into the HTML of every page it renders, so the texts the server translates itself (settings,
 * System Check, refusals, report notes, the connector installer) stay out. TranslationsTest compares this list with
 * the keys the browser code uses: a new key there fails the test until it is added here.
 */
final class ClientTranslations
{
    public const KEYS = [
        'GroupAcquisition', 'GroupVisitor', 'GroupTechnology', 'GroupTime', 'GroupVisit', 'GroupBehaviour',
        'GroupCustom', 'KpiSoFar', 'KpiNoValue', 'KpiVsPreviousDay', 'KpiVsPreviousWeek', 'KpiVsPreviousMonth',
        'KpiVsWeekday', 'KpiVsAverageDay1', 'KpiVsAverageDay2', 'KpiVsAverageDay3', 'KpiVsAverageDay4',
        'KpiVsAverageDay5', 'KpiVsAverageDay6', 'KpiVsAverageDay7', 'KpiVsAverageWeeks', 'KpiVsAverageMonths',
        'ErrorTimeout', 'ErrorPeriodTooLong', 'ErrorPeriodTooLongSuperUser', 'ErrorTooManyVisits', 'ErrorBusy',
        'Explorations',
        'FreeFormTable', 'Dimension', 'SecondDimension', 'NoSecondDimension', 'ThirdDimension', 'Pivot',
        'PivotValues', 'PivotPaused', 'ReasonNotWithPivot', 'ChooseDimension', 'SearchDimensions', 'Metrics',
        'SearchMetrics', 'MetricGroupVisits', 'MetricGroupGoals', 'MetricGroupActions', 'MetricGroupGoal',
        'MetricAllGoals', 'Filters', 'FilterChipOne', 'FilterChipMany', 'AddFilter', 'EditFilters',
        'NoRowsMatchFilters', 'RemoveFilter', 'FilterColumn', 'FilterCondition', 'FilterValue',
        'FilterNeedsValue', 'FilterNeedsNumber', 'FilterNeedsChoice', 'FilterChooseValues', 'SearchValues', 'OperatorContains', 'OperatorEquals', 'OperatorNotContains',
        'OperatorNotEquals', 'OperatorStartsWith', 'OperatorEndsWith', 'OperatorGt', 'OperatorLt',
        'OperatorNotStartsWith', 'OperatorNotEndsWith', 'OperatorMatches', 'OperatorGte', 'OperatorLte', 'OperatorIn', 'OperatorNotIn', 'FilterCodesMore',
        'OperatorEmpty', 'OperatorNotEmpty', 'FilterMatch', 'FilterMatchAll', 'FilterMatchAny',
        'FilterGroupsMatch', 'FilterGroupsMatchAll', 'FilterGroupsMatchAny', 'FilterGroup', 'FilterAddGroup',
        'FilterAddCondition', 'FilterJoinAnd', 'FilterJoinOr', 'FilterConditionCount', 'FilterLimitConditions',
        'FilterLimitGroups', 'FilterPatternTooLong', 'FilterPatternHelp', 'FilterEmptyHelp',
        'FilterUnknownHelp', 'Rows',
        'ShowFullValues', 'ShortenValues', 'ExportAs', 'CopyLink', 'LinkCopied', 'CopyLinkByHand', 'RowCount',
        'LimitReached', 'OvercountHintVisit', 'PivotOvercountHint', 'TotalsNumberConditions',
        'PivotTotalsNumberConditions', 'OpenedShortened', 'OvercountHintVisitor', 'FewVisits', 'FewVisitsNote', 'FewVisitsAdd', 'OthersCalculate',
        'OthersTitle', 'OthersFailed', 'NotCalculated', 'DonutRestLoading', 'RawDataWarning', 'LoadingExploration',
        'ReasonNoCommonActions', 'ReasonMetricNeverMatches', 'ReasonMaxMetrics', 'ReasonAlreadyChosen',
        'ReasonPivotTime', 'ReasonPivotCells', 'SortBy', 'NoMatches', 'UnitPercent', 'UnitSeconds',
        'OpenInExploration', 'Examples', 'ExampleChannelsByDevice', 'ExampleEntryPagesByChannel',
        'ExampleEventsPerPage', 'ExampleCampaignsByGoals', 'Setup', 'ShowResult', 'Dimensions', 'MetricsCount', 'View', 'ViewTable',
        'ViewChart', 'ViewBoth', 'ChartNeedsRows', 'ChartMetric', 'ChartOmittedRows', 'ChartOmittedSeries',
        'ChartLabel', 'ChartIncomplete', 'ChartGaps', 'LargePeriodHint', 'LargePeriodHintNoLimit',
        'SlowQueryHint', 'SlowQueryHintNoLimit', 'ErrorTooManyVisitsSuperUser', 'ErrorLongPeriodTooManyVisits',
        'ErrorLongPeriodTooManyVisitsSuperUser', 'ShowFromFirstCompleteDay', 'RawCoverageIntroOne',
        'RawCoverageIntroMany', 'RawCoverageThisPeriod', 'RawCoverageComparedPeriod', 'RawCoverageMissing',
        'RawCoverageNone', 'RawCoverageIncomplete', 'RawCoverageRange', 'RawCoverageBeforeData',
        'RawCoverageShowFrom', 'RawCoverageCutOne', 'RawCoverageCutMany', 'RawCoverageColumnMark',
        'RawCoverageReportNote', 'RawCoverageReportNoteAll', 'RawCoverageNoneNote', 'SmallerPeriodHint',
        'LoadLastDays', 'LoadLastDay', 'SmallerPeriodNone', 'RowMenu', 'RowActions', 'RowFilter',
        'RowBreakDown', 'RowShowVisits', 'VisitsLogDisabled', 'NoVisitsForRow', 'ExploreRow', 'ExploreRowHelp',
        'SmallerPeriodNoneSuperUser', 'NoFilterForRow', 'TryAgain', 'ArchiveSegments', 'ArchiveSegmentsWork',
        'ArchiveSegmentsNone', 'ArchiveSegmentsNotArchived', 'ArchiveSegmentsChosen', 'ShowInMenu', 'MenuNone',
        'ManageExplorations', 'ManageEmpty', 'ManageBy', 'OwnerDeleted', 'ManageChanged', 'ManageHistoryFrom',
        'ManageHistoryArchived', 'ManageHistoryBuildingFrom', 'ManageHistoryBuilding', 'ManageHistoryCap',
        'ManageHistoryLive', 'ManageHistoryOff', 'ManageSharedConfirm', 'SavedExplorations', 'NewExploration',
        'MyExplorations', 'SharedByOthers', 'SavedBy', 'SavedShared', 'SaveExploration', 'SavedName',
        'SavedDescription', 'SavedDescriptionHelp', 'SavedVisibility', 'VisibilityPrivate', 'VisibilityShared',
        'SaveChanges', 'SaveAsNew', 'SavedDeleteConfirm', 'DeleteAlsoRemoves', 'ArchivedOpenReport',
        'ArchivedChip', 'ArchivedResultNote', 'ArchivedResultShorter', 'ArchivedNoRowFilter',
        'ArchivedAddDailySum', 'ArchivedBackToSaved', 'ArchivedLeftOutMetric', 'ArchivedShowAndOpen',
        'ArchivedPlaceInMenu', 'ArchiveHistoryLost', 'SaveDailySumHint', 'SaveDailySumAdd', 'SavedNotYours',
        'SavedChanged', 'SavedShareNeedsWrite', 'RowCountOne', 'FeedbackYes', 'FeedbackNo', 'FeedbackThanks',
        'FeedbackThanksDown', 'FeedbackThanksDownLink', 'FeedbackQuestion_free_form_table', 'FeedbackQuestion_saved_report',
        'FeedbackQuestion_kpi_card', 'FeedbackQuestion_funnel', 'DonutRest', 'ChosenMetrics', 'RemoveMetric',
        'MetricLimitNote', 'SaveMoreOptions', 'Support', 'SupportTitle', 'PromoDismiss',
        'SavedExplorationEntity',
        'FunnelTypePageUrl', 'FunnelTypePageTitle', 'FunnelTypeEventCategory', 'FunnelTypeEventAction',
        'FunnelTypeEventName', 'FunnelTypeSiteSearch', 'FunnelTypeDownload', 'FunnelTypeOutlink',
        'FunnelTypeGoal', 'FunnelTypeAnyGoal', 'FunnelColumnStep', 'FunnelColumnCondition',
        'FunnelColumnShareOfStart', 'FunnelColumnShareOfPrevious', 'FunnelColumnDropoffs', 'Funnel',
        'FunnelSteps', 'FunnelStepType', 'FunnelChooseGoal', 'FunnelRemoveStep', 'FunnelAddStep',
        'FunnelMaxSteps', 'FunnelDropoffs', 'FunnelTotal', 'FunnelNoSteps', 'SavedFunnel', 'SaveAs',
        'SaveAsExploration', 'SaveAsKpiCard', 'KpiMetric', 'KpiCompare', 'KpiCompareAverage4',
        'KpiCompareWeekday', 'KpiComparePrevious', 'KpiCompareNone', 'KpiLine', 'KpiLineOff', 'KpiLine7',
        'KpiLine30', 'KpiChange', 'KpiChangePercent', 'KpiChangeAbsolute', 'SavedKpiCard', 'Compare',
        'ComparePeriodHow', 'ComparePeriodChange', 'CompareFull', 'SearchSegments', 'CompareLimit',
        'CompareColumns', 'CompareNoSegments', 'CompareNoSegmentsCreate', 'CompareChartHint',
        'ChartType', 'ChartTypeBars', 'ChartTypeTrend', 'ChartTypeDonut', 'DonutNeedsCount',
        'DonutNeedsSum', 'DonutNotWhileComparing', 'DonutNotFromArchive', 'TrendFirstRows', 'TrendMissingDays',
        'TrendMissingWeeks', 'TrendMissingMonths', 'TrendCutRows', 'TrendNoneDays', 'TrendNoneWeeks',
        'TrendNoneMonths', 'TrendNoneBars', 'CompareTrendHint', 'LoadingTrend', 'TrendHours', 'PremiumDismiss',
        'PremiumLabel', 'PremiumMore', 'PremiumTrial', 'PremiumTrialAdmin'
    ];
}
