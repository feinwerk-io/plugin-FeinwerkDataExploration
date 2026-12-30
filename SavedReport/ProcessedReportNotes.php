<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\DataTable;
use Piwik\Piwik;

/**
 * The notes of a saved report in API.getProcessedReport, which Matomo's e-mail plugins and API clients read: the
 * report's `metadata` gets `fwdeSource` ("archive", "live" or "fast", then with `fwdeAsOf`) and `fwdeNotes` (SavedReportNotes) for the first-level
 * table of a single period (also with flat=1). An e-mail run asks the same report for several periods in one request,
 * so the notes belong to one call: each call opens a frame, the report's first-level answer fills it, and the call's
 * end takes it out again. Opened rows (idSubtable) and several periods get no notes.
 */
final class ProcessedReportNotes
{
    /** @var list<array{idSite: int, idSaved: int, period: string, date: string, metadata: array}|null> innermost last */
    private static array $frames = [];

    /** API.API.getProcessedReport: a call starts */
    public static function start(): void
    {
        self::$frames[] = null;
    }

    /**
     * API.FeinwerkDataExploration.getSavedReport.end: the answer of the running call, when it is its first level
     *
     * @param mixed $returnedValue
     * @param array $info Matomo's end hook info, with the method's `parameters`
     */
    public static function answered($returnedValue, array $info): void
    {
        $parameters = (array) ($info['parameters'] ?? []);
        if (self::$frames === [] || !$returnedValue instanceof DataTable || (int) ($parameters['idSubtable'] ?? 0) > 0) {
            return;
        }
        self::$frames[count(self::$frames) - 1] = [
            'idSite' => (int) ($parameters['idSite'] ?? 0),
            'idSaved' => (int) ($parameters['idSaved'] ?? 0),
            'period' => trim((string) ($parameters['period'] ?? '')),
            'date' => trim((string) ($parameters['date'] ?? '')),
            // only what the notes read, not the rows
            'metadata' => $returnedValue->getAllTableMetadata(),
        ];
    }

    /**
     * The notes of a saved report's answer for one period: what answered (source) and what its figures lack, from the
     * metadata of its first level (getSavedReport's table).
     *
     * @return array{source: string, notes: list<array<string, mixed>>, asOf?: string}|null null when they cannot be built (the report
     *     goes out without notes rather than not at all)
     */
    public static function notesOf(int $idSite, int $idSaved, string $period, string $date, DataTable $table): ?array
    {
        try {
            $report = SavedReport::unconfigured();
            (new SavedReports())->configure($report, $idSite, $idSaved);
            return $report->notesFor($idSite, $period, $date, $table);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * API.API.getProcessedReport.end: the call's notes into its report metadata
     *
     * @param mixed $returnedValue the processed report
     * @param array $info Matomo's end hook info
     */
    public static function end(&$returnedValue, array $info): void
    {
        $frame = array_pop(self::$frames);
        if ($frame === null || !is_array($returnedValue) || !isset($returnedValue['metadata']) || !is_array($returnedValue['metadata'])
            || ($returnedValue['metadata']['module'] ?? '') !== 'FeinwerkDataExploration'
            || ($returnedValue['metadata']['action'] ?? '') !== 'getSavedReport'
            || (int) ($info['parameters']['idSubtable'] ?? 0) > 0) {
            return;
        }
        self::showDashesForOthers($returnedValue, $frame['metadata'], (array) ($info['parameters'] ?? []));
        $table = new DataTable();
        $table->setAllTableMetadata($frame['metadata']);
        $built = self::notesOf($frame['idSite'], $frame['idSaved'], $frame['period'], $frame['date'], $table);
        if ($built === null) {
            return;
        }
        $returnedValue['metadata']['fwdeSource'] = $built['source'];
        if (isset($built['asOf'])) {
            $returnedValue['metadata']['fwdeAsOf'] = $built['asOf'];
        }
        $returnedValue['metadata']['fwdeNotes'] = $built['notes'];
    }

    /**
     * The row "Others", in which Matomo's e-mails add up the rows they do not show: a metric that does not add up over the rows
     * is left out of it, and Matomo writes 0 for a metric it does not find. It shows "-" instead. Only in formatted
     * reports: programs that ask for plain numbers calculate with them.
     *
     * @param array $report the processed report
     * @param array $metadata of the report's first level
     * @param array $parameters of API.getProcessedReport
     */
    private static function showDashesForOthers(array $report, array $metadata, array $parameters): void
    {
        $operations = $metadata[DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME] ?? null;
        $rows = $report['reportData'] ?? null;
        $about = $report['reportMetadata'] ?? null;
        if (!is_array($operations) || !$rows instanceof DataTable || !$about instanceof DataTable
            || !empty($parameters['showRawMetrics']) || in_array($parameters['format_metrics'] ?? null, ['0', 0, false], true)) {
            return;
        }
        $last = $rows->getLastRow();
        // a value of the dimension that is named so has metadata, such as its segment
        $isNamed = $about->getLastRow() ? array_filter($about->getLastRow()->getColumns()) !== [] : false;
        if (!$last || $isNamed || (string) $last->getColumn('label') !== Piwik::translate('General_Others')) {
            return;
        }
        foreach (array_keys($operations, 'skip', true) as $metric) {
            $value = $last->getColumn($metric);
            // "0", "0%", "00:00:00", "$0": nothing was added up
            if ($value !== false && preg_match('/[1-9]/', (string) $value) !== 1) {
                $last->setColumn($metric, '-');
            }
        }
    }
}
