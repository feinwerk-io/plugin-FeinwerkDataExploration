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
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedReportReader;
use Piwik\Plugins\FeinwerkDataExploration\Archive\CoreArchiving;
use Piwik\Plugins\FeinwerkDataExploration\Archive\DaysByWay;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\KeptDays;
use Piwik\Plugins\FeinwerkDataExploration\Engine\DayText;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RawDataCoverage;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastPath;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;
use Piwik\Site;

/**
 * What the figures of a saved report lack, for the first-level table one call answered: the report page shows the
 * notes above and below its table, API.getProcessedReport carries them for e-mails and API clients. Every input is
 * explicit (a scheduled e-mail run has none of the report's request variables). Each note has a type, one plain
 * sentence in the current language and raw fields:
 * - history_pending: the archive lacks days of the period, and Matomo's archiving is still building the report's history;
 * - earlier_counting: answered from the archive with days as they were counted before whole visits counted, as the period has
 *   more of them than days counted the new way (Archive/KeptDays.php); `covers` as below, `from` is the first day of the period
 *   or after it that is counted the new way (null while there is none), `newDays` how many of the period's days are stored only
 *   so and therefore not added up here, `otherDays` the days of the period counted the new way, `rebuilding` whether Matomo's archiving is to calculate days of the period again;
 * - archive_coverage: answered from the archive, which holds `covered` of the `needed` days with visits; `missing`
 *   lists the missing days as [first, last] runs (Y-m-d), `earlierDays` is the number of days that are stored only in the
 *   earlier way of counting: they are not missing, but never added up with the others; `behindDays` is the number of further
 *   days that the figures lack: archived, but not in the period's sum yet, or in a part of it that was too large to add up;
 *   `covers` and `otherDays` as below;
 * - archive_memory: answered from the archive, of which the period or a part of it was too large to add up within
 *   the memory allowed (PHP's memory_limit, archive_memory_mb), so those days are missing from the figures;
 * - raw_data: days of the period lack raw data, so its figures are too low: `missing` runs, `incomplete` days (Y-m-d),
 *   `noRawData` when the whole period has none. Answered live or from the fast copy: the raw data's check now; answered from the archive
 *   without a request segment: the days it built from incomplete raw data (ExplorationRecordBuilder marks them, known
 *   for days archived since this check exists). `earlierDays` as above, 0 from the archive; `covers` and `otherDays` as below;
 * - left_out: answered from the archive over several days, which leaves out `metrics` (ids) that cannot be added up
 *   across days; `instead` is the metric that adds up the days;
 * - as_of: answered from the fast copy, which has everything up to `asOf` (UTC, ISO 8601), a time inside the period;
 * - number_conditions: a report of more than one level with a condition on a number: the condition picks the rows of
 *   the last level, and each row above them counts all its rows, also the hidden ones.
 *
 * `covers` is [first, last], the days the figures cover, null when that is the whole period or more parts of it than one;
 * `otherDays` is [first, last], a date range that shows the days counted the other way, null where there is none. The report
 * page offers both as links (links()).
 */
final class SavedReportNotes
{
    public const HISTORY_PENDING = 'history_pending';
    public const EARLIER_COUNTING = 'earlier_counting';
    public const ARCHIVE_COVERAGE = 'archive_coverage';
    public const ARCHIVE_MEMORY = 'archive_memory';
    public const RAW_DATA = 'raw_data';
    public const LEFT_OUT = 'left_out';
    public const NUMBER_CONDITIONS = 'number_conditions';
    public const AS_OF = 'as_of';

