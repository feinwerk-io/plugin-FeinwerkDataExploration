<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\ArchiveProcessor;
use Piwik\ArchiveProcessor\Record;
use Piwik\ArchiveProcessor\RecordBuilder;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Db;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Explorer;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ConditionLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;
use Piwik\SettingsServer;
use Psr\Log\LoggerInterface;

/**
 * One saved exploration's record per website and day: the day's rows with a sub table per level
 * (Archive/DayTree.php) and a numeric marker (1) that the day is archived; Matomo adds up weeks, months, years and
 * ranges with the stored columns' operations (Archive/StoredMetrics.php). A day never throws: a failing or refused day
 * is logged, gets no marker and goes on the retry list, and the website's other records are still written. A longer
 * period refused for memory stores only that it was refused; other errors while adding one up are Matomo's, as in its
 * own aggregation.
 */
final class ExplorationRecordBuilder extends RecordBuilder
{
    use NewestSubperiodAggregation;

    private const PLUGIN = 'FeinwerkDataExploration';

    public function __construct(private readonly ArchivedExploration $exploration, private readonly ArchiveSettings $settings)
    {
        $ops = StoredMetrics::aggregationOps($exploration->definition->metricIds);
        $sums = array_keys(array_filter($ops, static fn (string $op): bool => $op === 'sum'));
        parent::__construct($exploration->maxRows($settings), $settings->maxRowsSubtable, $sums[0] ?? null, $ops + [DayTree::LEVEL => 'max']);
    }

    /**
     * Its website's archives only; for a segment only where ArchiveSettings::archivesSegment() says the archive holds
     * it (the exploration is archived for segments, and Matomo pre-processes this one: they multiply the work on every run). Never for any
     * other segment someone views (a report of any plugin): that would build every exploration for it in the request.
     */
    public function isEnabled(ArchiveProcessor $archiveProcessor): bool
    {
        $params = $archiveProcessor->getParams();
        if (!$this->settings->reports || (int) $params->getSite()->getId() !== $this->exploration->idSite) {
            return false;
        }
        return $this->settings->archivesSegment($this->exploration->idSite, $params->getSegment(), $this->exploration->archiveSegments);
    }

    /**
     * Weeks, months, years and ranges. A report-specific invalidation (the history queue) names the exploration's table
     * record; its marker and pivot totals belong to it, so they are added up too. Where the sub-periods are Matomo's
     * full archives, every record adds up the newest archive of each sub-period (NewestSubperiodAggregation): the
     * history's days are newer archives of this plugin only.
     */
    public function buildForNonDayPeriod(ArchiveProcessor $archiveProcessor): void
    {
        $params = $archiveProcessor->getParams();
        $requested = $params->getArchiveOnlyReportAsArray();
        $records = $this->getRecordMetadata($archiveProcessor);
        $own = array_map(static fn (Record $record): string => $record->getName(), $records);
        if ($requested !== [] && array_intersect($requested, $own) === []) {
            // another record was asked for: Matomo builds none of these
            parent::buildForNonDayPeriod($archiveProcessor);
            return;
        }
        if ($this->subperiodsShareTheAllPluginsArchive($params)) {
            if ($this->isEnabled($archiveProcessor)) {
                $this->aggregateWithinMemory($archiveProcessor, $records);
            }
            return;
        }
        if ($requested === []) {
            parent::buildForNonDayPeriod($archiveProcessor);
            return;
        }
        $before = $params->getArchiveOnlyReport();
        $params->setArchiveOnlyReport(array_values(array_unique(array_merge($requested, $own))));
        try {
            parent::buildForNonDayPeriod($archiveProcessor);
        } finally {
            $params->setArchiveOnlyReport($before);
        }
    }

