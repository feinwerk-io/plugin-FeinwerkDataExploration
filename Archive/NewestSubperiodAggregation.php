<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\ArchiveProcessor;
use Piwik\ArchiveProcessor\Parameters;
use Piwik\ArchiveProcessor\Record;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\DataTable\DataTableInterface;
use Piwik\DataTable\Manager;
use Piwik\DataTable\Row;
use Piwik\Date;
use Piwik\Period;

/**
 * Weeks, months, years and ranges add up the NEWEST archive of each sub-period (the workaround
 * for Matomo's shared archive, matomo#25501, open on Matomo 5 and 6).
 *
 * The history builds an exploration's days for this plugin only, after Matomo's full archives of those days, which hold
 * no record of a new exploration; Matomo's own aggregation for a full archive (the current week, month and year on every
 * core:archive run) reads the sub-periods through the archive it shares with every plugin, so it can miss the newer
 * plugin archives or add up an invalidated one. Here every record is read once through a fresh archive of the
 * sub-periods asked for this plugin: Matomo's Loader returns the newest of the full and this plugin's archive of each
 * sub-period, archives the ones that are missing and rebuilds invalidated ones, so a day whose visits were all deleted
 * adds nothing (a read without launching would add up its invalidated archive). Builds whose sub-periods are looked up
 * under this plugin's own done flag (browser-only segments) keep Matomo's aggregation, which reads this plugin's
 * archives there.
 *
 * In a period built for all plugins the sub-period that is still running is only read, never archived here: Matomo has
 * just prepared it for the same week, month or year. Once that archive is older than its time to live, asking for it
 * would build it again and delete the one the plugins that come later have already looked up, so today would be missing
 * in their reports.
 */
trait NewestSubperiodAggregation
{
    /** Whether the sub-periods are looked up under the all-plugins done flag, the case Matomo's shared archive gets wrong. */
    private function subperiodsShareTheAllPluginsArchive(Parameters $params): bool
    {
        $subPeriods = $params->getSubPeriods();
        $label = $subPeriods === [] ? 'day' : reset($subPeriods)->getLabel();
        $segment = $params->getSegment();
        return Rules::getDoneStringFlagFor($params->getIdSites(), $segment, $label, $this->getPluginName())
            === Rules::getDoneFlagArchiveContainsAllPlugins($segment);
    }

    /**
     * Adds up the records from an archive query of its own, stored like Matomo stores them (truncated
     * tables, sub tables, numeric sums). With a $budget the sum is checked after each stored table added, and a sum that
     * passes it throws ArchiveMemoryLimit before anything is stored: the records are written all together at the end.
     *
     * @param Record[] $records
     * @throws ArchiveMemoryLimit
     */
    private function aggregateNewestSubperiods(ArchiveProcessor $archiveProcessor, array $records, ?MemoryBudget $budget = null): void
    {
        $params = $archiveProcessor->getParams();
        $archives = self::subperiodArchives($params);
        $check = $budget === null ? null : $budget->checkSum(...);
        $blobs = [];
        $numerics = [];
        foreach ($records as $record) {
            $name = $record->getName();
            if ($record->getType() !== Record::TYPE_BLOB) {
                $numerics[$name] = 0;
                continue;
            }
            $ops = (array) ($record->getBlobColumnAggregationOps() ?? $this->columnAggregationOps ?? []);
            $latestUsedTableId = Manager::getInstance()->getMostRecentTableId();
            try {
                $table = method_exists(Archive::class, 'querySingleBlob')
                    ? self::sumStoredTables(self::storedTables($archives, $name), $name, $ops, $check)
                    : $this->sumSubperiodBySubperiod($params, $name, $ops, $check);
                $blobs[$name] = $table->getSerialized(
                    $record->getMaxRowsInTable() ?? $this->maxRowsInTable,
                    $record->getMaxRowsInSubtable() ?? $this->maxRowsInSubtable,
                    $record->getColumnToSortByBeforeTruncation() ?? $this->columnToSortByBeforeTruncation
                );
                Common::destroy($table);
            } finally {
                Manager::getInstance()->deleteAll($latestUsedTableId);
            }
        }
        if ($numerics !== []) {
            $latestUsedTableId = Manager::getInstance()->getMostRecentTableId();
            foreach ($archives as $archive) {
                self::addSubperiodNumerics($numerics, $archive->getDataTableFromNumeric(array_keys($numerics)));
            }
            Manager::getInstance()->deleteAll($latestUsedTableId);
        }
        foreach ($blobs as $name => $serialized) {
            $archiveProcessor->insertBlobRecord($name, $serialized);
        }
        foreach ($numerics as $name => $value) {
            $archiveProcessor->insertNumericRecord($name, $value == (int) $value ? (int) $value : $value);
        }
    }

    /**
     * The finished sub-periods in one archive, which also builds what is missing or invalidated, then those that are
     * still running (or lie ahead) in another. That one only reads while the period is built for all plugins; a date
     * range opened in the browser is built for this plugin alone, and nothing has prepared today for it.
     *
     * @param Period[]|null $periods some of the sub-periods, all without it
     * @return Archive[]
     */
    private static function subperiodArchives(Parameters $params, ?array $periods = null): array
    {
        $today = Date::factoryInTimezone('today', $params->getSite()->getTimezone())->toString();
        $finished = [];
        $running = [];
        foreach ($periods ?? $params->getSubPeriods() as $period) {
            if ($period->getDateEnd()->toString() >= $today) {
                $running[] = $period;
            } else {
                $finished[] = $period;
            }
        }
        $archives = [];
        if ($finished !== []) {
            $archives[] = Archive::factory($params->getSegment(), $finished, $params->getIdSites());
        }
        if ($running !== []) {
            /** @var Archive $archive */
            $archive = Archive::factory($params->getSegment(), $running, $params->getIdSites());
            if (Rules::shouldProcessReportsAllPlugins($params->getIdSites(), $params->getSegment(), $params->getPeriod()->getLabel())) {
                $archive->forceFetchingWithoutLaunchingArchiving();
            }
            $archives[] = $archive;
        }
        return $archives;
    }