    /** the notes that say the figures lack something (days, combinations, raw data): the report page warns with them */
    public const WARNINGS = [self::ARCHIVE_COVERAGE, self::ARCHIVE_MEMORY, self::RAW_DATA];
    /**
     * The notes for Matomo's report view, which renders both messages as HTML (the texts go in escaped): above the table
     * what the figures lack, to read first, below it the left-out metrics, how number conditions count and until when
     * a fast copy goes. That the
     * history is still being built, with the days the report holds so far, is one information in Matomo's info alert;
     * anything else missing is a warning in its yellow one.
     *
     * @param list<array{type: string, text: string}> $notes
     * @param bool $withLinks whether the page can change its period to the days a note leads to (links())
     * @return array{0: string, 1: string} above and below the table, '' without any
     */
    public static function boxes(array $notes, bool $withLinks = false): array
    {
        $pending = in_array(self::HISTORY_PENDING, array_column($notes, 'type'), true);
        $info = [];
        $warnings = [];
        $below = [];
        foreach ($notes as $note) {
            $text = self::escaped(trim((string) $note['text']));
            // nothing built yet: the pending history says it already
            if ($text === '' || ($pending && $note['type'] === self::ARCHIVE_COVERAGE && ($note['covered'] ?? null) === 0)) {
                continue;
            }
            if (in_array($note['type'], [self::LEFT_OUT, self::NUMBER_CONDITIONS, self::AS_OF], true)) {
                $below[] = $text;
            } elseif ((in_array($note['type'], self::WARNINGS, true) && !($pending && $note['type'] === self::ARCHIVE_COVERAGE)) || self::isOfAPart($note)) {
                $warnings[] = $withLinks ? self::withLinks($note) : $text;
            } else {
                $info[] = $withLinks ? self::withLinks($note) : $text;
            }
        }
        $above = $info === [] ? '' : '<div class="alert alert-info">' . implode(' ', $info) . '</div>';
        if ($warnings !== []) {
            $above .= '<div class="alert alert-warning">' . implode(' ', $warnings) . '</div>';
        }
        return [$above, implode(' ', $below)];
    }

    /** Whether a report of the earlier way of counting has figures of only a part of the period. */
    private static function isOfAPart(array $note): bool
    {
        return $note['type'] === self::EARLIER_COUNTING && (!empty($note['covers']) || !empty($note['newDays']));
    }

    /**
     * The date ranges a note leads to: the days its figures cover, and those counted the other way.
     *
     * @param array<string, mixed> $note
     * @return list<array{0: string, 1: string}> first and last day
     */
    public static function links(array $note): array
    {
        if (empty($note['otherDays'])) {
            return [];
        }
        // the days counted the other way are what a report of the earlier way leads to: its own are the most there are
        $leadsToOwn = !empty($note['covers']) && $note['type'] !== self::EARLIER_COUNTING;
        return $leadsToOwn ? [$note['covers'], $note['otherDays']] : [$note['otherDays']];
    }

    /** @param array{0: string, 1: string} $days */
    private static function linkText(array $days): string
    {
        return Piwik::translate('FeinwerkDataExploration_ShowDays', DayText::run($days[0], $days[1]));
    }

    /**
     * The links that the exploration page can follow: it calculates a period from the raw data where it can, and shows the
     * archive's days only where the period is too large for that. So it follows a link to days that all have raw data, or to such a period.
     *
     * @param array<string, mixed> $note
     * @return list<array{text: string, days: array{0: string, 1: string}}> text: in the current language
     */
    public static function pageLinks(int $idSite, array $note): array
    {
        try {
            $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($idSite);
            $limits = (new LimitsProvider())->get();
            $links = [];
            foreach (self::links($note) as $days) {
                if (($rawFrom !== null && $rawFrom <= $days[0]) || SavedReportTable::isTooLargeForRawData($idSite, 'range', implode(',', $days), $limits)) {
                    $links[] = ['text' => self::linkText($days), 'days' => $days];
                }
            }
            return $links;
        } catch (\Throwable $e) {
            return [];
        }
    }

