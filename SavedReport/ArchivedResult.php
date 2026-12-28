<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Plugins\FeinwerkDataExploration\API;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedTrend;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CombinationReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\KeptDays;
use Piwik\Plugins\FeinwerkDataExploration\Archive\KeptPeriod;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredMetrics;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredRow;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\VisitsLog;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ReportVisibility;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * A saved exploration's archived result in the rows of the exploration page's own table (getExploration's shape), for
 * a period the page does not calculate (longer than it explores, or stopped at its time limit or a busy server). It
 * reads Matomo's report of the exploration (getSavedReport) from the archive alone (SavedReportTable::archiveOnly: the
 * page's own live run must not run once more), so the notes are the report's own: its first level as a plain call (its
 * refusals keep their class and HTTP code, its table says what answered). The combinations then come from that archive's stored tables at once
 * (CombinationReader), as many as the page shows, in its sort: one label per dimension, the segment of all of them, no
 * "Others" rows of a level the archive cut. Its first rows over time come from the archives of the days, weeks or months
 * in the period (trend). A period of up to the days every website gets that the archive holds no day of is refused; a
 * longer one answers with no rows and the archive's notes.
 */
class ArchivedResult
{
    /** the stored value of each level, as the archived report's rows and the exploration page's rows carry them */
    private const STORED = ['fwde_value', 'fwde_value2', 'fwde_value3'];

    public function __construct(private readonly DimensionCatalog $dimensions)
    {
    }

    /** The saved exploration when Matomo archives it and the page can show its archived result: a table without a pivot. */
    public static function tableOf(int $idSite, int $idSaved): ?ArchivedExploration
    {
        $archived = ArchivedExplorations::cachedFind($idSite, $idSaved, ArchiveSettings::fromConfig());
        return $archived === null || !empty($archived->definition->pivot) ? null : $archived;
    }

    /**
     * @return array{source: string, rows: list<array<string, mixed>>, leftOut: list<string>, notes: list<array<string, mixed>>}
     * @throws ExplorationException 400 (ErrorArchivedResultLive, naming period) for a period the archive holds no day of
     *                              and its history will not reach; the report's own refusals unchanged
     */
    public function read(int $idSite, string $period, string $date, int $idSaved, ExplorationDefinition $definition): array
    {
        [$first, $archived, $leftOut, $answered, $kept] = self::answer($idSite, $period, $date, $idSaved, $definition);
        $dimensions = [];
        foreach ($definition->dimensionIds as $id) {
            $dimensions[] = $this->dimensions->get($idSite, $id);
        }

        // the archive that answered the report
        [$fromPeriod, $fromDate, $segment] = $first->getMetadata(SavedReportTable::ARCHIVE_SOURCE);
        $combinations = $kept !== null ? $kept->combinations($this->dimensions)->best($kept->exploration, $fromPeriod, $fromDate, $segment, $definition, $definition->limit)
            : (new CombinationReader($this->dimensions))->best($archived, $fromPeriod, $fromDate, $segment, $definition, $definition->limit);
        // the page shows the result with the exploration's own segment
        $needsBoth = $kept === null && VisitsLog::needsBoth($archived->segment, $idSite, $dimensions);

        return [
            'source' => 'archive',
            'rows' => array_map(fn (StoredRow $row): array => $this->row($row, $dimensions, $answered, $idSite, $fromPeriod === 'day', $needsBoth), $combinations),
            'leftOut' => $leftOut,
            'notes' => array_map(static function (array $note) use ($idSite): array {
                $links = SavedReportNotes::pageLinks($idSite, $note);
                $parts = SavedReportNotes::parts((string) $note['text'], array_column($links, 'days'));
                return $note + ($links === [] ? [] : ['links' => $links]) + (count($parts) < 2 ? [] : ['parts' => $parts]);
            }, ProcessedReportNotes::notesOf($idSite, $idSaved, $period, $date, $first)['notes'] ?? []),
        ];
    }

    /**
     * The table's first rows over time, from the archives of the period's days, weeks or months (ArchivedTrend).
     *
     * @param int $lines the number of rows
     * @return array{unit: string, points: int, missing: int, cut: int, changed: string|null, rows: list<array<string, int|float|string|bool|null>>}
     * @throws ExplorationException as read()
     */
    public function trend(int $idSite, string $period, string $date, int $idSaved, ExplorationDefinition $definition, int $lines): array
    {
        [$first, $archived, , $answered, $kept] = self::answer($idSite, $period, $date, $idSaved, $definition);
        $source = $first->getMetadata(SavedReportTable::ARCHIVE_SOURCE);
        // a point without an archive must not be judged by the request's segment, which is not the trend's
        return self::withOwnRequest(fn () => (new ArchivedTrend($this->dimensions))
            ->read($archived, $period, $date, $source, $definition, $answered, $lines, null, $kept));
    }

    /**
     * The report's first level when its archive answers the period, the archived exploration, the metrics the archive
     * leaves out and answers, and the period's days kept in the earlier way of counting when those answered.
     *
     * @return array{0: DataTable, 1: ArchivedExploration, 2: list<string>, 3: list<string>, 4: KeptPeriod|null}
     */
    private static function answer(int $idSite, string $period, string $date, int $idSaved, ExplorationDefinition $definition): array
    {
        $owner = ReportVisibility::currentContext()['owner'];
        // from the archive alone: the page asks after its own live run stopped, which must not run once more here
        $first = self::withOwnRequest(static fn () => SavedReportTable::archiveOnly(
            static fn () => API::getInstance()->getSavedReport($idSite, $period, $date, $idSaved, '', 0, $owner)
        ));
        if (!self::fromArchive($first)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorArchivedResultLive', ['period']);
        }
        $archived = ArchivedExplorations::cachedFind($idSite, $idSaved, ArchiveSettings::fromConfig());
        if ($archived === null) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorNoArchivedResult', ['idSaved']);
        }
        /** @var DataTable $first */
        $leftOut = array_values(array_intersect($definition->metricIds, (array) ($first->getMetadata(SavedReportTable::LEFT_OUT) ?: [])));
        $kept = null;
        if ($first->getMetadata(SavedReportTable::EARLIER_COUNTING)) {
            $kept = StaticContainer::get(KeptDays::class)->find($archived, ...$first->getMetadata(SavedReportTable::ARCHIVE_SOURCE));
        }
        return [$first, $archived, $leftOut, array_values(array_diff($definition->metricIds, $leftOut)), $kept];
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
    private function row(StoredRow $stored, array $dimensions, array $answered, int $idSite, bool $isDay, bool $needsBoth): array
    {
        $row = [];
        $segments = [];
        $values = [];
        $empty = [];
        $path = $stored->path();
        foreach ($dimensions as $i => $dimension) {
            $raw = $path[$i] ?? null;
            $row[ExplorationDefinition::LABEL_COLUMNS[$i]] = $dimension !== null ? $dimension->formatLabel($raw, $idSite) : (string) $raw;
            $segments[] = $dimension !== null ? $dimension->segmentFor($raw) : null;
            if ($raw !== null && $dimension !== null && !$dimension->filtersByLabel()) {
                $values[self::STORED[$i]] = $raw;
            }
            if ($raw === null || $raw === '') {
                $empty[] = ExplorationDefinition::LABEL_COLUMNS[$i];
            }
        }
        if (!in_array(null, $segments, true)) {
            $row['segment'] = implode(';', $segments);
            if ($needsBoth) {
                $row[VisitsLog::MARK] = true;
            }
        }
        $row += $values;
        if ($empty !== []) {
            $row['fwde_no_value'] = true;
            $row['fwde_empty_labels'] = $empty;
        }
        foreach ($answered as $metric) {
            $row[$metric] = StoredMetrics::value($metric, $stored->columns, $isDay) ?? 0;
        }
        return $row;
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
        // Matomo's UI flag stays: a refusal inside the read is the page's own, without an HTTP error status
        $keep = static fn (array $vars): array => array_intersect_key($vars, ['force_api_session' => true]);
        $_GET = $keep($get);
        $_POST = $keep($post);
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
