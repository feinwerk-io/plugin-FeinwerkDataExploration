<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\Db;

/**
 * Gives a saved exploration's archived records (the record, its markers "_days", "_rawshort", "_mem", "_pt" and the
 * "_chunk_" rows of its sub tables) another version's name, in every archive table of its website and for every
 * segment. Used when a change keeps what the exploration selects (its conditions stored as codes), so the archived days
 * stay valid and nothing is built again. As the weekly cleanup (RecordCleanup): the website's archive ids come from the
 * numeric tables' done flags (indexed by website), the rows are changed by archive id and name (the primary key), in
 * chunks, so no blob table is read whole. One object serves a run over many explorations: it reads a website's archive
 * ids once, afterwards only those of archives written since.
 */
final class RecordRename
{
    private const CHUNK = 500;

    /** @var array<int, array<string, list<int>>> archive ids by website and numeric table */
    private array $archives = [];

    /**
     * @param array<string, string> $names record names, from => to
     * @return int the rows renamed
     */
    public function rename(int $idSite, array $names): int
    {
        $names = array_filter($names, static fn (string $to, string $from): bool => $to !== $from, ARRAY_FILTER_USE_BOTH);
        if ($names === []) {
            return 0;
        }
        $blobTables = array_flip(ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::BLOB_TABLE));
        $renamed = 0;
        foreach (ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE) as $numericTable) {
            $blobTable = str_replace('archive_numeric_', 'archive_blob_', $numericTable);
            $tables = isset($blobTables[$blobTable]) ? [$numericTable, $blobTable] : [$numericTable];
            foreach (array_chunk($this->archivesIn($numericTable, $idSite), self::CHUNK) as $chunk) {
                foreach ($tables as $table) {
                    foreach ($names as $from => $to) {
                        $renamed += Db::query(
                            'UPDATE ' . $table . ' SET name = CONCAT(?, SUBSTRING(name, ?)) WHERE idarchive IN (' . implode(', ', $chunk)
                            . ') AND (name = ? OR name LIKE ?)',
                            [$to, strlen($from) + 1, $from, addcslashes($from . '_', '\\_%') . '%']
                        )->rowCount();
                    }
                }
            }
        }
        return $renamed;
    }

    /** @return list<int> the website's archives in the table: Matomo numbers a table's archives in the order it starts them */
    private function archivesIn(string $numericTable, int $idSite): array
    {
        $known = $this->archives[$idSite][$numericTable] ?? [];
        $new = Db::fetchAll(
            'SELECT DISTINCT idarchive FROM ' . $numericTable . " WHERE idsite = ? AND idarchive > ? AND name LIKE 'done%'",
            [$idSite, $known === [] ? 0 : max($known)]
        );
        foreach ($new as $row) {
            $known[] = (int) $row['idarchive'];
        }
        return $this->archives[$idSite][$numericTable] = $known;
    }
}
