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
use Piwik\Date;
use Piwik\Period;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CoreArchiving;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * What the figures of a saved report lack, for the first-level table one call answered: the report page shows the
 * notes above and below its table, API.getProcessedReport carries them for e-mails and API clients. Every input is
 * explicit (a scheduled e-mail run has none of the report's request variables). Each note has a type, one plain
 * sentence in the current language and raw fields:
 * - history_pending: the report's history is still being built by Matomo's archiving;
 * - archive_coverage: answered from the archive, which holds `covered` of the `needed` days with visits; `missing`
 *   lists the missing days as [first, last] runs (Y-m-d);
 * - archive_memory: answered from the archive, of which the period or a part of it was too large to add up within
 *   PHP's memory_limit, so those days are missing from the figures;
 * - raw_data: days of the period lack raw data, so its figures are too low: `missing` runs, `incomplete` days (Y-m-d),
 *   `noRawData` when the whole period has none. Answered live: the raw data's check now; answered from the archive
 *   without a request segment: the days it built from incomplete raw data (ExplorationRecordBuilder marks them, known
 *   for days archived since this check exists);
 * - left_out: answered from the archive over several days, which leaves out `metrics` (ids) that cannot be added up
 *   across days; `instead` is the metric that adds up the days;
 * - number_conditions: a report of more than one level with a condition on a number: the condition picks the rows of
 *   the last level, and each row above them counts all its rows, also the hidden ones.
 */
final class SavedReportNotes
{
    public const HISTORY_PENDING = 'history_pending';
    public const ARCHIVE_COVERAGE = 'archive_coverage';
    public const ARCHIVE_MEMORY = 'archive_memory';
    public const RAW_DATA = 'raw_data';
    public const LEFT_OUT = 'left_out';
    public const NUMBER_CONDITIONS = 'number_conditions';

    /** the notes that say the figures lack something (days, combinations, raw data): the report page warns with them */
    public const WARNINGS = [self::ARCHIVE_COVERAGE, self::ARCHIVE_MEMORY, self::RAW_DATA];
    /**
     * The notes for Matomo's report view, which renders both messages as HTML (the texts go in escaped): above the table
     * what the figures lack, to read first, below it the left-out metrics and how number conditions count. That the
     * history is still being built, with the days the report holds so far, is one information in Matomo's info alert;
     * anything else missing is a warning in its yellow one.
     *
     * @param list<array{type: string, text: string}> $notes
     * @return array{0: string, 1: string} above and below the table, '' without any
     */
    public static function boxes(array $notes): array
    {
        $pending = in_array(self::HISTORY_PENDING, array_column($notes, 'type'), true);
        $info = [];
        $warnings = [];
        $below = [];
        foreach ($notes as $note) {
            $text = htmlspecialchars(trim((string) $note['text']), ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8');
            // nothing built yet: the pending history says it already
            if ($text === '' || ($pending && $note['type'] === self::ARCHIVE_COVERAGE && ($note['covered'] ?? null) === 0)) {
                continue;
            }
            if (in_array($note['type'], [self::LEFT_OUT, self::NUMBER_CONDITIONS], true)) {
                $below[] = $text;
            } elseif (in_array($note['type'], self::WARNINGS, true) && !($pending && $note['type'] === self::ARCHIVE_COVERAGE)) {
                $warnings[] = $text;
            } else {
                $info[] = $text;
            }
        }
        $above = $info === [] ? '' : '<div class="alert alert-info">' . implode(' ', $info) . '</div>';
        if ($warnings !== []) {
            $above .= '<div class="alert alert-warning">' . implode(' ', $warnings) . '</div>';
        }
        return [$above, implode(' ', $below)];
    }

    /** the metric that adds up the days of unique visitors */
    public const DAILY_SUM = 'sum_daily_nb_uniq_visitors';

    /** a note names at most this many days or runs of days; with more it counts the days */
    private const MAX_LISTED = 3;

    /**
     * The notes in the order the report page shows them (left_out and number_conditions stand below its table).
     *
     * @param ArchivedExploration|null $archived the exploration's archive on this website, null when it is not archived
     * @param array<string, string> $metricNames the report's metric names by id, as its columns name them
     * @return array{source: string, notes: list<array<string, mixed>>} source "archive" or "live" (what answered)
     */
    public function build(int $idSite, ?ArchivedExploration $archived, string $period, string $date, DataTable $table, array $metricNames): array
    {
        $notes = [];
        $fromArchive = (bool) $table->getMetadata('fwde_archived');
        $coverage = $table->getMetadata('fwde_archive_coverage');
        $short = $fromArchive && is_array($coverage) && count($coverage) === 2 && (int) $coverage[0] < (int) $coverage[1];
        // a segment has a history of its own; one the archive does not hold gets none: its reports stay live
        $source = $table->getMetadata(SavedReportTable::ARCHIVE_SOURCE);
        $segment = is_array($source) ? (string) ($source[2] ?? '') : '';
        if ($archived !== null && !$table->getMetadata(SavedReportTable::SEGMENT_NOT_ARCHIVED) && $this->isBuilding($archived, $short, $segment)) {
            $notes[] = ['type' => self::HISTORY_PENDING, 'text' => Piwik::translate('FeinwerkDataExploration_ArchiveHistoryPending')];
        }
        if ($fromArchive) {
            if (is_array($coverage) && count($coverage) === 2) {
                $notes[] = $this->coverage((int) $coverage[0], (int) $coverage[1], $archived, $table->getMetadata(SavedReportTable::ARCHIVE_SOURCE),
                    (bool) $table->getMetadata(SavedReportTable::MEMORY_REFUSED));
            }
            if ($table->getMetadata(SavedReportTable::MEMORY_REFUSED)) {
                $notes[] = ['type' => self::ARCHIVE_MEMORY, 'text' => Piwik::translate('FeinwerkDataExploration_ArchiveMemoryNote')];
            }
            if ($archived !== null) {
                $raw = $this->archivedRawData($archived, $table->getMetadata(SavedReportTable::ARCHIVE_SOURCE));
                if ($raw !== null) {
                    $notes[] = $raw;
                }
            }
            $leftOut = $table->getMetadata(SavedReportTable::LEFT_OUT);
            if (is_array($leftOut) && $leftOut !== []) {
                $notes[] = $this->leftOut(array_values(array_map('strval', $leftOut)), $metricNames);
            }
        } else {
            $raw = $this->rawData($idSite, $period, $date);
            if ($raw !== null) {
                $notes[] = $raw;
            }
        }
        if ($table->getMetadata(SavedReportTable::NUMBER_CONDITIONS)) {
            $notes[] = ['type' => self::NUMBER_CONDITIONS, 'text' => Piwik::translate('FeinwerkDataExploration_SavedReportNumberConditions')];
        }
        return ['source' => $fromArchive ? 'archive' : 'live', 'notes' => $notes];
    }

    /**
     * Runs of days in the user's language ("Mar 1, 2026; Mar 5, 2026 to Mar 6, 2026": "; " between them, as a date in
     * English holds a comma itself); empty for none or more than three runs, which the note counts instead of listing.
     *
     * @param list<array{0: string, 1: string}> $runs first and last day (Y-m-d)
     */
    public static function missingDaysText(array $runs): string
    {
        if ($runs === [] || count($runs) > self::MAX_LISTED) {
            return '';
        }
        return implode('; ', array_map(static fn (array $run): string => self::run((string) $run[0], (string) $run[1]), $runs));
    }

    /**
     * While the exploration's history is to come: queued or not built yet, or, when the archive is short of the
     * period's days, not seen yet by the hourly run in its version (right after saving or a change). An instance
     * without the hourly run never sees it, so a complete answer from the archive says nothing there; without
     * core:archive, which alone builds a history, nothing is said to be coming.
     */
    private function isBuilding(ArchivedExploration $archived, bool $short, string $segment): bool
    {
        if (!CoreArchiving::inUse()) {
            return false;
        }
        try {
            $queue = new HistoryQueue();
            return $queue->isBuilding($archived, $segment) || ($short && !$queue->isSeen($archived));
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * How many of the period's days with visits the archive holds, and which it lacks (named when they fit into a few
     * runs). Lacks it none, the days are there and only the period's sum is behind.
     *
     * @param mixed $source SavedReportTable::ARCHIVE_SOURCE: [period, date, segment] of the archive that answered
     * @param bool $refused a part was too large to add up: a note of its own says so
     */
    private function coverage(int $covered, int $needed, ?ArchivedExploration $archived, $source, bool $refused): array
    {
        $runs = [];
        $sumIsBehind = false;
        if ($archived !== null && is_array($source) && count($source) === 3) {
            try {
                $runs = (new ArchivedReportReader())->missingRanges($archived, (string) $source[0], (string) $source[1], (string) $source[2]);
                $sumIsBehind = $runs === [] && $covered < $needed && !$refused;
            } catch (\Throwable $e) {
                $runs = [];
            }
        }
        $days = self::missingDaysText($runs);
        return [
            'type' => self::ARCHIVE_COVERAGE,
            'text' => $days === ''
                ? Piwik::translate($sumIsBehind ? 'FeinwerkDataExploration_ArchiveCoverageBehind' : 'FeinwerkDataExploration_ArchiveCoverage', [$covered, $needed])
                : Piwik::translate('FeinwerkDataExploration_ArchiveCoverageDays', [$covered, $needed, $days]),
            'covered' => $covered,
            'needed' => $needed,
            'missing' => array_map(static fn (array $run): array => [(string) $run[0], (string) $run[1]], $runs),
        ];
    }

    /**
     * The metrics an archived period leaves out (unique visitors cannot be added up across days) and the metric that
     * adds up the days instead, named as in this report (with an action dimension: "with this action").
     *
     * @param list<string> $leftOut metric ids
     * @param array<string, string> $metricNames
     */
    private function leftOut(array $leftOut, array $metricNames): array
    {
        $names = array_map(static fn (string $id): string => (string) ($metricNames[$id] ?? $id), $leftOut);
        $withAction = in_array(Piwik::translate('FeinwerkDataExploration_UniqueVisitorsWithThisAction'), $names, true);
        $dailySum = Piwik::translate($withAction ? 'FeinwerkDataExploration_SumDailyUniqVisitorsWithThisAction' : 'FeinwerkDataExploration_MetricSumDailyUniqVisitors');
        return [
            'type' => self::LEFT_OUT,
            'text' => Piwik::translate('FeinwerkDataExploration_ArchiveLeftOut', [implode(', ', $names), $dailySum]),
            'metrics' => $leftOut,
            'instead' => self::DAILY_SUM,
        ];
    }

    /**
     * For a period answered live from the raw data (the archive keeps the days it holds): the days that lack raw data
     * (deleted, or imported days that never had any), so its figures are too low. None for complete periods, several
     * periods and when the check fails.
     */
    private function rawData(int $idSite, string $period, string $date): ?array
    {
        if ($idSite <= 0 || $period === '' || $date === '' || Period::isMultiplePeriod($date, $period)) {
            return null;
        }
        try {
            $result = StaticContainer::get(RawDataCoverage::class)->check($idSite, $period, $date);
            if ($result->isComplete()) {
                return null;
            }
            $note = [
                'type' => self::RAW_DATA,
                'text' => '',
                'missing' => array_map(static fn (array $run): array => [(string) $run[0], (string) $run[1]], $result->missingRanges),
                'incomplete' => array_values(array_map('strval', $result->incompleteDays)),
                'noRawData' => $result->noRawData,
            ];
            if ($result->noRawData) {
                $note['text'] = Piwik::translate('FeinwerkDataExploration_RawCoverageNoneNote');
                return $note;
            }
            $periodDays = (int) round((strtotime($result->last . ' 00:00:00 UTC') - strtotime($result->first . ' 00:00:00 UTC')) / 86400) + 1;
            $note['text'] = self::rawDataText($result->missingRanges, $result->missingDays(), $result->incompleteDays, $periodDays);
            return $note;
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * For a period answered from the archive: the days it built from incomplete raw data (fewer raw visits than
     * Matomo counted for the day), with the live reports' sentence. None when nothing is known or the read fails.
     *
     * @param mixed $source SavedReportTable::ARCHIVE_SOURCE: [period, date, segment] of the archive that answered
     */
    private function archivedRawData(ArchivedExploration $archived, $source): ?array
    {
        // a segment's figures come from the segment's archive, built at another time than the day's mark
        if (!is_array($source) || count($source) !== 3 || trim((string) $source[2]) !== '') {
            return null;
        }
        try {
            $days = (new ArchivedReportReader())->rawDataDays($archived, (string) $source[0], (string) $source[1]);
        } catch (\Throwable $e) {
            return null;
        }
        if (($days['missing'] === [] && $days['incomplete'] === []) || $days['days'] <= 0) {
            return null;
        }
        $runs = self::runsOf($days['missing']);
        return [
            'type' => self::RAW_DATA,
            'text' => self::rawDataText($runs, count($days['missing']), $days['incomplete'], $days['days']),
            'missing' => $runs,
            'incomplete' => $days['incomplete'],
            'noRawData' => false,
        ];
    }

    /**
     * Days (Y-m-d, ascending) as runs of consecutive days.
     *
     * @param list<string> $days
     * @return list<array{0: string, 1: string}>
     */
    private static function runsOf(array $days): array
    {
        $runs = [];
        foreach ($days as $day) {
            $last = count($runs) - 1;
            if ($last >= 0 && date('Y-m-d', strtotime($runs[$last][1] . ' 12:00:00 UTC') + 86400) === $day) {
                $runs[$last][1] = $day;
            } else {
                $runs[] = [$day, $day];
            }
        }
        return $runs;
    }

    /**
     * The raw data sentence: the missing runs and the incomplete days of the period's days; when every day lacks raw
     * data the days are named, not counted ("1 of the period's 1 days"); more than MAX_LISTED runs and days are
     * counted, not named.
     *
     * @param list<array{0: string, 1: string}> $missingRuns
     * @param list<string> $incomplete
     */
    private static function rawDataText(array $missingRuns, int $missingDays, array $incomplete, int $periodDays): string
    {
        $days = [];
        foreach ($missingRuns as [$from, $to]) {
            $days[] = self::run((string) $from, (string) $to);
        }
        foreach ($incomplete as $day) {
            $days[] = Piwik::translate('FeinwerkDataExploration_RawCoverageIncomplete', self::day((string) $day));
        }
        // an incomplete day lacks raw data too: it counts with the missing ones
        $affected = $missingDays + count($incomplete);
        if (count($days) > self::MAX_LISTED) {
            return Piwik::translate('FeinwerkDataExploration_RawCoverageReportNoteCount', [$affected, $periodDays]);
        }
        return $affected >= $periodDays
            ? Piwik::translate('FeinwerkDataExploration_RawCoverageReportNoteAll', implode('; ', $days))
            : Piwik::translate('FeinwerkDataExploration_RawCoverageReportNote', [$affected, $periodDays, implode('; ', $days)]);
    }

    /** one day, or a run of days, in the user's language */
    private static function run(string $from, string $to): string
    {
        return $from === $to ? self::day($from) : Piwik::translate('FeinwerkDataExploration_RawCoverageRange', [self::day($from), self::day($to)]);
    }

    /** a day (Y-m-d) in the user's language, short form ("Mar 4, 2026") */
    private static function day(string $day): string
    {
        return Date::factory($day)->getLocalized(Date::DATE_FORMAT_SHORT);
    }
}
