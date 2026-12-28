<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Cache;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ResultCache;

/**
 * The sums of kept days (KeptRecords) in Matomo's cache, for as long as a live result of a past period is kept: a report,
 * its opened rows, its flat view and the Explorations page ask for the same sum in requests of their own. The key names the
 * archives a sum was made of (KeptPeriod::stamp), so a sum is never older than they are. A sum that takes more than
 * MAX_BYTES compressed is not kept, and every request adds it up again: Matomo's file cache is PHP code, which the server
 * may hold in memory for all requests. 1,000 rows with 100 rows below each take 1.5 MB with two stored columns and 3 MB
 * with seven. Most sums above the limit are refused before, for the memory they take (MemoryBudget::forRequest); a refusal is
 * remembered too, for a quarter of an hour and only as long as the memory limits stay the same. A sum may have been made with
 * more memory than the request that reads it has: its size stands beside it.
 */
final class KeptSums
{
    public const MAX_BYTES = 4 * 1048576;
    private const TTL_REFUSED = 900;

    public function __construct(private readonly int $maxBytes = self::MAX_BYTES)
    {
    }

    /** @param array{0: int, 1: int} $rows how many rows the first table and the ones below it keep */
    public static function key(string $stamp, string $name, array $rows): string
    {
        return 'fwde_keptsum_' . sha1((string) json_encode([$stamp, $name, $rows]));
    }

    /**
     * @param (callable(int): void)|null $check called with the bytes the tables take, before they are unpacked: it throws where
     *                                          they do not fit
     * @return array<int, string>|null
     */
    public function fetch(string $key, ?callable $check = null): ?array
    {
        $entry = Cache::getLazyCache()->fetch($key);
        if (!is_array($entry) || !is_string($entry['tables'] ?? null) || !is_int($entry['bytes'] ?? null)) {
            return null;
        }
        if ($check !== null) {
            $check($entry['bytes']);
        }
        $tables = $entry['tables'];
        if (!empty($entry['gz'])) {
            $tables = function_exists('gzuncompress') ? @gzuncompress($tables) : false;
        }
        $tables = is_string($tables) ? @unserialize($tables, ['allowed_classes' => false]) : false;
        return is_array($tables) ? $tables : null;
    }

    /** @param string $limits the memory limits under which adding up the sum was refused */
    public function refuse(string $key, string $limits): void
    {
        Cache::getLazyCache()->save($key, ['refused' => $limits], self::TTL_REFUSED);
    }

    public function isRefused(string $key, string $limits): bool
    {
        $entry = Cache::getLazyCache()->fetch($key);
        return is_array($entry) && ($entry['refused'] ?? null) === $limits;
    }

    /**
     * @param array<int, string> $tables
     * @return bool whether it is kept
     */
    public function save(string $key, array $tables): bool
    {
        $text = serialize($tables);
        $entry = ['gz' => false, 'bytes' => strlen($text), 'tables' => $text];
        if (function_exists('gzcompress')) {
            $compressed = gzcompress($text);
            $entry = $compressed === false ? $entry : ['gz' => true, 'tables' => $compressed] + $entry;
        }
        if (strlen($entry['tables']) > $this->maxBytes) {
            return false;
        }
        Cache::getLazyCache()->save($key, $entry, (new ResultCache())->ttl(false));
        return true;
    }
}
