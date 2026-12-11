<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\API\Request;
use Piwik\DataTable;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ReportVisibility;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * A saved exploration's archived result in the rows of the exploration page's own table (getExploration's shape), for
 * a period longer than the page explores. It reads Matomo's report of the exploration (getSavedReport), so the source,
 * the fallbacks and the notes are the report's own: first its first level as a plain call (its refusals keep their
 * class and HTTP code, its table says what answered), then every level flat. Each row becomes a combination again: one
 * label per dimension from the stored values, the segment of all its dimensions (Matomo's flat rows carry only the
 * first level's), no "Others" rows of a level the archive cut, sorted and cut as asked. A period the report answers
 * from the raw data is no archived result and is refused.
 */
class ArchivedResult
{
    /** the stored value of each level, as the archived report's rows and the exploration page's rows carry them */
    private const STORED = ['fwde_value', 'fwde_value2', 'fwde_value3'];

    /**
     * the most nested reads a flat read may make: Matomo's flattener asks the report for each row with a next level,
     * two API calls of some 20 to 30 ms each whose memory stays until the request ends (on a large website a
     * three-level exploration needs thousands of them and runs out of memory); 100 keeps the flat read within a few
     * seconds
     */
    public const MAX_NESTED_READS = 100;

    /** the bound in use (tests lower it) */
    public static int $maxNestedReads = self::MAX_NESTED_READS;

    public function __construct(private readonly DimensionCatalog $dimensions, private readonly MetricCatalog $metrics)
    {
    }

    /**
     * The report calls the flat read of a first level makes at most: one per row with a next level, and with three
     * levels one per row of each of those (at most the archive's rows per sub table, its "Others" row and the table
     * itself), since the second level's rows are unknown before reading them.
     */
    public static function nestedReads(DataTable $first, int $levels, int $rowsPerSubtable): int
    {
        if ($levels < 2) {
            return 0;
        }
        $withNext = 0;
        foreach ($first->getRows() as $row) {
            if ($row->getIdSubDataTable() !== null) {
                $withNext++;
            }
        }
        return $levels >= 3 ? $withNext * ($rowsPerSubtable + 2) : $withNext;
    }

    /**
     * @return array{source: string, rows: list<array<string, mixed>>, leftOut: list<string>, notes: list<array<string, mixed>>}
     * @throws ExplorationException 400 (ErrorArchivedResultLive, naming period) when the report answers the period from
     *                              the raw data; 400 (ErrorArchivedResultTooWide, naming idSaved) when its flat read
     *                              would need more nested reads than $maxNestedReads; the report's own refusals unchanged
     */
    public function read(int $idSite, string $period, string $date, int $idSaved, ExplorationDefinition $definition): array
    {
        $owner = ReportVisibility::currentContext()['owner'];
        $first = self::withOwnRequest(static fn () => API::getInstance()->getSavedReport($idSite, $period, $date, $idSaved, '', 0, $owner));
        if (!self::fromArchive($first)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultLive', ['period']);
        }
        /** @var DataTable $first */
        if (self::nestedReads($first, count($definition->dimensionIds), ArchiveSettings::fromConfig()->maxRowsSubtable) > self::$maxNestedReads) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultTooWide', ['idSaved']);
        }
        $leftOut = array_values(array_intersect($definition->metricIds, (array) ($first->getMetadata(SavedReportTable::LEFT_OUT) ?: [])));
        $answered = array_values(array_diff($definition->metricIds, $leftOut));
        // the report keeps the archive as the period's source now, so every level of the flat read follows it
        $flat = self::withOwnRequest(static fn () => Request::processRequest('FeinwerkDataExploration.getSavedReport', [
            'idSite' => $idSite, 'period' => $period, 'date' => $date, 'idSaved' => $idSaved, 'segment' => '', 'fwReportOwner' => $owner,
            'format' => 'original', 'format_metrics' => 0, 'flat' => 1, 'filter_limit' => -1,
        ], []));
        if (!self::fromArchive($flat)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultLive', ['period']);
        }
        $dimensions = [];
        foreach ($definition->dimensionIds as $id) {
            $dimensions[] = $this->dimensions->get($idSite, $id);
        }

        $rows = [];
        foreach ($flat->getRows() as $key => $row) {
            if ($key === DataTable::ID_SUMMARY_ROW || $row->getMetadata('is_summary')) {
                continue;
            }
            $rows[] = $this->row($row->getColumns(), $row->getMetadata(), $dimensions, $answered, $idSite);
        }

        return [
            'source' => 'archive',
            'rows' => array_slice(self::sorted($rows, $definition, $answered), 0, $definition->limit),
            'leftOut' => $leftOut,
            'notes' => ProcessedReportNotes::notesOf($idSite, $idSaved, $period, $date, $first)['notes'] ?? [],
        ];
    }

    /** a single table the archive answered (several periods, or a live answer, are none) */
    private static function fromArchive(mixed $table): bool
    {
        return $table instanceof DataTable && !empty($table->getMetadata(SavedReportTable::ARCHIVE_SOURCE));
    }

    /**
     * One combination: its labels, the segment of all its dimensions (none when one of them has none, as live), the
     * stored value of each dimension that filters by it (as getExploration's rows), the markers of a dimension without
     * a value, then the answered metrics.
     *
     * @param list<DimensionDefinition|null> $dimensions
     */
    private function row(array $columns, array $meta, array $dimensions, array $answered, int $idSite): array
    {
        $row = [];
        $segments = [];
        $stored = [];
        $empty = [];
        foreach ($dimensions as $i => $dimension) {
            $raw = $meta[self::STORED[$i]] ?? null;
            $raw = $raw === null ? null : (string) $raw;
            $row[ExplorationDefinition::LABEL_COLUMNS[$i]] = $dimension !== null ? $dimension->formatLabel($raw, $idSite) : (string) $raw;
            $segments[] = $dimension !== null ? $dimension->segmentFor($raw) : null;
            if ($raw !== null && $dimension !== null && !$dimension->filtersByLabel()) {
                $stored[self::STORED[$i]] = $raw;
            }
            if ($raw === null || $raw === '') {
                $empty[] = ExplorationDefinition::LABEL_COLUMNS[$i];
            }
        }
        if (!in_array(null, $segments, true)) {
            $row['segment'] = implode(';', $segments);
        }
        $row += $stored;
        if ($empty !== []) {
            $row['fwde_no_value'] = true;
            $row['fwde_empty_labels'] = $empty;
        }
        foreach ($answered as $metric) {
            $row[$metric] = $columns[$metric] ?? 0;
        }
        return $row;
    }

    /** sorted by the saved sort, or by the first answered metric when the archive left that one out */
    private static function sorted(array $rows, ExplorationDefinition $definition, array $answered): array
    {
        $column = in_array($definition->sortColumn, $answered, true) || in_array($definition->sortColumn, ExplorationDefinition::LABEL_COLUMNS, true)
            ? $definition->sortColumn : ($answered[0] ?? '');
        if ($column === '') {
            return $rows;
        }
        $direction = $definition->sortOrder === 'asc' ? 1 : -1;
        usort($rows, static function (array $a, array $b) use ($column, $direction): int {
            $x = $a[$column] ?? null;
            $y = $b[$column] ?? null;
            $order = is_numeric($x) && is_numeric($y) ? ((float) $x <=> (float) $y) : strcmp((string) $x, (string) $y);
            return $order * $direction;
        });
        return $rows;
    }

    /**
     * Runs a read of the report with nothing of the current request: Matomo's own requests take the segment from the
     * query string when they name none, and the page's segment there would count as a second segment on top of the
     * exploration's own one (then the report runs live and refuses long periods), its comparisons as comparisons.
     *
     * @template T
     * @param callable(): T $read
     * @return T
     */
    private static function withOwnRequest(callable $read)
    {
        $get = $_GET;
        $post = $_POST;
        $hasQuery = array_key_exists('QUERY_STRING', $_SERVER);
        $query = $_SERVER['QUERY_STRING'] ?? null;
        $_GET = [];
        $_POST = [];
        $_SERVER['QUERY_STRING'] = '';
        try {
            return $read();
        } finally {
            $_GET = $get;
            $_POST = $post;
            if ($hasQuery) {
                $_SERVER['QUERY_STRING'] = $query;
            } else {
                unset($_SERVER['QUERY_STRING']);
            }
        }
    }
}
