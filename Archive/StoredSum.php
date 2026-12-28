<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Common;
use Piwik\DataTable;
use Piwik\DataTable\Row;

/**
 * Adds up a record's stored tables of several periods, as Matomo's own aggregation does.
 */
final class StoredSum
{
    /**
     * The sum of the stored tables of a record, read one at a time as Matomo's own aggregation reads them: each
     * sub-period's tables together, a table before its sub tables (Matomo numbers sub tables depth first). Of the
     * record's tables only the sum and the one being added are kept (besides the database's result and the current
     * chunk of stored sub tables, as in Matomo's own aggregation): loading every sub-period's whole record at once
     * needed gigabytes for a wide exploration on a large website.
     *
     * @param iterable<array{idsite: int|string, name: string, date1: string, date2: string, value: string}> $blobs
     * @param (callable(): void)|null $check called after each table added (throws when the sum grows too large)
     */
    public static function of(iterable $blobs, string $name, array $ops, ?callable $check = null): DataTable
    {
        $sum = new DataTable();
        $sum->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
        // the row of the sum each stored sub table adds into, per website and sub-period (each archive numbers its own);
        // a sub-period's tables come together, so only those of the current start day are kept
        $parents = [];
        $start = null;
        $prefix = $name . '_';
        foreach ($blobs as $blob) {
            if ($blob['date1'] !== $start) {
                $parents = [];
                $start = $blob['date1'];
            }
            $key = $blob['idsite'] . '|' . $blob['date1'] . ',' . $blob['date2'];
            $into = $sum;
            if ($blob['name'] !== $name) {
                $id = substr((string) $blob['name'], strlen($prefix));
                $parent = str_starts_with((string) $blob['name'], $prefix) && ctype_digit($id) ? ($parents[$key][(int) $id] ?? null) : null;
                if (!$parent instanceof Row) {
                    // a sub table whose row was not stored (cut off before) adds nothing, as in Matomo's aggregation
                    continue;
                }
                $into = $parent->getSubtable();
                if (!$into instanceof DataTable) {
                    $into = new DataTable();
                    $parent->setSubtable($into);
                }
                $into->setMetadata(DataTable::COLUMN_AGGREGATION_OPS_METADATA_NAME, $ops);
            }
            $stored = DataTable::fromSerializedArray($blob['value']);
            $into->addDataTable($stored);
            foreach ($stored->getRows() as $row) {
                $idSubtable = (int) $row->getIdSubDataTable();
                if ($idSubtable !== 0) {
                    $added = $into->getRowFromLabel($row->getColumn('label'));
                    if ($added instanceof Row) {
                        $parents[$key][abs($idSubtable)] = $added;
                    }
                }
            }
            Common::destroy($stored);
            if ($check !== null) {
                $check();
            }
        }
        return $sum;
    }
}