    /**
     * A note's text in pieces: where it names the days of a link, a piece holds these days alone.
     *
     * @param list<array{0: string, 1: string}> $links first and last day of each
     * @return list<array{text: string, days?: array{0: string, 1: string}}>
     */
    public static function parts(string $text, array $links): array
    {
        $named = [];
        foreach ($links as $days) {
            $name = DayText::run($days[0], $days[1]);
            foreach (self::NAME_DAYS as $key) {
                // the whole sentence: one day can also be the first or last of other days that the text names
                $sentence = Piwik::translate('FeinwerkDataExploration_' . $key, $name);
                $at = strpos($text, $sentence);
                if ($at !== false) {
                    $named[$at + (int) strpos($sentence, $name)] = ['text' => $name, 'days' => $days];
                    break;
                }
            }
        }
        ksort($named);
        $parts = [];
        $from = 0;
        foreach ($named as $at => $part) {
            array_push($parts, ['text' => substr($text, $from, $at - $from)], $part);
            $from = $at + strlen($part['text']);
        }
        $parts[] = ['text' => substr($text, $from)];
        return array_values(array_filter($parts, static fn (array $part): bool => $part['text'] !== ''));
    }

    /**
     * A note with its links, as HTML: the days its text names are a link there, other days get one on a line below. The links
     * are buttons that javascripts/periodLinks.js answers.
     */
    private static function withLinks(array $note): string
    {
        $links = self::links($note);
        $html = '';
        $named = [];
        foreach (self::parts(trim((string) $note['text']), $links) as $part) {
            if (isset($part['days'])) {
                $named[] = $part['days'];
                $html .= self::button($part['days'], $part['text'], true);
            } else {
                $html .= self::escaped($part['text']);
            }
        }
        $below = [];
        foreach ($links as $days) {
            if (!in_array($days, $named, true)) {
                $below[] = self::button($days, self::linkText($days), false);
            }
        }
        return $html . ($below === [] ? '' : '<div class="fwde-period-links">' . implode(' ', $below) . '</div>');
    }

    /** @param array{0: string, 1: string} $days */
    private static function button(array $days, string $text, bool $isNamed): string
    {
        return '<button type="button" class="fwde-alert-link ' . ($isNamed ? 'fwde-alert-link--named ' : '') . 'fwde-period-link" data-fwde-days="' . self::escaped(implode(',', $days), true) . '"'
            . ($isNamed ? ' aria-label="' . self::escaped(self::linkText($days), true) . '"' : '') . '>' . self::escaped($text, true) . '</button>';
    }

    private static function escaped(string $text, bool $quotes = false): string
    {
        return htmlspecialchars($text, ($quotes ? ENT_QUOTES : ENT_NOQUOTES) | ENT_SUBSTITUTE, 'UTF-8');
    }

    /** the metric that adds up the days of unique visitors */
    public const DAILY_SUM = 'sum_daily_nb_uniq_visitors';

    /** the sentences that name days a link leads to, as their only placeholder */
    private const NAME_DAYS = ['ArchiveCoversDays', 'ArchiveAlsoLikeMatomo', 'ArchiveDaysEarlierWay'];

    /** a note names at most this many days or runs of days; with more it counts the days */
    private const MAX_LISTED = 3;

