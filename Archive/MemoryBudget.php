<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Plugins\FeinwerkDataExploration\Engine\Spellings;

/**
 * The memory one saved exploration may use for one day while Matomo archives it (patch 6.3.1 / 5.7.1). Running out of
 * memory is fatal in PHP: it ends the archive of the whole day for every plugin, on every run. So the day queries get a
 * row limit that fits the budget (wide explorations keep fewer combinations on every level, the first one included:
 * those with the most of the first metric), memory is checked before each query and before Matomo's rows are built, and
 * a day that does not fit is refused (ArchiveMemoryLimit, on the retry list) before it can take the process down. The budget is `archive_memory_mb`, never more than 80 % of what PHP's memory_limit has left.
 *
 * Weeks, months, years and ranges (forPeriod): the sum of the sub-periods may take 70 % of what PHP's memory_limit
 * leaves, checked after each stored table added; without a limit nothing is checked, as in Matomo's own aggregation.
 *
 * A sum added up while someone waits for a report (forRequest), or read from the cache: the same share, and
 * `archive_memory_mb` at most, also where PHP has no limit.
 */
final class MemoryBudget
{
    /** fewer rows per query than this would keep too little of a day: such a day is refused instead */
    public const MIN_ROWS = 1000;

    private const MB = 1048576;

    private const HEADROOM = 0.8;

    /** the share of what PHP's limit leaves that adding up a period may take; the rest is for storing the sum */
    private const PERIOD_SHARE = 0.7;

    /** what unpacking a cached sum takes, per byte: the text and the tables made of it together, 2.0 to 2.2 as measured */
    private const UNPACKING = 2.5;

    /** @var callable(): int */
    private $usage;

    private const PHP_LEAVES = "PHP's memory_limit leaves for it";

    /**
     * @param callable(): int $usage memory in use (bytes)
     * @param string $source what sets the limit, for the refusal
     * @param bool $hasRoom whether at least half of PHP's limit was free at the start: a refusal then says that the sum is too
     *                      large, not that this request was already full
     */
    private function __construct(public readonly int $bytes, private readonly int $start, callable $usage, private readonly string $source = self::PHP_LEAVES, public readonly bool $hasRoom = true)
    {
        $this->usage = $usage;
    }

    /**
     * @param string|null $phpLimit PHP's memory_limit (default: the current one)
     * @param callable(): int|null $usage memory in use (default: memory_get_usage(true))
     */
    public static function forDay(ArchiveSettings $settings, ?string $phpLimit = null, ?callable $usage = null): self
    {
        if ($usage === null) {
            // memory freed earlier in the request (Matomo's own archivers) stays with PHP until it is given back: it is
            // free for the day's rows, so it must not shrink the budget (a host may disable the function: then the
            // budget counts that memory as used, stricter but safe)
            if (function_exists('gc_mem_caches')) {
                gc_mem_caches();
            }
            $usage = static fn (): int => memory_get_usage(true);
        }
        $start = $usage();
        $bytes = $settings->memoryMb * self::MB;
        $limit = self::parseLimit($phpLimit ?? (string) ini_get('memory_limit'));
        if ($limit !== null) {
            $bytes = min($bytes, (int) (max(0, $limit - $start) * self::HEADROOM));
        }
        return new self($bytes, $start, $usage);
    }

    /**
     * The memory adding up one exploration's week, month, year or range may take: 70 % of what PHP's memory_limit leaves
     * after freed memory went back; null without a limit (memory_limit = -1: PHP cannot run out, nothing to check).
     */
    public static function forPeriod(PhpMemory $php): ?self
    {
        $php->freeCaches();
        $start = $php->usage();
        $limit = self::parseLimit($php->limit());
        if ($limit === null) {
            return null;
        }
        return new self((int) (max(0, $limit - $start) * self::PERIOD_SHARE), $start, $php->usage(...));
    }

    /** The memory a sum may take that is added up in the request of a report. */
    public static function forRequest(PhpMemory $php, ArchiveSettings $settings): self
    {
        $php->freeCaches();
        $start = $php->usage();
        $bytes = $settings->memoryMb * self::MB;
        $limit = self::parseLimit($php->limit());
        if ($limit !== null) {
            $bytes = min($bytes, (int) (max(0, $limit - $start) * self::PERIOD_SHARE));
        }
        return new self($bytes, $start, $php->usage(...), "archive_memory_mb and PHP's memory_limit leave for it", $limit === null || $start <= $limit / 2);
    }

