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
 * chunks, so no blob table is read whole.
 */
final class RecordRename
{
    private const CHUNK = 500;

    /** @return int the rows renamed */
    public static function rename(int $idSite, string $from, string $to): int
    {
        if ($from === $to) {
            return 0;
        }
        $blobTables = array_flip(ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::BLOB_TABLE));
        $pattern = addcslashes($from . '_', '\\_%') . '%';
        $renamed = 0;
        foreach (ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE) as $numericTable) {
            $blobTable = str_replace('archive_numeric_', 'archive_blob_', $numericTable);
            $tables = isset($blobTables[$blobTable]) ? [$numericTable, $blobTable] : [$numericTable];
            $ids = array_values(array_unique(array_map(
                static fn (array $row): int => (int) $row['idarchive'],
                Db::fetchAll('SELECT idarchive FROM ' . $numericTable . " WHERE idsite = ? AND name LIKE 'done%'", [$idSite])
            )));
            foreach (array_chunk($ids, self::CHUNK) as $chunk) {
                foreach ($tables as $table) {
                    $renamed += Db::query(
                        'UPDATE ' . $table . ' SET name = CONCAT(?, SUBSTRING(name, ?)) WHERE idarchive IN (' . implode(', ', $chunk)
                        . ') AND (name = ? OR name LIKE ?)',
                        [$to, strlen($from) + 1, $from, $pattern]
                    )->rowCount();
                }
            }
        }
        return $renamed;
    }
}
