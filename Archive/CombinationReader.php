<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\DataTable\Row;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\FilterLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ConditionLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * The combinations of an archived exploration (one per path of its row dimensions) from one query of its stored tables,
 * for the readers that show them flat: the exploration page's archived result and flat reports. Asking the report for
 * each row's next level, as Matomo's flattener does, takes an API call per row.
 */
final class CombinationReader
{
    /** the most combinations a flat report holds (the first ones in its sort; the "Others" of cut levels come on top) */
    public const MAX_FLAT = 10000;

    private readonly ArchivedReportReader $reader;

    public function __construct(private readonly DimensionCatalog $catalog)
    {
        $this->reader = new ArchivedReportReader($catalog);
    }

    /**
     * The best combinations by the definition's sort (by its first metric that adds up when the archive leaves the sort
     * metric out), with the conditions applied to the period.
     *
     * @return list<StoredRow>
     */
    public function best(ArchivedExploration $exploration, string $period, string $date, string $segment, ExplorationDefinition $shown, int $keep): array
    {
        return $this->read($exploration, $period, $date, $segment, $shown, $keep, null)['rows'];
    }

    /**
     * The report's first level with every next level loaded, so Matomo's flattener asks for none: as the levels read
     * one by one, at most MAX_FLAT combinations.
     */
    public function tree(ArchivedExploration $exploration, string $period, string $date, string $segment): DataTable
    {
        $definition = $exploration->definition;
        $filters = $exploration->readFilters();
        $isDay = $period === 'day';
        $keep = $definition->pivot === null ? self::MAX_FLAT : max(1, intdiv(self::MAX_FLAT, (int) $definition->pivot['limit'] + 1));
        $sorted = $this->sortValue($exploration, $definition, $isDay);
        $descending = $definition->sortOrder !== 'asc';
        $cut = false;
        $first = function (array $rows) use ($definition, $filters, $sorted, $descending, &$cut): array {
            if ($filters !== null || $definition->limit <= 0 || count($rows) <= $definition->limit) {
                return $rows;
            }
            usort($rows, static fn (StoredRow $a, StoredRow $b): int => $descending
                ? StoredCombinations::compare($sorted($b), $sorted($a)) : StoredCombinations::compare($sorted($a), $sorted($b)));
            $cut = true;
            return array_slice($rows, 0, $definition->limit);
        };
        $found = $this->read($exploration, $period, $date, $segment, $definition, $keep, $first, true);

        $root = new DataTable();
        $built = [];
        $rowOf = function (StoredRow $stored) use (&$rowOf, &$built, $root, $exploration, $isDay): Row {
            $id = spl_object_id($stored);
            if (isset($built[$id])) {
                return $built[$id][1];
            }
            $table = $root;
            if ($stored->parent !== null) {
                $parent = $rowOf($stored->parent);
                $table = $parent->getSubtable();
                if (!$table instanceof DataTable) {
                    $table = new DataTable();
                    $parent->setSubtable($table);
                }
            }
            $row = $this->reportRow($stored, $exploration, $isDay);
            $table->addRow($row);
            $built[$id] = [$stored, $row];
            return $row;
        };
        $passes = $this->condition($exploration, $isDay);
        foreach ($found['rows'] as $stored) {
            $rowOf($stored);
        }
        if ($definition->pivot !== null) {
            $this->addPivots($exploration, $period, $date, $segment, $found['rows'], $built);
        }
        // each level's "Others" (the archive keeps a limited number of rows per level)
        foreach ($built as [$stored, $row]) {
            $table = $row->getSubtable();
            if ($stored->others !== null && $table instanceof DataTable && ($passes === null || $passes($stored->others))) {
                $table->addSummaryRow($this->reportRow($stored->others, $exploration, $isDay));
            }
        }
        if ($found['others'] !== null && ($passes === null || $passes($found['others']))) {
            $root->addSummaryRow($this->reportRow($found['others'], $exploration, $isDay));
        }
        $this->sortLevels($root, $this->reader->sortColumn($definition, $isDay), $descending, count($definition->dimensionIds));
        ArchivedReportReader::cut($root, $definition);
        if ($cut) {
            $root->setMetadata(SavedReportTable::ROWS_LEFT_OUT, true);
        }
        return $root;
    }

