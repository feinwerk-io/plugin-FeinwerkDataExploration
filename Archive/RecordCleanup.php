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
use Piwik\Plugins\SitesManager\Model as SitesModel;

/**
 * Removes the archive records no saved exploration reads any more: an older version's or a deleted
 * exploration's, and in a segment's archives those of an exploration whose users did not choose segments (any more),
 * while the instance leaves them the choice; never a current record, never another plugin's. Per archive table and website it takes the website's
 * archive ids (Matomo's index on idsite) in chunks and deletes only the plugin's saved-exploration names among them
 * whose record is not current (a record's sub table rows "<name>_chunk_X_Y" belong to it), at most $maxRows rows per
 * run. Weekly in command line runs (Tasks::archiveCleanup), never in a web request.
 */
final class RecordCleanup
{
    private bool $stopped = false;

    private const NAME_PATTERN = 'FeinwerkDataExploration\\_saved%';
    private const CHUNK = 1000;

    /** the record a row belongs to: its name without Matomo's sub table suffix "_chunk_X_Y" */
    /** whether the last run stopped at its deadline before every website was scanned */
    public function stoppedEarly(): bool
    {
        return $this->stopped;
    }

    public static function recordOf(string $name): string
    {
        return (string) preg_replace('/_chunk_\d+_\d+$/', '', $name);
    }

    /**
     * @param list<ArchivedExploration> $current every archived exploration (their records are kept)
     * @param list<int> $keepAll explorations whose every record stays (they exist but do not resolve for now)
     * @param list<int>|null $idSites the websites to scan (null: every website)
     * @param float|null $until a deadline (microtime): the run stops before the next website once it has passed, and
     *                          stoppedEarly() says so; null for none
     * @return int the rows deleted
     */
    public function run(array $current, int $maxRows = 10000, array $keepAll = [], ?array $idSites = null, ?ArchiveSettings $settings = null, ?float $until = null): int
    {
        $this->stopped = false;
        $settings ??= ArchiveSettings::fromConfig();
        $idSites ??= array_map('intval', (new SitesModel())->getSitesId());
        $keepAll = array_flip(array_map('intval', $keepAll));
        // per website, the records of its archives without a segment (0) and with one (1)
        $keep = [];
        foreach ($current as $exploration) {
            foreach ([$exploration->recordName(), $exploration->markerName(), $exploration->incompleteRawName(), $exploration->pivotTotalsName(), $exploration->memoryRefusedName()] as $name) {
                $keep[$exploration->idSite][0][] = $name;
                // switched off for the instance (archive_segments = 0): their history may be gone for good, it stays
                if ($exploration->archiveSegments || $settings->segments !== ArchiveSettings::SEGMENTS_CHOSEN) {
                    $keep[$exploration->idSite][1][] = $name;
                }
            }
        }
        $blobTables = array_flip(ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::BLOB_TABLE));
        $deleted = 0;
        foreach (ArchiveTableCreator::getTablesArchivesInstalled(ArchiveTableCreator::NUMERIC_TABLE) as $numericTable) {
            $blobTable = str_replace('archive_numeric_', 'archive_blob_', $numericTable);
            $tables = isset($blobTables[$blobTable]) ? [$numericTable, $blobTable] : [$numericTable];
            foreach ($idSites as $idSite) {
                if ($until !== null && microtime(true) >= $until) {
                    $this->stopped = true;
                    return $deleted;
                }
                $ids = [[], []];
                foreach (Db::fetchAll('SELECT idarchive, name FROM ' . $numericTable . " WHERE idsite = ? AND name LIKE 'done%'", [(int) $idSite]) as $row) {
                    // "done" or "done.<plugin>", with the segment's hash after "done" for a segment
                    $ids[preg_match('/^done[0-9a-f]{32}/', (string) $row['name'])][] = (int) $row['idarchive'];
                }
                foreach ($ids as $segmented => $archives) {
                    $kept = array_flip($keep[(int) $idSite][$segmented] ?? []);
                    foreach (array_chunk($archives, self::CHUNK) as $chunk) {
                        foreach ($tables as $table) {
                            if ($maxRows - $deleted <= 0) {
                                return $deleted;
                            }
                            $deleted += $this->deleteFrom($table, implode(', ', $chunk), $kept, $keepAll, $maxRows - $deleted);
                        }
                    }
                }
            }
        }
        return $deleted;
    }

    /**
     * Deletes the saved explorations' records among these archives that are not kept, at most $limit rows.
     *
     * @param string $in archive ids, comma separated
     * @param array<string, int> $kept record names that stay
     * @param array<int, int> $keepAll explorations whose every record stays
     */
    private function deleteFrom(string $table, string $in, array $kept, array $keepAll, int $limit): int
    {
        // Matomo keeps a record's sub tables in "<name>_chunk_X_Y" rows: decided by the record they belong to
        $gone = [];
        foreach (Db::fetchAll('SELECT DISTINCT name FROM ' . $table . ' WHERE idarchive IN (' . $in . ') AND name LIKE ?', [self::NAME_PATTERN]) as $row) {
            $name = (string) $row['name'];
            if (isset($kept[self::recordOf($name)])) {
                continue;
            }
            if (preg_match('/^FeinwerkDataExploration_saved(\d+)_/', $name, $m) === 1 && isset($keepAll[(int) $m[1]])) {
                continue;
            }
            $gone[] = $name;
        }
        if ($gone === []) {
            return 0;
        }
        $sql = 'DELETE FROM ' . $table . ' WHERE idarchive IN (' . $in . ') AND name IN ('
            . implode(', ', array_fill(0, count($gone), '?')) . ') LIMIT ' . $limit;
        return Db::query($sql, $gone)->rowCount();
    }
}