    /**
     * Adds up the period within what PHP's memory_limit leaves (MemoryBudget::forPeriod; nothing is checked without a
     * limit). A period too large for it stores only memoryRefusedName() (1), never a table or marker: running out of
     * memory would end the period's archive for every plugin, on every run, while a refusal leaves the period's other
     * records, and the report says why. A date range without an earlier sum stores its other records empty: Matomo builds
     * it for the page that shows it, and would add it up again on every view for each record it does not find, until it is
     * refused once more. An earlier sum of the range goes on answering beside the refusal (another request may have had
     * more memory left). RangeRenewal has it tried again once PHP may use more memory or more of its days are archived.
     * Matomo's own aggregation (this plugin's archives alone) has no such check.
     *
     * @param Record[] $records
     */
    private function aggregateWithinMemory(ArchiveProcessor $archiveProcessor, array $records): void
    {
        try {
            $this->aggregateNewestSubperiods($archiveProcessor, $records, MemoryBudget::forPeriod(StaticContainer::get(PhpMemory::class)));
        } catch (ArchiveMemoryLimit $e) {
            $period = $archiveProcessor->getParams()->getPeriod();
            StaticContainer::get(LoggerInterface::class)->warning('Feinwerk Data Exploration: saved exploration {id} not added up for the {period} {range}: {message}', [
                'id' => $this->exploration->idSaved, 'period' => $period->getLabel(), 'range' => $period->getRangeString(), 'message' => $e->getMessage(),
            ]);
            $exploration = $this->explorationFor($archiveProcessor);
            $refused = $exploration->memoryRefusedName();
            $archiveProcessor->insertNumericRecord($refused, 1);
            if ($period->getLabel() !== 'range') {
                return;
            }
            $renewal = new RangeRenewal();
            $segment = $archiveProcessor->getParams()->getSegment();
            $renewal->noteRefusal($exploration, $period, $segment);
            if ($renewal->hasSum($exploration, $period, $segment)) {
                return;
            }
            foreach ($records as $record) {
                if ($record->getType() === Record::TYPE_BLOB) {
                    $archiveProcessor->insertBlobRecord($record->getName(), (new DataTable())->getSerialized());
                } elseif ($record->getName() !== $refused) {
                    $archiveProcessor->insertNumericRecord($record->getName(), 0);
                }
            }
        }
    }

    /** the exploration with its records' names for the segment being archived */
    private function explorationFor(ArchiveProcessor $archiveProcessor): ArchivedExploration
    {
        return $this->exploration->under((string) $archiveProcessor->getParams()->getSegment()->getString());
    }

    public function getRecordMetadata(ArchiveProcessor $archiveProcessor): array
    {
        $exploration = $this->explorationFor($archiveProcessor);
        return array_merge([
            Record::make(Record::TYPE_BLOB, $exploration->recordName())
                ->setMaxRowsInTable($exploration->maxRows($this->settings))
                ->setMaxRowsInSubtable($this->settings->maxRowsSubtable)
                ->setColumnToSortByBeforeTruncation($this->columnToSortByBeforeTruncation)
                ->setBlobColumnAggregationOps($this->columnAggregationOps),
            Record::make(Record::TYPE_NUMERIC, $exploration->markerName()),
            Record::make(Record::TYPE_NUMERIC, $exploration->incompleteRawName()),
            Record::make(Record::TYPE_NUMERIC, $exploration->memoryRefusedName()),
        ], $exploration->definition->pivot === null ? [] : [
            Record::make(Record::TYPE_BLOB, $exploration->pivotTotalsName())
                ->setMaxRowsInTable($this->settings->maxRowsSubtable)
                ->setColumnToSortByBeforeTruncation($this->columnToSortByBeforeTruncation)
                ->setBlobColumnAggregationOps($this->columnAggregationOps),
        ]);
    }