    /**
     * @param (callable(list<StoredRow>): list<StoredRow>)|null $first
     * @param bool $withShort rows whose next level the archive did not keep count too
     * @return array{rows: list<StoredRow>, others: StoredRow|null}
     */
    private function read(ArchivedExploration $exploration, string $period, string $date, string $segment, ExplorationDefinition $shown, int $keep, ?callable $first, bool $withShort = false): array
    {
        $isDay = $period === 'day';
        return StoredCombinations::best(
            self::storedTables($exploration->idSite, $period, $date, $segment, $exploration->recordName()),
            $exploration->recordName(),
            count($exploration->definition->dimensionIds),
            $this->sortValue($exploration, $shown, $isDay),
            $shown->sortOrder !== 'asc',
            $keep,
            $this->condition($exploration, $isDay),
            $this->bound($shown, $isDay),
            null,
            $first,
            $withShort
        );
    }

    /**
     * A record's stored tables of one period, a table before its sub tables, one at a time where Matomo can read them
     * so; else from the whole record.
     *
     * @return iterable<array{name: string, value: string}>
     */
    public static function storedTables(int $idSite, string $period, string $date, string $segment, string $name): iterable
    {
        $archive = Archive::build($idSite, $period, $date, $segment);
        if (method_exists($archive, 'querySingleBlob')) {
            yield from $archive->querySingleBlob($name);
            return;
        }
        $tables = $archive->getDataTableExpanded($name, null, null, false)->getSerialized();
        ksort($tables);
        foreach ($tables as $id => $value) {
            yield ['name' => $id === 0 ? $name : $name . '_' . $id, 'value' => $value];
        }
    }

    /** what a row is sorted by: a dimension's label (days, hours and weekdays by their value) or a metric of the period */
    private function sortValue(ArchivedExploration $exploration, ExplorationDefinition $shown, bool $isDay): callable
    {
        $level = array_search($shown->sortColumn, ExplorationDefinition::LABEL_COLUMNS, true);
        if ($level !== false) {
            return function (StoredRow $row) use ($exploration, $level): ?string {
                $path = $row->path();
                $at = min($level, count($path) - 1);
                $id = $exploration->definition->dimensionIds[$at] ?? '';
                $dimension = $this->reader->dimension($exploration, $at + 1);
                return in_array($id, ExplorationDefinition::TIME_DIMENSIONS, true) || $dimension === null
                    ? $path[$at] : $dimension->formatLabel($path[$at], $exploration->idSite);
            };
        }
        $metric = $this->reader->sortColumn($shown, $isDay);
        return static fn (StoredRow $row): int|float|null => StoredMetrics::value($metric, $row->columns, $isDay);
    }

    /** a count's combinations never hold more than the row above them: its value, for a descending sort by it */
    private function bound(ExplorationDefinition $shown, bool $isDay): ?callable
    {
        if ($shown->sortOrder === 'asc' || in_array($shown->sortColumn, ExplorationDefinition::LABEL_COLUMNS, true)) {
            return null;
        }
        $metric = $this->reader->sortColumn($shown, $isDay);
        if (StoredMetrics::isPair($metric) || (MetricCatalog::meta($metric)['unit'] ?? '') !== 'count') {
            return null;
        }
        return static fn (StoredRow $row): int|float => StoredMetrics::value($metric, $row->columns, $isDay) ?? PHP_INT_MAX;
    }

