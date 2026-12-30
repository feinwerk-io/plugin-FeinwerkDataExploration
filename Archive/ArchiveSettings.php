<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Config;
use Piwik\Segment;

/**
 * How saved explorations are archived, from the plugin's own section `[FeinwerkDataExploration]` of config.ini.php, so
 * they can differ from Matomo's own archiving settings. Matomo's own `rearchive_reports_in_past_last_n_months` and row
 * limits do not apply. An invalid value falls back to its default. `archive_memory_mb` (patch 6.3.1 / 5.7.1): the
 * memory one exploration may use for one day while Matomo archives it, and adding up kept days in a request
 * (Archive/MemoryBudget.php).
 */
final class ArchiveSettings
{
    private const PLUGIN = 'FeinwerkDataExploration';

    /** for the website's pre-processed segments: no exploration, those whose users chose it, or every one */
    public const SEGMENTS_NONE = '0';
    public const SEGMENTS_CHOSEN = 'chosen';
    public const SEGMENTS_ALL = '1';

    public function __construct(
        /** archive_reports: saved explorations are archived; off, they stay live reports (31 days) */
        public readonly bool $reports = true,
        /** archive_history_months: how far back a new or changed exploration's history is filled; 0: none */
        public readonly int $historyMonths = 6,
        /** archive_history_segments (SEGMENTS_*): history also for the website's pre-processed segments */
        public readonly string $historySegments = self::SEGMENTS_CHOSEN,
        /** archive_segments (SEGMENTS_*): records built for pre-processed segments too; the upper limit of the choice */
        public readonly string $segments = self::SEGMENTS_CHOSEN,
        /** archive_history_batch: explorations whose history the hourly task queues per run */
        public readonly int $historyBatch = 5,
        /** archive_max_explorations_per_site: archived explorations per website; 0: no cap */
        public readonly int $maxExplorationsPerSite = 50,
        /** archive_max_rows: rows of an archive's first level; the rest is "Others" (by date alone: ArchivedExploration::maxRows()) */
        public readonly int $maxRows = 1000,
        /** archive_max_rows_subtable: rows per sub table (second and third dimension, pivot) */
        public readonly int $maxRowsSubtable = 100,
        /** archive_query_seconds: statement time limit of one exploration's day query in core:archive */
        public readonly int $querySeconds = 300,
        public readonly int $memoryMb = 512
    ) {
    }

    /** @param bool $chosen the exploration's own choice (ArchivedExploration::$archiveSegments) */
    public function wantsSegments(bool $chosen): bool
    {
        return self::allows($this->segments, $chosen);
    }

    /** the history for segments: at most for the explorations whose segments the archiving runs keep up */
    public function wantsSegmentHistory(bool $chosen): bool
    {
        return $this->wantsSegments($chosen) && self::allows($this->historySegments, $chosen);
    }

    private static function allows(string $setting, bool $chosen): bool
    {
        return $setting === self::SEGMENTS_ALL || ($setting === self::SEGMENTS_CHOSEN && $chosen);
    }

    /**
     * Whether the archive holds an exploration for a segment: always without one; with one only when the exploration is
     * archived for segments (wantsSegments) and Matomo pre-processes the segment for the website (core:archive builds
     * those, and with browser archiving on so does a request for an outdated period, as for every plugin). Matomo
     * archives any other segment when someone views it, and this plugin as a whole: every archived exploration of the
     * website would be built for it inside that request. Such segments are never archived for the explorations; their
     * reports are calculated live. False for a segment Matomo cannot read.
     *
     * @param bool $chosen the exploration's own choice (ArchivedExploration::$archiveSegments)
     */
    public function archivesSegment(int $idSite, Segment|string $segment, bool $chosen): bool
    {
        if (is_string($segment) && trim($segment) === '') {
            return true;
        }
        if (!$this->wantsSegments($chosen)) {
            // no segment is held, and reading one costs a lookup of its actions
            return $segment instanceof Segment && $segment->isEmpty();
        }
        try {
            $segment = is_string($segment) ? new Segment(trim($segment), [$idSite]) : $segment;
            if ($segment->isEmpty()) {
                return true;
            }
            return Rules::isSegmentPreProcessed([$idSite], $segment);
        } catch (\Throwable $e) {
            return false;
        }
    }

    public static function fromConfig(): self
    {
        try {
            $section = Config::getInstance()->{self::PLUGIN};
        } catch (\Throwable $e) {
            $section = [];
        }
        return self::fromSection(is_array($section) ? $section : []);
    }

    /** @param array<string, mixed> $section the plugin's config.ini section */
    public static function fromSection(array $section): self
    {
        $d = new self();
        return new self(
            self::flag($section, 'archive_reports', $d->reports),
            self::number($section, 'archive_history_months', $d->historyMonths, 0),
            self::segmentChoice($section, 'archive_history_segments', $d->historySegments),
            self::segmentChoice($section, 'archive_segments', $d->segments),
            self::number($section, 'archive_history_batch', $d->historyBatch, 1),
            self::number($section, 'archive_max_explorations_per_site', $d->maxExplorationsPerSite, 0),
            self::number($section, 'archive_max_rows', $d->maxRows, 1),
            self::number($section, 'archive_max_rows_subtable', $d->maxRowsSubtable, 1),
            self::number($section, 'archive_query_seconds', $d->querySeconds, 1),
            self::number($section, 'archive_memory_mb', $d->memoryMb, 1)
        );
    }

    /** "chosen", or on and off as flag() reads them; anything else: the default */
    private static function segmentChoice(array $section, string $key, string $default): string
    {
        $value = $section[$key] ?? null;
        if (is_string($value) && strtolower(trim($value)) === self::SEGMENTS_CHOSEN) {
            return self::SEGMENTS_CHOSEN;
        }
        if (!array_key_exists($key, $section) || self::flag($section, $key, true) !== self::flag($section, $key, false)) {
            // not set, or neither on nor off
            return $default;
        }
        return self::flag($section, $key, false) ? self::SEGMENTS_ALL : self::SEGMENTS_NONE;
    }

    /** on: 1, on, yes, true; off: 0, off, no, false, empty (any case; PHP booleans from Matomo's INI reader too) */
    private static function flag(array $section, string $key, bool $default): bool
    {
        if (!array_key_exists($key, $section)) {
            return $default;
        }
        $value = $section[$key];
        if (is_bool($value)) {
            return $value;
        }
        $text = strtolower(trim((string) $value));
        if (in_array($text, ['1', 'on', 'yes', 'true'], true)) {
            return true;
        }
        if (in_array($text, ['0', 'off', 'no', 'false', ''], true)) {
            return false;
        }
        return $default;
    }

    private static function number(array $section, string $key, int $default, int $min): int
    {
        if (!array_key_exists($key, $section)) {
            return $default;
        }
        $value = is_int($value = $section[$key]) ? (string) $value : trim((string) $value);
        if (preg_match('/^\d+$/', $value) !== 1 || (int) $value < $min) {
            return $default;
        }
        return (int) $value;
    }
}
