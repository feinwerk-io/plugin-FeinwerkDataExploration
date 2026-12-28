<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\DataTable;

/**
 * Where a reader takes an exploration's stored tables from: Matomo's archive of the period, which Matomo builds first
 * where it is missing and may be built.
 */
class ArchivedRecords
{
    /** A record's table of the period, or one of its sub tables by Matomo's number of it; null without one. */
    public function table(int $idSite, string $period, string $date, string $segment, string $name, ?int $idSubtable = null): ?DataTable
    {
        $table = Archive::build($idSite, $period, $date, $segment)->getDataTable($name, $idSubtable);
        return $table instanceof DataTable ? $table : null;
    }

    /**
     * A record's stored tables of the period, a table before its sub tables, one at a time where Matomo can read them
     * so; else from the whole record.
     *
     * @return iterable<array{name: string, value: string}>
     */
    public function tables(int $idSite, string $period, string $date, string $segment, string $name): iterable
    {
        yield from self::tablesOf(Archive::build($idSite, $period, $date, $segment), $name);
    }

    /**
     * @param Archive\ArchiveQuery $archive of one website and period
     * @return iterable<array{name: string, value: string}>
     */
    protected static function tablesOf(Archive\ArchiveQuery $archive, string $name): iterable
    {
        if (method_exists($archive, 'querySingleBlob')) {
            yield from $archive->querySingleBlob($name);
            return;
        }
        $tables = $archive->getDataTableExpanded($name, null, null, false)->getSerialized();
        ksort($tables);
        foreach ($tables as $id => $value) {
            yield ['name' => $id === 0 ? $name : $name . '_' . $id, 'value' => $value];
        }
    }
}