    protected function aggregate(ArchiveProcessor $archiveProcessor): array
    {
        $params = $archiveProcessor->getParams();
        $day = $params->getPeriod()->getDateStart()->toString();
        $exploration = $this->explorationFor($archiveProcessor);
        $archive = RetryList::archive($exploration->recordName(), (string) $params->getSegment()->getString());
        try {
            $segment = SavedReportTable::segment($exploration->segment, (string) $params->getSegment()->getString());
            $limits = (new LimitsProvider())->get();
            $browser = !SettingsServer::isArchivePhpTriggered();
            // a viewer's request (not the command line) that has archived explorations long enough leaves the others
            // for later: today is built again at its next expiry; a past day only where core:archive runs regularly and builds
            // it from the retry list (the hourly task asks for it again), else nothing would; never the exploration
            // the request reads
            if ($browser && !Common::isPhpCliMode() && BrowserBudget::spent($limits->timeoutSeconds)
                && !BrowserBudget::isReading($exploration->idSaved)) {
                $past = $day < HistoryQueue::websiteToday($exploration->idSite);
                if (!$past || CoreArchiving::isRegular()) {
                    if ($past) {
                        (new RetryList())->leave($exploration->idSaved, $day, $archive);
                    }
                    return [];
                }
            }
            $run = $browser ? ArchiveRun::forBrowser($limits) : ArchiveRun::forCli($this->settings, $limits);
            [$definition] = FilterSplit::split($exploration->definition->withoutPivot(), FilterSplit::isMetricTarget(...));
            $catalog = new DimensionCatalog();
            $explorer = new Explorer($catalog, new MetricCatalog(), $run->limits);
            $count = count($definition->dimensionIds);
            // a pivot: every value under each row as the last level, and the totals per value
            $pivot = $exploration->definition->pivot !== null ? $catalog->get($exploration->idSite, (string) $exploration->definition->pivot['dimension']) : null;
            $columns = [];
            foreach ($definition->metricIds as $metricId) {
                $columns = array_merge($columns, StoredMetrics::columns($metricId));
            }
            // memory (patch 6.3.1 / 5.7.1): a row limit per query that fits the budget, checked before each query; a day
            // that does not fit is refused (ArchiveMemoryLimit), never left to end the whole day's archive
            $budget = MemoryBudget::forDay($this->settings);
            $values = count($columns) + 5;
            $run = $run->withMaxCombinations($budget->requireRows($count + ($pivot !== null ? 2 : 0), $values));
            [$levels, $totals] = $run->inLanguage(ConditionLanguage::ofExploration($exploration), static function () use ($explorer, $exploration, $day, $definition, $segment, $run, $count, $pivot, $budget, $values): array {
                // the row levels in the exploration's own scope (as the live rows), the pivot level in the pivot's
                $levels = [];
                for ($level = 1; $level <= $count; $level++) {
                    $budget->check($run->maxCombinations, $values);
                    $levels[] = $explorer->archiveDay($exploration->idSite, $day, $definition, $segment, $run, $level === $count ? 0 : $level);
                }
                if ($pivot !== null) {
                    $budget->check($run->maxCombinations, $values);
                    $levels[] = $explorer->archiveDay($exploration->idSite, $day, $definition, $segment, $run, 0, $pivot);
                }
                $totals = [];
                if ($pivot !== null) {
                    $budget->check($run->maxCombinations, $values);
                    $totals = $explorer->archiveDay($exploration->idSite, $day, $definition, $segment, $run, 0, $pivot, true);
                }
                return [$levels, $totals];
            });
            $budget->checkBuild(array_sum(array_map('count', $levels)) + count($totals), $values, DayTree::mostSpelledRows($levels, $run->maxCombinations));
            $records = [
                $exploration->recordName() => DayTree::build($levels, $columns, $run->maxCombinations),
                $exploration->markerName() => 1,
            ];
            $rawData = self::rawDataMark($archiveProcessor);
            if ($rawData > 0) {
                $records[$exploration->incompleteRawName()] = $rawData;
            }
            if ($pivot !== null) {
                $key = 'fwde_k' . ($count + 1);
                $records[$exploration->pivotTotalsName()] = DayTree::build([array_map(
                    static fn (array $row): array => ['fwde_k1' => $row[$key] ?? null] + $row,
                    $totals
                )], $columns, $run->maxCombinations);
            }
            self::withRetries(static fn (RetryList $retries) => $retries->done($exploration->idSaved, $day, $archive));
            return $records;
        } catch (\Throwable $e) {
            StaticContainer::get(LoggerInterface::class)->warning('Feinwerk Data Exploration: saved exploration {id} not archived for {day}: {message}', [
                'id' => $exploration->idSaved, 'day' => $day, 'message' => $e->getMessage(),
            ]);
            self::withRetries(static fn (RetryList $retries) => $retries->add($exploration->idSaved, $day, $archive));
            return [];
        }
    }

