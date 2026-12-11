<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\Columns\Dimension;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\Piwik;
use Piwik\Plugin\Report;
use Piwik\Plugin\ViewDataTable;
use Piwik\Report\ReportWidgetFactory;
use Piwik\Widget\WidgetConfig;
use Piwik\Widget\WidgetContainerConfig;
use Piwik\Widget\WidgetsList;
use Piwik\Plugins\CoreVisualizations\Visualizations\HtmlTable;
use Piwik\Plugins\CoreVisualizations\Visualizations\JqplotGraph\Bar;
use Piwik\Plugins\CoreVisualizations\Visualizations\JqplotGraph\Pie;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Saved\KpiCardSettings;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationRules;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * One saved exploration as a Matomo report (saved reports), never auto-loaded (it lives outside Reports/).
 * The event Report.addReports adds one unconfigured instance, the lister: Matomo's report lists name the website only
 * to configureReportMetadata() (not in the request during a scheduler run or a direct API call), so the lister builds
 * the metadata of every saved exploration the request may see there; its widgets come from the request's website.
 * Matomo creates the class anew to show or format one report (ReportsProvider::factory): then it finds its
 * exploration by the request's idSaved and idSite.
 */
class SavedReport extends Report
{
    /** @var array{idsaved: int, state: array}|null */
    private ?array $saved = null;
    /** @var list<SavedReportDimension> the dimensions of the levels under the first (row dimensions, then the pivot) */
    private array $levels = [];
    /** @var array<string, string> metric id => name */
    private array $metricNames = [];
    /** @var array<string, string> metric id => description */
    private array $metricDocs = [];
    /** @var array<string, string> goal metric id => name (Email Reports Pro: Matomo's goal_<id>_* columns) */
    private array $goalMetrics = [];

    /** set while SavedReports builds instances itself: they must not configure themselves from the request */
    private static bool $building = false;

    /** @var array<int, true> the KPI cards configured in this request (their graphs follow the period, see graphsOnlyForDays()) */
    private static array $cards = [];

    /** An instance configured by SavedReports (or the lister), never from the request. */
    public static function unconfigured(): self
    {
        self::$building = true;
        try {
            return new self();
        } finally {
            self::$building = false;
        }
    }

    protected function init()
    {
        parent::init();
        $this->module = 'FeinwerkDataExploration';
        $this->action = 'getSavedReport';
        $this->categoryId = SavedExplorationRules::MENU_EXPLORATIONS;
        $this->name = Piwik::translate('FeinwerkDataExploration_Explorations');
        $this->order = 1000;

        $idSite = Common::getRequestVar('idSite', 0, 'int');
        $idSaved = Common::getRequestVar('idSaved', 0, 'int');
        if ($idSite > 0 && $idSaved > 0 && !self::$building) {
            try {
                (new SavedReports())->configure($this, $idSite, $idSaved);
            } catch (\Throwable $e) {
                // a report Matomo cannot configure stays the plain one; the API method answers the error
            }
        }
    }

