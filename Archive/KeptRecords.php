<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\DataTable\Manager;
use Piwik\Period;
use Piwik\Segment;

/**
 * The stored tables of a period's kept days. Matomo builds nothing for them any more, so they are only read: the period's
 * own sum as Matomo stored it, or, for a period it never added up (a date range nobody opened before) or whose sum lacks
 * days, its parts added up in the request as Matomo would, cut to the same number of rows. No archive is written for it;
 * the sum stays in the plugin's cache for a while (KeptSums), as a long period takes seconds. It takes no more memory than
 * MemoryBudget::forRequest() allows.
 */
final class KeptRecords extends ArchivedRecords
{
    /**
     * the sums of the period read last, by record and sub table, null for one that was refused: a report asks for its table
     * several times
     * @var array{0: KeptPeriod, 1: array<string, array<int, string>|null>}|null
     */
    private static ?array $sums = null;

    public function __construct(private readonly KeptPeriod $kept)
    {
    }

    /** @throws ArchiveMemoryLimit when the parts are too large to add up */
    public function table(int $idSite, string $period, string $date, string $segment, string $name, ?int $idSubtable = null): ?DataTable
    {
        if (count($this->kept->parts) === 1) {
            $table = $this->archiveOf($this->kept->parts[0])->getDataTable($name, $idSubtable);
            return $table instanceof DataTable ? $table : null;
        }
        $stored = $this->sum($name)[(int) $idSubtable] ?? null;
        return $stored === null ? null : DataTable::fromSerializedArray($stored);
    }

    /** @throws ArchiveMemoryLimit when the parts are too large to add up */
    public function tables(int $idSite, string $period, string $date, string $segment, string $name): iterable
    {
        if (count($this->kept->parts) === 1) {
            yield from self::tablesOf($this->archiveOf($this->kept->parts[0]), $name);
            return;
        }
        foreach ($this->sum($name) as $id => $value) {
            yield ['name' => $id === 0 ? $name : $name . '_' . $id, 'value' => $value];
        }
    }

    /**
     * @return array<int, string> the record's tables as Matomo stores them: 0 the first one, a table before its sub tables
     * @throws ArchiveMemoryLimit when the parts are too large to add up
     */
    private function sum(string $name): array
    {
        if (self::$sums === null || self::$sums[0] !== $this->kept) {
            self::$sums = [$this->kept, []];
        }
        if (!array_key_exists($name, self::$sums[1])) {
            self::$sums[1][$name] = null;
            self::$sums[1][$name] = $this->cachedSum($name);
        }
        return self::$sums[1][$name] ?? throw new ArchiveMemoryLimit('adding up the period was refused in this request');
    }

    /**
     * @return array<int, string>
     * @throws ArchiveMemoryLimit when the parts are too large to add up, now or a short while ago, or their sum is too large
     *                            to be unpacked; that leaves the sum to requests with more memory
     */
    private function cachedSum(string $name): array
    {
        $settings = ArchiveSettings::fromConfig();
        $rows = [$name === $this->kept->exploration->pivotTotalsName() ? $settings->maxRowsSubtable : $this->kept->exploration->maxRows($settings), $settings->maxRowsSubtable];
        $cache = new KeptSums();
        $key = KeptSums::key($this->kept->stamp(), $name, $rows);
        $php = StaticContainer::get(PhpMemory::class);
        $tables = $cache->fetch($key, static fn (int $bytes) => MemoryBudget::forRequest($php, $settings)->checkUnpacking($bytes));
        if ($tables === null) {
            $limits = $php->limit() . ' ' . $settings->memoryMb;
            if ($cache->isRefused($key, $limits)) {
                throw new ArchiveMemoryLimit('adding up the period needed more memory than a request may use a short while ago');
            }
            $budget = MemoryBudget::forRequest($php, $settings);
            try {
                $tables = $this->addUp($name, $rows, $budget);
            } catch (ArchiveMemoryLimit $e) {
                // a request that was already full does not speak for the others
                if ($budget->hasRoom) {
                    $cache->refuse($key, $limits);
                }
                throw $e;
            }
            $cache->save($key, $tables);
        }
        return $tables;
    }

    /**
     * @param array{0: int, 1: int} $rows how many rows the first table and the ones below it keep
     * @return array<int, string>
     */
    private function addUp(string $name, array $rows, MemoryBudget $budget): array
    {
        $ops = StoredMetrics::aggregationOps($this->kept->exploration->definition->metricIds);
        $sortedBy = array_search('sum', $ops, true);
        $latestUsedTableId = Manager::getInstance()->getMostRecentTableId();
        try {
            $tables = StoredSum::of($this->partTables($name), $name, $ops + [DayTree::LEVEL => 'max'], $budget->checkSum(...))
                ->getSerialized($rows[0], $rows[1], $sortedBy === false ? null : $sortedBy);
        } finally {
            Manager::getInstance()->deleteAll($latestUsedTableId);
        }
        ksort($tables);
        return $tables;
    }

    /** @return iterable<array{idsite: int|string, name: string, date1: string, date2: string, value: string}> */
    private function partTables(string $name): iterable
    {
        foreach ($this->kept->parts as $part) {
            $of = ['idsite' => $this->kept->exploration->idSite, 'date1' => $part->getDateStart()->toString(), 'date2' => $part->getDateEnd()->toString()];
            foreach (self::tablesOf($this->archiveOf($part), $name) as $table) {
                yield $table + $of;
            }
        }
    }

    private function archiveOf(Period $part): Archive
    {
        $idSite = $this->kept->exploration->idSite;
        /** @var Archive $archive */
        $archive = Archive::factory(new Segment($this->kept->segment, [$idSite]), [$part], [$idSite]);
        $archive->forceFetchingWithoutLaunchingArchiving();
        return $archive;
    }
}