    /** refuses adding up a period once the memory taken since the start passes the budget (forPeriod, forRequest) */
    public function checkSum(): void
    {
        if (($this->usage)() - $this->start > $this->bytes) {
            throw new ArchiveMemoryLimit(sprintf(
                'adding up the period needs more than the %d MB %s',
                intdiv(max(0, $this->bytes), self::MB),
                $this->source
            ));
        }
    }

    /** refuses unpacking a cached sum of so many bytes where it takes more than the budget (forRequest) */
    public function checkUnpacking(int $bytes): void
    {
        $this->fits((int) ($bytes * self::UNPACKING));
    }

    /** PHP's memory_limit in bytes ("768M", "1G", "512k", bytes); null: no limit (-1) or none readable */
    public static function parseLimit(string $value): ?int
    {
        if (preg_match('/^(\d+)\s*([kmg]?)$/i', trim($value), $m) !== 1 || (int) $m[1] <= 0) {
            return null;
        }
        $factor = ['' => 1, 'k' => 1024, 'm' => self::MB, 'g' => 1024 * self::MB][strtolower($m[2])];
        return (int) $m[1] * $factor;
    }

    /**
     * The memory one stored row takes while a day is built, with $values entries per row (stored columns, keys, level):
     * the query's row and Matomo's row together, as measured (PHP 8.3: 2.4 KB for up to 8 entries, 4.6 KB
     * for 17 to 32, 7.5 KB for 33 to 64; PHP sizes its tables in powers of two), and a quarter more for long texts.
     */
    public static function bytesPerRow(int $values): int
    {
        $slots = 8;
        while ($slots < $values) {
            $slots *= 2;
        }
        return (int) ceil(1.25 * (1700 + 90 * $slots));
    }

    /**
     * The most rows each of a day's $queries may return so that all of them fit together; at most Matomo's day limit
     * (ArchiveRun::MAX_DAY_COMBINATIONS), 0 when not even MIN_ROWS fit (the day is refused).
     */
    public function rowsCap(int $queries, int $values): int
    {
        $cap = min(ArchiveRun::MAX_DAY_COMBINATIONS, intdiv(max(0, $this->bytes), max(1, $queries) * self::bytesPerRow($values)));
        return $cap < self::MIN_ROWS ? 0 : $cap;
    }

    /** the row limit of rowsCap(); refuses the day when not even MIN_ROWS per query fit */
    public function requireRows(int $queries, int $values): int
    {
        $rows = $this->rowsCap($queries, $values);
        if ($rows === 0) {
            throw new ArchiveMemoryLimit(sprintf(
                'fewer than %d rows per query fit in archive_memory_mb or PHP\'s memory_limit (%d MB)',
                self::MIN_ROWS,
                intdiv(max(0, $this->bytes), self::MB)
            ));
        }
        return $rows;
    }

    /**
     * Before Matomo's rows are built from the $heldRows query rows: they take about as much again as the query rows
     * (half of bytesPerRow, as measured), so that share is checked too, and what the index of the spellings of
     * $spelledRows upper rows takes meanwhile (DayTree::mostSpelledRows).
     */
    public function checkBuild(int $heldRows, int $values, int $spelledRows = 0): void
    {
        $this->fits(intdiv($heldRows + 1, 2) * self::bytesPerRow($values) + $spelledRows * Spellings::BYTES_PER_PATH);
    }

    /** refuses the day when what this day holds now plus the next query's rows would not fit */
    public function check(int $nextRows, int $values): void
    {
        $this->fits($nextRows * self::bytesPerRow($values));
    }

    private function fits(int $needed): void
    {
        $used = ($this->usage)() - $this->start;
        if ($used + $needed > $this->bytes) {
            throw new ArchiveMemoryLimit(sprintf(
                'needs about %d MB, more than archive_memory_mb or PHP\'s memory_limit leave (%d MB)',
                (int) ceil(($used + $needed) / self::MB),
                intdiv(max(0, $this->bytes), self::MB)
            ));
        }
    }
}