    /**
     * Configures this instance for a saved exploration (SavedReports builds the values).
     *
     * @param array{idsaved: int, state: array} $saved
     * @param list<SavedReportDimension>|null $dimensions one per level: the row dimensions, then the pivot; null when the
     *                                               state no longer resolves (the API method says why)
     * @param array<string, array{name: string, unit: string, description: string, goal: bool}> $metrics
     */
    public function configureFor(array $saved, string $name, string $category, bool $placed, int $order, ?array $dimensions, array $metrics): void
    {
        $this->saved = $saved;
        if (KpiCardSettings::isCard($saved['state'] ?? [])) {
            self::$cards[(int) $saved['idsaved']] = true;
        }
        $this->name = $name;
        // the description is the report's help text (Matomo shows report documentation as HTML: escaped, its lines kept)
        $description = SavedExplorationRules::descriptionOf($saved['state'] ?? []);
        $this->documentation = $description === '' ? null : nl2br(htmlspecialchars($description, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
        $this->categoryId = $category;
        // only a placed exploration has its own menu entry; the others are widgets and e-mail reports only
        $this->subcategoryId = $placed ? 'fwdeSaved' . (int) $saved['idsaved'] : null;
        $this->order = $order;
        $this->parameters = ['idSaved' => (int) $saved['idsaved']];
        $this->dimension = $dimensions[0] ?? null;
        $this->levels = array_slice($dimensions ?? [], 1);
        $this->actionToLoadSubTables = $this->levels !== [] ? 'getSavedReport' : null;
        $this->metrics = array_keys($metrics);
        $this->processedMetrics = [];
        $types = ['count' => 'number', 'number' => 'number', 'money' => 'money', 'rate' => 'percent', 'seconds' => 'duration_s'];
        $this->metricSemanticTypes = [];
        $this->metricNames = [];
        $this->metricDocs = [];
        $this->goalMetrics = [];
        foreach ($metrics as $id => $metric) {
            $this->metricNames[$id] = $metric['name'];
            $this->metricDocs[$id] = $metric['description'];
            $this->metricSemanticTypes[$id] = $types[$metric['unit']] ?? 'number';
            if ($metric['goal']) {
                $this->goalMetrics[$id] = $metric['name'];
            }
        }
    }

    /**
     * No default sort: the table comes sorted as saved, and Matomo's generic filters would sort it by visits otherwise.
     * A widget asks for the saved sort itself (configureView()), a click on a column for another.
     */
    public function getDefaultSortColumn()
    {
        return '';
    }

    public function isSaved(): bool
    {
        return $this->saved !== null;
    }

    /**
     * The metrics that add up across rows (aggregation "sum"). Matomo's table relates each metric of getMetrics() to the
     * report's and the website's total (HtmlTable::setRowPercentagesRecursively): a rate or an average has no such
     * share, and the website's conversion_rate comes from Goals as a formatted string ("11.85%"), which made the table
     * fail next to revenue. The report metadata lists every metric in the saved order
     * (configureReportMetadata()), getAllMetrics() too.
     */
    public function getMetrics()
    {
        return array_filter(
            $this->metricNames,
            static fn (string $id): bool => (MetricCatalog::meta($id)['aggregation'] ?? '') === 'sum',
            ARRAY_FILTER_USE_KEY
        );
    }

    /** Every metric of the saved exploration, in its order (Matomo's charts check their columns against it). */
    public function getAllMetrics()
    {
        return array_keys($this->metricNames);
    }

    protected function getMetricsDocumentation()
    {
        return $this->metricDocs;
    }

    public function getSubtableDimension()
    {
        return $this->levels[0] ?? null;
    }

    /** Matomo 5 names the third level by this (its flattener and metadata stop there). */
    public function getThirdLeveltableDimension()
    {
        return $this->levels[1] ?? null;
    }

    /** Matomo 6 asks the sub table's report by its module and action, which knows no exploration: answered here. */
    public function getNthLevelTableDimension(int $level): ?Dimension
    {
        return $level >= 1 ? ($this->levels[$level - 1] ?? null) : null;
    }

    /** the archived exploration of this report for the request's website, null when it is not archived */
    private function archived(): ?ArchivedExploration
    {
        return $this->archivedFor(Common::getRequestVar('idSite', 0, 'int'));
    }

    /** the archived exploration of this report for a website, null when it is not archived */
    private function archivedFor(int $idSite): ?ArchivedExploration
    {
        if ($this->saved === null || $idSite <= 0) {
            return null;
        }
        try {
            return ArchivedExplorations::cachedFind($idSite, (int) $this->saved['idsaved'], ArchiveSettings::fromConfig());
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * The report's notes for the table it got: above the table what its figures lack, to read first; below it the
     * metrics an archived period leaves out (their columns go too, on every level) and how number conditions count. Built by SavedReportNotes, which
     * API.getProcessedReport also uses for e-mails and API clients.
     *
     * @param bool $withText false for a deeper level: its columns only, no notes
     * @return array{0: string, 1: string} header and footer note
     */
    private function notes(ViewDataTable $view, DataTable $table, ?ArchivedExploration $archived, bool $withText): array
    {
        $leftOut = $table->getMetadata('fwde_archived') ? $table->getMetadata(SavedReportTable::LEFT_OUT) : null;
        if (is_array($leftOut) && $leftOut !== []) {
            $shown = array_values(array_diff($view->config->columns_to_display, $leftOut));
            // a chart whose one metric is left out shows the exploration's other metrics (Matomo's chart would fall back
            // to visits, which the exploration may not even have)
            if ($shown === ['label']) {
                $shown = array_merge(['label'], array_values(array_diff(array_keys($this->metricNames), $leftOut)));
            }
            $view->config->columns_to_display = $shown;
        }
        if (!$withText) {
            return ['', ''];
        }
        $built = $this->notesFor(
            Common::getRequestVar('idSite', 0, 'int'),
            Common::getRequestVar('period', '', 'string'),
            Common::getRequestVar('date', '', 'string'),
            $table,
            $archived
        );
        // Matomo renders both messages as HTML: the texts go in escaped; what the figures lack (days, combinations, raw
        // data) is a warning in Matomo's yellow alert, that the history is being built an information in its info
        // alert (the plain header message is light grey, too faint to read)
        $header = [];
        $warnings = [];
        $footer = [];
        foreach ($built['notes'] as $note) {
            $text = htmlspecialchars(trim((string) $note['text']), ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8');
            if (in_array($note['type'], [SavedReportNotes::LEFT_OUT, SavedReportNotes::NUMBER_CONDITIONS], true)) {
                $footer[] = $text;
            } elseif (in_array($note['type'], SavedReportNotes::WARNINGS, true)) {
                $warnings[] = $text;
            } else {
                $header[] = $text;
            }
        }
        $header = implode(' ', array_filter($header));
        if ($header !== '') {
            $header = '<div class="alert alert-info">' . $header . '</div>';
        }
        if ($warnings !== []) {
            $header .= '<div class="alert alert-warning">' . implode(' ', $warnings) . '</div>';
        }
        return [$header, implode(' ', array_filter($footer))];
    }

    /**
     * The notes of this report for a first-level table it answered (SavedReportNotes::build), with its metric names.
     *
     * @param ArchivedExploration|null $archived the exploration's archive when known; looked up when not given
     * @return array{source: string, notes: list<array<string, mixed>>}
     */
    public function notesFor(int $idSite, string $period, string $date, DataTable $table, ?ArchivedExploration $archived = null): array
    {
        return (new SavedReportNotes())->build($idSite, $archived ?? $this->archivedFor($idSite), trim($period), trim($date), $table, $this->metricNames);
    }

    public function configureReportMetadata(&$availableReports, $infos)
    {
        if ($this->saved === null) {
            // the lister: every saved exploration the request may see on the named website
            $idSite = (int) ($infos['idSite'] ?? 0);
            if ($idSite > 0) {
                foreach ((new SavedReports())->reportsFor($idSite) as $report) {
                    $report->configureReportMetadata($availableReports, $infos);
                }
            }
            return;
        }
        $metadata = $this->buildReportMetadata();
        // every metric, also rates and averages, which getMetrics() leaves out for the table's shares
        $metadata['metrics'] = $this->metricNames;
        if ($this->goalMetrics !== []) {
            $metadata['metricsGoal'] = $this->goalMetrics;
        }
        $availableReports[] = $metadata;
    }

    public function configureWidgets(WidgetsList $widgetsList, ReportWidgetFactory $factory)
    {
        if ($this->saved !== null) {
            parent::configureWidgets($widgetsList, $factory);
            return;
        }
        // the lister: the widgets of the request's website (the dashboard and the menu pages name it)
        $idSite = SavedReports::requestedSite();
        if ($idSite < 1) {
            return;
        }
        foreach ((new SavedReports())->reportsFor($idSite) as $report) {
            $widgetsList->addWidgetConfig($report->isCard() ? $report->cardWidget() : $report->container());
        }
    }

    public function isCard(): bool
    {
        return $this->saved !== null && KpiCardSettings::isCard($this->saved['state']);
    }

    /** A KPI card's widget: the card with its footer, in the dashboard's widget list only. */
    public function cardWidget(): WidgetConfig
    {
        $idSaved = (int) $this->saved['idsaved'];
        $widget = new WidgetConfig();
        $widget->setModule('FeinwerkDataExploration');
        $widget->setAction('kpiCard');
        $widget->setParameters(['idSaved' => $idSaved]);
        $widget->setCategoryId($this->categoryId);
        $widget->setName($this->name);
        $widget->setOrder($this->order);
        $widget->setIsWidgetizable();
        return $widget;
    }

    /**
     * Matomo's e-mail draws a graph of a report without a dimension over runs of the e-mail's period; a card answers runs
     * of days only, so its graph goes for weeks, months and years (API.getReportMetadata.end, after
     * ImageGraph). A day or a range keeps its graph of days.
     */
    public static function graphsOnlyForDays(array &$reports, array $info): void
    {
        if (!in_array((string) ($info['period'] ?? 'day'), ['week', 'month', 'year'], true)) {
            return;
        }
        foreach ($reports as &$report) {
            if (($report['module'] ?? '') === 'FeinwerkDataExploration' && ($report['action'] ?? '') === 'getSavedReport'
                && isset(self::$cards[(int) ($report['parameters']['idSaved'] ?? 0)])) {
                unset($report['imageGraphUrl'], $report['imageGraphEvolutionUrl']);
            }
        }
    }

    /**
     * The exploration's widget: the report and under it the footer ("Open in exploration", the feedback line) in one
     * container, on its menu page and in the dashboard's widget list.
     */
    public function container(): WidgetContainerConfig
    {
        $idSaved = (int) $this->saved['idsaved'];
        $report = (new ReportWidgetFactory($this))->createWidget();
        $report->setIsNotWidgetizable();
        $footer = new WidgetConfig();
        $footer->setModule('FeinwerkDataExploration');
        $footer->setAction('reportFooter');
        $footer->setParameters(['idSaved' => $idSaved]);
        $footer->setName($this->name);
        $footer->setIsNotWidgetizable();

        $container = new WidgetContainerConfig();
        $container->setId('fwdeSavedContainer' . $idSaved);
        $container->setCategoryId($this->categoryId);
        $container->setSubcategoryId((string) $this->subcategoryId);
        $container->setName($this->name);
        $container->setOrder($this->order);
        $container->setParameters(['idSaved' => $idSaved]);
        $container->addWidgetConfig($report);
        $container->addWidgetConfig($footer);
        $container->setIsWidgetizable();
        return $container;
    }

    /** The saved view: a table, bars as a bar chart, the donut as a pie (trend and "both" open as a table). */
    public function getDefaultTypeViewDataTable()
    {
        $state = $this->saved['state'] ?? [];
        if (($state['fwdeView'] ?? '') === 'chart') {
            $chartType = $state['fwdeChartType'] ?? '';
            if ($chartType === 'donut') {
                return Pie::ID;
            }
            if ($chartType === '' || $chartType === 'bar') {
                return Bar::ID;
            }
        }
        return HtmlTable::ID;
    }

    public function configureView(ViewDataTable $view)
    {
        if ($this->saved === null) {
            return;
        }
        $idSaved = (int) $this->saved['idsaved'];
        $view->requestConfig->request_parameters_to_modify['idSaved'] = $idSaved;
        $view->requestConfig->request_parameters_to_modify['reportUniqueId'] = 'FeinwerkDataExploration_getSavedReport_idSaved--' . $idSaved;
        // row evolution asks several periods at once, which a saved report does not answer (archived or not);
        // the goals view would ask Matomo's goal archives, which an exploration has not
        $archived = $this->archived();
        // only the HTML table declares (and offers) row evolution; on a chart the property would be a dynamic one, which
        // PHP 8.2 reports as deprecated (Matomo 5.14.3 showed that warning for another plugin's saved report)
        if (property_exists($view->config, 'disable_row_evolution')) {
            $view->config->disable_row_evolution = true;
        }
        $view->config->show_goals = false;
        // the notes come with the data: whether the archive answered (also after a refused live run) and what it lacks
        $view->config->filters[] = function (DataTable\DataTableInterface $table) use ($view, $archived): void {
            // an expanded row is a table of its own in this report: the notes stand once, above the first level
            $first = !$table instanceof DataTable || (int) $table->getMetadata(SavedReportTable::LEVEL) <= 1;
            [$header, $footer] = $table instanceof DataTable ? $this->notes($view, $table, $archived, $first) : ['', ''];
            if ($header !== '') {
                $view->config->show_header_message = $header;
            }
            if ($footer !== '') {
                $view->config->show_footer_message = $footer;
            }
        };
        // a dashboard widget (widget=1) has a header with the name: no second title; the report's own menu page keeps
        // its title and Matomo's card, and so does Matomo 6's Widgetize embed of the container, whose child draws its
        // own header (own_report_header=1, the only place for the name there)
        if (Common::getRequestVar('widget', 0, 'int') === 1 && Common::getRequestVar('own_report_header', 0, 'int') !== 1) {
            $view->config->show_title = false;
        }
        $view->config->show_table_all_columns = false;
        if ($this->dimension !== null) {
            $view->config->addTranslation('label', $this->dimension->getName());
        }
        // an expanded row: Matomo loads its sub table from this same report and shows it as a table with a header of
        // its own, which named the first dimension on every level; the API's table says its level
        $view->config->filters[] = function (DataTable\DataTableInterface $table) use ($view): void {
            $level = $table instanceof DataTable ? (int) $table->getMetadata(SavedReportTable::LEVEL) : 0;
            $dimension = $level > 1 ? ($this->levels[$level - 2] ?? null) : null;
            if ($dimension !== null) {
                $view->config->addTranslation('label', $dimension->getName());
            }
        };
        // Matomo's flat view puts each level in a column named by its dimension (FeinwerkDataExploration_<id>) and titles
        // only Matomo's own registered dimensions; without these, the levels' titles stayed empty or alike
        foreach (array_filter(array_merge([$this->dimension], $this->levels)) as $dimension) {
            $view->config->addTranslation(str_replace('.', '_', $dimension->getId()), $dimension->getName());
        }
        foreach ($this->metricNames as $id => $name) {
            $view->config->addTranslation($id, $name);
        }
        $view->config->columns_to_display = array_merge(['label'], array_keys($this->metricNames));
        $state = $this->saved['state'];
        // bars and the donut show the metric chosen for the chart on the page, as the page's chart does (a metric the
        // exploration no longer has is ignored there too); the chart's own metric picker still changes it
        $chartMetric = (string) ($state['fwdeChart'] ?? '');
        if (($view instanceof Bar || $view instanceof Pie) && isset($this->metricNames[$chartMetric])) {
            $view->config->columns_to_display = ['label', $chartMetric];
        }
        $sort = (string) ($state['fwdeSort'] ?? '');
        if ($sort !== '') {
            $view->requestConfig->filter_sort_column = in_array($sort, ExplorationDefinition::LABEL_COLUMNS, true) ? 'label' : $sort;
            $view->requestConfig->filter_sort_order = ($state['fwdeOrder'] ?? '') === 'asc' ? 'asc' : 'desc';
        }
    }
}