    /**
     * @param Archive[] $archives
     * @return iterable<array{idsite: int|string, name: string, date1: string, date2: string, value: string}>
     */
    private static function storedTables(array $archives, string $name): iterable
    {
        foreach ($archives as $archive) {
            foreach ($archive->querySingleBlob($name) as $blob) {
                yield $blob;
            }
        }
    }

    /**
     * The sum of the stored tables of a record, read one at a time as Matomo's own aggregation reads them: each
     * sub-period's tables together, a table before its sub tables (Matomo numbers sub tables depth first). Of the
     * record's tables only the sum and the one being added are kept (besides the database's result and the current
     * chunk of stored sub tables, as in Matomo's own aggregation): loading every sub-period's whole record at once
     * needed gigabytes for a wide exploration on a large website.
     *
     * @param iterable<array{idsite: int|string, name: string, date1: string, date2: string, value: string}> $blobs
     * @param (callable(): void)|null $check called after each table added (throws when the sum grows too large)
     */
    private static function sumStoredTables(iterable $blobs, string $name, array $ops, ?callable $check = null): DataTable
    {
        $sum = new DataTable();
        $sum->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        // the row of the sum each stored sub table adds into, per website and sub-period (each archive numbers its own);
        // a sub-period's tables come together, so only those of the current start day are kept
        $parents = [];
        $start = null;
        $prefix = $name . '_';
        foreach ($blobs as $blob) {
            if ($blob['date1'] !== $start) {
                $parents = [];
                $start = $blob['date1'];
            }
            $key = $blob['idsite'] . '|' . $blob['date1'] . ',' . $blob['date2'];
            $into = $sum;
            if ($blob['name'] !== $name) {
                $id = substr((string) $blob['name'], strlen($prefix));
                $parent = str_starts_with((string) $blob['name'], $prefix) && ctype_digit($id) ? ($parents[$key][(int) $id] ?? null) : null;
                if (!$parent instanceof Row) {
                    // a sub table whose row was not stored (cut off before) adds nothing, as in Matomo's aggregation
                    continue;
                }
                $into = $parent->getSubtable();
                if (!$into instanceof DataTable) {
                    $into = new DataTable();
                    $parent->setSubtable($into);
                }
                $into->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
            }
            $stored = DataTable::fromSerializedArray($blob['value']);
            $into->addDataTable($stored);
            foreach ($stored->getRows() as $row) {
                $idSubtable = (int) $row->getIdSubDataTable();
                if ($idSubtable !== 0) {
                    $added = $into->getRowFromLabel($row->getColumn('label'));
                    if ($added instanceof Row) {
                        $parents[$key][abs($idSubtable)] = $added;
                    }
                }
            }
            Common::destroy($stored);
            if ($check !== null) {
                $check();
            }
        }
        return $sum;
    }

    /**
     * Where Matomo cannot read a record table by table: one sub-period's whole record at a time, each through its own
     * archive.
     *
     * @param (callable(): void)|null $check called after each sub-period added
     */
    private function sumSubperiodBySubperiod(Parameters $params, string $name, array $ops, ?callable $check = null): DataTable
    {
        $sum = new DataTable();
        $sum->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        foreach ($params->getSubPeriods() as $period) {
            foreach (self::subperiodArchives($params, [$period]) as $archive) {
                $loaded = $archive->getDataTableExpanded($name, null, null, false);
                $this->addSubperiodTables($sum, $loaded, $ops);
                self::destroyTables($loaded);
            }
            if ($check !== null) {
                $check();
            }
        }
        return $sum;
    }

    private static function destroyTables(DataTableInterface $tables): void
    {
        if ($tables instanceof DataTable\Map) {
            foreach ($tables->getDataTables() as $child) {
                self::destroyTables($child);
            }
        } elseif ($tables instanceof DataTable) {
            Common::destroy($tables);
        }
    }

    /** Adds a table, or every table of a (nested) map of sites and sub-periods, to the sum. */
    private function addSubperiodTables(DataTable $sum, DataTableInterface $tables, array $ops): void
    {
        if ($tables instanceof DataTable\Map) {
            foreach ($tables->getDataTables() as $child) {
                $this->addSubperiodTables($sum, $child, $ops);
            }
        } elseif ($tables instanceof DataTable) {
            self::setSubperiodAggregationOps($tables, $ops);
            $sum->addDataTable($tables);
        }
    }

    /** @param array<string, int|float> $sums */
    private static function addSubperiodNumerics(array &$sums, DataTableInterface $tables): void
    {
        if ($tables instanceof DataTable\Map) {
            foreach ($tables->getDataTables() as $child) {
                self::addSubperiodNumerics($sums, $child);
            }
            return;
        }
        if (!$tables instanceof DataTable) {
            return;
        }
        foreach ($tables->getRows() as $row) {
            foreach ($row->getColumns() as $name => $value) {
                if (isset($sums[$name]) && is_numeric($value)) {
                    $sums[$name] += (float) $value;
                }
            }
        }
    }

    /** Sub tables are added up with the operations stored on the incoming table (see Row::sumSubtable). */
    private static function setSubperiodAggregationOps(DataTable $table, array $ops): void
    {
        $table->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        foreach ($table->getRows() as $row) {
            $subtable = $row->getSubtable();
            if ($subtable instanceof DataTable) {
                self::setSubperiodAggregationOps($subtable, $ops);
            }
        }
    }
}