    /** the retry list is a help: when it fails, the day's records and the website's other explorations must go on */
    private static function withRetries(callable $change): void
    {
        try {
            $change(new RetryList());
        } catch (\Throwable $ignored) {
            // a day already built is tried again, or a failed one is not
        }
    }

    /**
     * Whether the day was built from incomplete raw data, so the exploration's figures of the day are too low (raw
     * data deleted, or never there, while Matomo kept its reports of the day): 0 no, 1 the website's raw data starts
     * inside the day with fewer visits than Matomo counted, 2 the day has no raw data although Matomo counted visits
     * (a website that imports its data, whose days Matomo archives without raw visits).
     *
     * Only an archive of this plugin alone (the history, a rebuild of its reports) knows Matomo's earlier count: there
     * the visits come from Matomo's existing archive of the day, while an archive of all plugins counts them from the
     * same raw data. Days after the start of the raw data are not marked, as the live check does not see them: Matomo's
     * count of an older day can use other day bounds (the website's timezone changed since), so a difference there says
     * nothing about missing raw data. Segment archives are not checked (their count is the segment's). Two index reads
     * per day and exploration (the day's visits, cached per process, and the website's first visit), on the connection
     * the explorations read; a failed read marks nothing and never stops the day's archive.
     */
    private static function rawDataMark(ArchiveProcessor $archiveProcessor): int
    {
        try {
            $params = $archiveProcessor->getParams();
            $segment = $params->getSegment();
            if (!$segment->isEmpty() || $params->getRequestedPlugin() !== self::PLUGIN) {
                return 0;
            }
            $idSite = (int) $params->getSite()->getId();
            // an archive of all plugins (a browser's archive of the day) counts the same raw data itself
            if (Rules::getDoneStringFlagFor([$idSite], $segment, 'day', self::PLUGIN) === Rules::getDoneFlagArchiveContainsAllPlugins($segment)) {
                return 0;
            }
            $counted = (int) round((float) $archiveProcessor->getNumberOfVisits());
            if ($counted <= 0) {
                return 0;
            }
            $from = $params->getDateTimeStart()->getDatetime();
            $to = $params->getDateTimeEnd()->getDatetime();
            $db = (new LimitsProvider())->get()->useReader ? Db::getReader() : Db::get();
            $cache = Cache::getTransientCache();
            $key = 'fwde_raw_day_visits_' . $idSite . '_' . md5($from . '|' . $to);
            $raw = $cache->fetch($key);
            if (!is_int($raw)) {
                // Matomo's own bounds of the day's visits (LogAggregator): both ends included
                $raw = (int) $db->fetchOne(
                    'SELECT COUNT(*) FROM ' . Common::prefixTable('log_visit') . ' WHERE idsite = ? AND visit_last_action_time >= ? AND visit_last_action_time <= ?',
                    [$idSite, $from, $to]
                );
                $cache->save($key, $raw);
            }
            if ($raw >= $counted) {
                return 0;
            }
            $first = $db->fetchOne('SELECT MIN(visit_last_action_time) FROM ' . Common::prefixTable('log_visit') . ' WHERE idsite = ?', [$idSite]);
            if ($first !== null && $first !== false && (string) $first <= $from) {
                // the raw data starts before the day: not a day its deletion reached
                return 0;
            }
            return $raw === 0 ? 2 : 1;
        } catch (\Throwable $e) {
            return 0;
        }
    }
}