    /**
     * The notes in the order the report page shows them (left_out, number_conditions and as_of stand below its table).
     *
     * @param ArchivedExploration|null $archived the exploration's archive on this website, null when it is not archived
     * @param array<string, string> $metricNames the report's metric names by id, as its columns name them
     * @return array{source: string, notes: list<array<string, mixed>>, asOf?: string} source "archive", "live" or "fast"
     *     (what answered); asOf only for "fast": the time up to which it has everything
     */
    public function build(int $idSite, ?ArchivedExploration $archived, string $period, string $date, DataTable $table, array $metricNames): array
    {
        $notes = [];
        $asOf = (string) $table->getMetadata(SavedReportTable::AS_OF);
        $fromArchive = (bool) $table->getMetadata('fwde_archived');
        $coverage = $table->getMetadata('fwde_archive_coverage');
        $short = $fromArchive && is_array($coverage) && count($coverage) === 2 && (int) $coverage[0] < (int) $coverage[1];
        // a segment has a history of its own; one the archive does not hold gets none: its reports stay live
        $source = $table->getMetadata(SavedReportTable::ARCHIVE_SOURCE);
        $segment = is_array($source) ? (string) ($source[2] ?? '') : '';
        // the days kept in the earlier way of counting say themselves whether they are calculated again
        $isEarlier = $fromArchive && (bool) $table->getMetadata(SavedReportTable::EARLIER_COUNTING);
        // the period's days by what is stored of them; null: the report has all of them, or they are not known
        $days = $fromArchive ? $this->daysByWay($archived?->under($segment), $source, $isEarlier, $coverage) : null;
        // only where the report lacks days: calculated from the raw data, or complete in the archive, it waits for none. What
        // it is compared with can lack them all the same, and nothing else would say so
        $awaits = $short && !$isEarlier && $archived !== null && !$table->getMetadata(SavedReportTable::SEGMENT_NOT_ARCHIVED)
            && $this->canStillFill($archived, $segment, static fn (): ?DaysByWay => $days);
        if ($awaits || ($archived !== null && ComparedWays::awaitsDays($table, $archived))) {
            $notes[] = ['type' => self::HISTORY_PENDING, 'text' => Piwik::translate('FeinwerkDataExploration_ArchiveHistoryPending')];
        }
        // the records that answered: a segment on actions has its own
        $archived = $archived?->under($segment);
        if ($isEarlier && $archived !== null) {
            $notes[] = $this->earlierCounting($archived, $period, $date, $segment, $days);
            $archived = $archived->earlier();
        }
        if ($fromArchive) {
            // beside days of the earlier way those counted the new way are no missing ones: the note on them says the rest
            if (is_array($coverage) && count($coverage) === 2 && !($isEarlier && $days !== null && $days->missing() === [])) {
                $notes[] = $this->coverage((int) $coverage[0], (int) $coverage[1], $days, (bool) $table->getMetadata(SavedReportTable::MEMORY_REFUSED), $isEarlier,
                    $isEarlier || $archived === null ? null : self::keptRange($archived, $days));
            }
            if ($table->getMetadata(SavedReportTable::MEMORY_REFUSED)) {
                $notes[] = ['type' => self::ARCHIVE_MEMORY, 'text' => Piwik::translate($table->getMetadata(SavedReportTable::EARLIER_REFUSED)
                    ? 'FeinwerkDataExploration_ArchiveMemoryNoteEarlier' : 'FeinwerkDataExploration_ArchiveMemoryNote')];
            }
            if ($archived !== null) {
                $raw = $this->archivedRawData($archived, $table->getMetadata(SavedReportTable::ARCHIVE_SOURCE), $isEarlier);
                if ($raw !== null) {
                    $notes[] = $raw;
                }
            }
            $leftOut = $table->getMetadata(SavedReportTable::LEFT_OUT);
            if (is_array($leftOut) && $leftOut !== []) {
                $notes[] = $this->leftOut(array_values(array_map('strval', $leftOut)), $metricNames);
            }
        } else {
            $asked = $table->getMetadata(SavedReportTable::LIVE_SEGMENT);
            $raw = $this->rawData($idSite, $period, $date, $asOf !== '', is_string($asked) ? $archived?->under($asked) : null, (string) $asked);
            if ($raw !== null) {
                $notes[] = $raw;
            }
        }
        if ($table->getMetadata(SavedReportTable::NUMBER_CONDITIONS)) {
            $notes[] = ['type' => self::NUMBER_CONDITIONS, 'text' => Piwik::translate('FeinwerkDataExploration_SavedReportNumberConditions')];
        }
        if ($asOf === '') {
            return ['source' => $fromArchive ? 'archive' : 'live', 'notes' => $notes];
        }
        if (self::endsAfter($asOf, $idSite, $period, $date)) {
            $local = Date::factory($asOf, Site::getTimezoneFor($idSite));
            $notes[] = ['type' => self::AS_OF, 'asOf' => $asOf,
                'text' => Piwik::translate('FeinwerkDataExploration_SavedReportAsOf', [DayText::day($local->toString()), $local->toString('H:i')])];
        }
        return ['source' => 'fast', 'notes' => $notes, 'asOf' => $asOf];
    }