    /** the conditions that apply to the period, on a combination's labels and values; null without any */
    private function condition(ArchivedExploration $exploration, bool $isDay): ?callable
    {
        $filters = $exploration->readFilters();
        if ($filters === null) {
            return null;
        }
        // a code's label as the rows are labelled, for conditions stored as codes: once per read
        $codes = new CodeLabels(function (string $target, string $code) use ($exploration): string {
            $at = array_search($target, ExplorationDefinition::LABEL_COLUMNS, true);
            $dimension = $at !== false ? $this->reader->dimension($exploration, $at + 1) : null;
            return $dimension !== null ? $dimension->formatLabel($code, $exploration->idSite) : $code;
        });
        $holds = function (StoredRow $row) use ($filters, $exploration, $isDay, $codes): bool {
            $path = $row->path();
            $text = function (string $target) use ($path, $exploration): ?string {
                $at = array_search($target, ExplorationDefinition::LABEL_COLUMNS, true);
                $dimension = $at !== false && array_key_exists($at, $path) ? $this->reader->dimension($exploration, $at + 1) : null;
                if ($dimension === null || $path[$at] === null || $path[$at] === '') {
                    return null;
                }
                $label = $dimension->formatLabel($path[$at], $exploration->idSite);
                return $label === $dimension->formatLabel(null, $exploration->idSite) ? null : $label;
            };
            $value = static fn (string $metric): int|float|null => in_array($metric, $exploration->definition->metricIds, true)
                ? StoredMetrics::value($metric, $row->columns, $isDay) : null;
            return ReadFilter::keep($filters, $text, $value, $codes);
        };
        // text conditions are the words of the user who saved them, whoever looks at the result
        $language = ConditionLanguage::ofExploration($exploration);
        return static fn (StoredRow $row): bool => FilterLanguage::in($language, static fn (): bool => FilterLanguage::translating(
            static fn (): bool => $holds($row)
        ));
    }

    /** a stored row as the report's row of its level, with the segment of its whole path */
    private function reportRow(StoredRow $stored, ArchivedExploration $exploration, bool $isDay): Row
    {
        $row = new Row([
            Row::COLUMNS => ['label' => $stored->label, DayTree::LEVEL => $stored->level] + $stored->columns,
            Row::METADATA => $stored->raw !== null ? [DayTree::RAW => $stored->raw] : [],
        ]);
        $this->reader->prepare($row, $exploration, $isDay);
        $row->deleteMetadata(DayTree::LEVEL);
        $row->deleteMetadata('fwde_empty');
        if ($stored->level > 1 && $stored->label !== (string) DataTable::LABEL_SUMMARY_ROW) {
            $segments = [];
            foreach ($stored->path() as $at => $raw) {
                $dimension = $this->reader->dimension($exploration, $at + 1);
                $segments[] = $dimension !== null ? $dimension->segmentFor($raw) : null;
            }
            if (!in_array(null, $segments, true)) {
                $row->setMetadata('segment', implode(';', $segments));
            }
        }
        return $row;
    }

    /**
     * The pivot level under the combinations, read in a second pass for those only.
     *
     * @param list<StoredRow> $combinations
     * @param array<int, array{0: StoredRow, 1: Row}> $built
     */
    private function addPivots(ArchivedExploration $exploration, string $period, string $date, string $segment, array $combinations, array $built): void
    {
        $wanted = [];
        foreach ($combinations as $stored) {
            if ($stored->idSubtable > 0) {
                $wanted[$exploration->recordName() . '_' . $stored->idSubtable] = $built[spl_object_id($stored)][1];
            }
        }
        if ($wanted === []) {
            return;
        }
        foreach (self::storedTables($exploration->idSite, $period, $date, $segment, $exploration->recordName()) as $blob) {
            if (isset($wanted[$blob['name']])) {
                $cells = DataTable::fromSerializedArray($blob['value']);
                $wanted[$blob['name']]->setSubtable($this->reader->pivotLevel($cells, $exploration, $period, $date, $segment, $period === 'day'));
                Common::destroy($cells);
            }
        }
    }

    /** every level of the row dimensions in the report's sort; a pivot's values keep their order */
    private function sortLevels(DataTable $table, string $sort, bool $descending, int $levels): void
    {
        // this level only: Matomo's filter sorts every loaded sub table too, the pivot's values included
        $table->filter('Sort', [$sort, $descending ? 'desc' : 'asc', $sort === 'label', false]);
        if ($levels <= 1) {
            return;
        }
        foreach ($table->getRows() as $row) {
            $next = $row->getSubtable();
            if ($next instanceof DataTable) {
                $this->sortLevels($next, $sort, $descending, $levels - 1);
            }
        }
    }
}