    /**
     * Whether a report's answer lacks days of its period that Matomo's next archiving runs can still bring, as build() asks for the
     * report itself: for one that Matomo's comparison got. Days counted the earlier way have a note of their own.
     */
    public function awaitsDays(ArchivedExploration $archived, DataTable $answer): bool
    {
        $coverage = $answer->getMetadata('fwde_archive_coverage');
        $source = $answer->getMetadata(SavedReportTable::ARCHIVE_SOURCE);
        if (!$answer->getMetadata('fwde_archived') || !is_array($coverage) || count($coverage) !== 2 || (int) $coverage[0] >= (int) $coverage[1]
            || $answer->getMetadata(SavedReportTable::EARLIER_COUNTING) || $answer->getMetadata(SavedReportTable::SEGMENT_NOT_ARCHIVED)) {
            return false;
        }
        $segment = is_array($source) ? (string) ($source[2] ?? '') : '';
        return $this->canStillFill($archived, $segment, fn (): ?DaysByWay => $this->daysByWay($archived->under($segment), $source, false, $coverage));
    }

    /**
     * Whether the days a report lacks can still come: its history is being built, and one of them can be calculated.
     *
     * @param \Closure(): ?DaysByWay $days the period's days by what is stored of them, null when not known; asked only while a
     *     history is being built, as a year takes hundreds of statements
     */
    private function canStillFill(ArchivedExploration $archived, string $segment, \Closure $days): bool
    {
        if (!$this->isBuilding($archived, $segment)) {
            return false;
        }
        $stored = $days();
        return $stored === null || self::canStillCome($archived->under($segment), $stored);
    }

    /** Whether the period goes on after a time (UTC). */
    private static function endsAfter(string $time, int $idSite, string $period, string $date): bool
    {
        if (Period::isMultiplePeriod($date, $period)) {
            return false;
        }
        $timezone = Site::getTimezoneFor($idSite);
        $end = PeriodFactory::makePeriodFromQueryParams($timezone, $period, $date)->getDateTimeEnd()->setTimezone($timezone);
        return $end->getTimestamp() > strtotime($time);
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
        return implode('; ', array_map(static fn (array $run): string => DayText::run((string) $run[0], (string) $run[1]), $runs));
    }

    /**
     * While the history of an exploration whose archive is short of days is to come: queued, not built yet, or not seen yet by
     * the hourly run in its version (right after saving or a change). Without core:archive, which alone builds a history,
     * nothing is said to be coming.
     */
    private function isBuilding(ArchivedExploration $archived, string $segment): bool
    {
        if (!CoreArchiving::inUse()) {
            return false;
        }
        try {
            $queue = new HistoryQueue();
            return $queue->isBuilding($archived, $segment) || !$queue->isSeen($archived);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * That the figures are counted as they were before whole visits counted, which days they cover where that is not the whole
     * period, and from when on there are others.
     */
    private function earlierCounting(ArchivedExploration $archived, string $period, string $date, string $segment, ?DaysByWay $days): array
    {
        $kept = StaticContainer::get(KeptDays::class);
        $rebuilding = $kept->isCalculatedAgain($archived, $period, $date, $segment);
        try {
            $from = $kept->changedOn($archived, $period, $date, $segment);
        } catch (\Throwable $e) {
            $from = null;
        }
        $covers = $days?->covers();
        $otherDays = $days?->rangeOfOther();
        $newDays = $days === null ? 0 : count($days->otherAlone());
        $text = $covers === null ? Piwik::translate('FeinwerkDataExploration_ArchiveEarlierCounting')
            : Piwik::translate('FeinwerkDataExploration_ArchiveEarlierCountingDays', DayText::run($covers[0], $covers[1]));
        // days left out are counted unless the note says which ones the figures cover; else named where a date range shows them,
        // also those that are counted in both ways
        $text .= match (true) {
            $newDays > 0 && ($covers === null || $otherDays === null) => ' ' . ($newDays === 1 ? Piwik::translate('FeinwerkDataExploration_ArchiveCoverageLikeMatomoOne')
                : Piwik::translate('FeinwerkDataExploration_ArchiveCoverageLikeMatomoMany', $newDays)),
            $otherDays !== null => ' ' . Piwik::translate('FeinwerkDataExploration_ArchiveAlsoLikeMatomo', DayText::run($otherDays[0], $otherDays[1])),
            default => '',
        };
        if ($rebuilding) {
            $text .= ' ' . Piwik::translate('FeinwerkDataExploration_ArchiveEarlierCountingAgain');
        } elseif ($from !== null && $newDays === 0 && $otherDays === null) {
            $isWithin = $from <= ArchivedReportReader::days($archived->idSite, $period, $date)[1];
            $text .= ' ' . Piwik::translate('FeinwerkDataExploration_' . ($isWithin ? 'ArchiveEarlierCountingSince' : 'ArchiveEarlierCountingFrom'), DayText::day($from));
        }
        return ['type' => self::EARLIER_COUNTING, 'text' => $text, 'covers' => $covers, 'from' => $from, 'newDays' => $newDays,
            'otherDays' => $otherDays, 'rebuilding' => $rebuilding];
    }

    /**
     * How many of the period's days with visits the archive holds, and which it lacks (named when they fit into a few
     * runs). Lacks it none, the days are there and only the period's sum is behind. Where it lacks only days counted the
     * earlier way, it names the days it covers instead.
     *
     * @param DaysByWay|null $days daysByWay()
     * @param bool $refused a part was too large to add up: a note of its own says so
     * @param bool $isEarlier the records of the earlier way of counting, which are only read
     * @param array{0: string, 1: string}|null $otherDays keptRange()
     */
    private function coverage(int $covered, int $needed, ?DaysByWay $days, bool $refused, bool $isEarlier, ?array $otherDays): array
    {
        $runs = $days?->missing() ?? [];
        // those that a report of the earlier way leaves out are named by the note on its way of counting
        $earlierDays = $isEarlier || $days === null ? 0 : count($days->otherAlone());
        // stored, but not in the period's sum
        $behindDays = $isEarlier ? 0 : max(0, $needed - $covered - $earlierDays - ($days?->missingCount() ?? 0));
        $sumIsBehind = $days !== null && $runs === [] && $behindDays > 0 && !$refused;
        $covers = $isEarlier || $refused || $behindDays > 0 ? null : $days?->covers();
        $missing = self::missingDaysText($runs);
        $text = match (true) {
            $missing !== '' => Piwik::translate('FeinwerkDataExploration_ArchiveCoverageDays', [$covered, $needed, $missing]),
            $runs === [] && $earlierDays > 0 && $covers !== null => self::coversText($covers),
            default => Piwik::translate($sumIsBehind ? 'FeinwerkDataExploration_ArchiveCoverageBehind' : 'FeinwerkDataExploration_ArchiveCoverage', [$covered, $needed]),
        };
        if ($missing !== '' && $behindDays > 0 && !$refused) {
            // not among the days just named
            $text .= ' ' . ($behindDays === 1 ? Piwik::translate('FeinwerkDataExploration_ArchiveCoverageAlsoBehindOne')
                : Piwik::translate('FeinwerkDataExploration_ArchiveCoverageAlsoBehindMany', $behindDays));
        }
        return [
            'type' => self::ARCHIVE_COVERAGE,
            'text' => $text . self::earlierDaysText($earlierDays, $otherDays !== null && $days?->isOtherAlone($otherDays) ? $otherDays : null),
            'covered' => $covered,
            'needed' => $needed,
            'missing' => $runs,
            'earlierDays' => $earlierDays,
            'behindDays' => $behindDays,
            'covers' => $covers,
            'otherDays' => $otherDays,
        ];
    }

    /**
     * A date range that shows the days counted the earlier way which a report of the new way lacks; null without such days, and
     * where the range would be calculated from the raw data or the fast copy instead.
     *
     * @return array{0: string, 1: string}|null
     */
    private static function keptRange(ArchivedExploration $archived, ?DaysByWay $days): ?array
    {
        $range = $days?->rangeOfOther();
        if ($range === null) {
            return null;
        }
        try {
            $rawFrom = StaticContainer::get(RawDataCoverage::class)->rawDataFrom($archived->idSite);
            // the raw data has lost all of the range's days, or so many that the kept ones are more
            if ($rawFrom === null || ($rawFrom > $range[0] && $days->hasMoreOther($range, $rawFrom))) {
                return $range;
            }
            $limits = (new LimitsProvider())->get();
            $asked = [$archived->idSite, 'range', implode(',', $range)];
            return SavedReportTable::isTooLargeForRawData(...[...$asked, $limits]) && !FastPath::hasVisits($limits, ...$asked) ? $range : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** @param array{0: string, 1: string} $covers */
    private static function coversText(array $covers): string
    {
        return Piwik::translate('FeinwerkDataExploration_ArchiveCoversDays', DayText::run($covers[0], $covers[1]));
    }

    /**
     * The days of the period by what is stored of them (ArchivedReportReader::daysByWay()); null for a period that lacks none of
     * them and shows no other way of counting, and when the check fails.
     *
     * @param mixed $source SavedReportTable::ARCHIVE_SOURCE: [period, date, segment] of the archive that answered
     * @param mixed $coverage how many of the period's days with visits it holds and there are
     */
    private function daysByWay(?ArchivedExploration $archived, $source, bool $isEarlier, $coverage): ?DaysByWay
    {
        if ($archived === null || !is_array($source) || count($source) !== 3 || (!$isEarlier && (!is_array($coverage) || count($coverage) !== 2))) {
            return null;
        }
        try {
            return (new ArchivedReportReader())->daysByWay($archived, (string) $source[0], (string) $source[1], (string) $source[2], $isEarlier);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Whether Matomo's next archiving runs can bring one of the days the archive lacks: not once their raw data is gone.
     */
    private static function canStillCome(ArchivedExploration $archived, DaysByWay $byWay): bool
    {
        $days = array_merge($byWay->otherAlone(), array_column($byWay->missing(), 1));
        try {
            return $days === [] || KeptDays::canBeCalculated($archived, max($days));
        } catch (\Throwable $e) {
            return true;
        }
    }

    /**
     * The sentence on the days stored only in the earlier way of counting, after another one; '' without any. Their number
     * where no date range shows them, or one that holds other days too.
     *
     * @param array{0: string, 1: string}|null $range the date range that shows them and has no other day with visits
     * @param bool $areNamed the sentence before counts them among the days it names
     */
    private static function earlierDaysText(int $days, ?array $range, bool $areNamed = false): string
    {
        if ($days > 0 && $range !== null) {
            return ' ' . Piwik::translate('FeinwerkDataExploration_ArchiveDaysEarlierWay', DayText::run($range[0], $range[1]));
        }
        $key = 'FeinwerkDataExploration_' . ($areNamed ? 'RawCoverageEarlier' : 'ArchiveCoverageEarlier');
        return match ($days) {
            0 => '',
            1 => ' ' . Piwik::translate($key . 'One'),
            default => ' ' . Piwik::translate($key . 'Many', $days),
        };
    }

    /**
     * What is stored in the earlier way of counting of the days that have lost their raw data: how many there are, a date range
     * that shows them, and the days that still have raw data where every other one is stored so.
     *
     * @param list<array{0: string, 1: string}> $runs the days without raw data
     * @return array{0: int, 1: array{0: string, 1: string}|null, 2: array{0: string, 1: string}|null, 3: bool} earlierDays, otherDays,
     *     covers, and whether otherDays has no other day with visits
     */
    private static function earlierDaysIn(array $runs, ?ArchivedExploration $archived, string $period, string $date, string $segment): array
    {
        if ($runs === [] || $archived?->earlier() === null) {
            return [0, null, null, false];
        }
        $reader = new ArchivedReportReader();
        [$start, $end] = ArchivedReportReader::span($archived->idSite, $period, $date);
        $rawFrom = (string) StaticContainer::get(RawDataCoverage::class)->rawDataFrom($archived->idSite);
        if ($rawFrom <= $runs[count($runs) - 1][1]) {
            // days lost in the middle of the raw data
            $earlier = $reader->daysByWay($archived, $period, $date, $segment, false, false)->otherAlone();
            return [count(array_filter($earlier, static fn (string $day): bool =>
                array_filter($runs, static fn (array $run): bool => $day >= $run[0] && $day <= $run[1]) !== [])), null, null, false];
        }
        $lost = $reader->daysByWay($archived, 'range', $start . ',' . gmdate('Y-m-d', strtotime($rawFrom . ' 00:00:00 UTC') - 86400), $segment, false, false);
        $range = self::keptRange($archived, $lost);
        return [count($lost->otherAlone()), $range, $lost->areAllOther() ? [$rawFrom, $end] : null, $range !== null && $lost->isOtherAlone($range)];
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
     *
     * @param bool $long a period of more than a year too, as the fast copy answers
     * @param ArchivedExploration|null $archived the exploration's archive for the segment where it can have days of the
     *                                           earlier way of counting
     */
    private function rawData(int $idSite, string $period, string $date, bool $long, ?ArchivedExploration $archived, string $segment): ?array
    {
        if ($idSite <= 0 || $period === '' || $date === '' || Period::isMultiplePeriod($date, $period)) {
            return null;
        }
        try {
            $result = StaticContainer::get(RawDataCoverage::class)->check($idSite, $period, $date, null, $long);
            // the fast copy may have visits a while longer than Matomo's tables: then its figures lack nothing
            if ($result->isComplete() || ($long && $result->noRawData && FastPath::hasVisits((new LimitsProvider())->get(), $idSite, $period, $date))) {
                return null;
            }
            $note = [
                'type' => self::RAW_DATA,
                'text' => '',
                'missing' => array_map(static fn (array $run): array => [(string) $run[0], (string) $run[1]], $result->missingRanges),
                'incomplete' => array_values(array_map('strval', $result->incompleteDays)),
                'noRawData' => $result->noRawData,
                'earlierDays' => 0,
                'covers' => null,
                'otherDays' => null,
            ];
            if ($result->noRawData) {
                $note['text'] = Piwik::translate('FeinwerkDataExploration_RawCoverageNoneNote');
                return $note;
            }
            $periodDays = (int) round((strtotime($result->last . ' 00:00:00 UTC') - strtotime($result->first . ' 00:00:00 UTC')) / 86400) + 1;
            [$note['earlierDays'], $note['otherDays'], $note['covers'], $isNamed] = self::earlierDaysIn($result->missingRanges, $archived, $period, $date, $segment);
            $named = $isNamed ? $note['otherDays'] : null;
            if ($note['covers'] !== null && $result->incompleteDays === []) {
                // every day the raw data lacks is counted the earlier way: which days the figures cover says it all
                $note['text'] = self::coversText($note['covers']) . self::earlierDaysText($note['earlierDays'], $named);
            } else {
                $note['covers'] = null;
                $note['text'] = self::rawDataText($result->missingRanges, $result->missingDays(), $result->incompleteDays, $periodDays) . self::earlierDaysText($note['earlierDays'], $named, true);
            }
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
     * @param bool $isEarlier the records of the earlier way of counting: the period may have no sum of its own
     */
    private function archivedRawData(ArchivedExploration $archived, $source, bool $isEarlier): ?array
    {
        // a segment's figures come from the segment's archive, built at another time than the day's mark
        if (!is_array($source) || count($source) !== 3 || trim((string) $source[2]) !== '') {
            return null;
        }
        try {
            $days = (new ArchivedReportReader())->rawDataDays($archived, (string) $source[0], (string) $source[1], !$isEarlier);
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
            'earlierDays' => 0,
            'covers' => null,
            'otherDays' => null,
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
            $days[] = DayText::run((string) $from, (string) $to);
        }
        foreach ($incomplete as $day) {
            $days[] = Piwik::translate('FeinwerkDataExploration_RawCoverageIncomplete', DayText::day((string) $day));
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

}
