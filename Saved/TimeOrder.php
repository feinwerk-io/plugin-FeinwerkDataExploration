<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Common;
use Piwik\Config;
use Piwik\DataTable;
use Piwik\DataTable\Row;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;

/**
 * Hours and weekdays sorted by their label run in the order of time. Matomo's own sorting compares the words: "1 PM"
 * comes before "2 AM" for users with a 12-hour clock, and Friday before Monday. Days are named 2026-12-08 in a report, so
 * their words are in order.
 */
final class TimeOrder
{
    /** the stored values in the order of time */
    private const VALUES = ['hour' => [0, 23], 'weekday' => [1, 7]];

    /** the report is asked for sorted by its label: done here, and Matomo's sorting left out */
    public static function asRequested(DataTable\DataTableInterface $tables, ExplorationDefinition $definition, DimensionCatalog $dimensions, int $idSite): void
    {
        if (Common::getRequestVar('filter_sort_column', '', 'string') !== 'label') {
            return;
        }
        $ascending = strtolower(Common::getRequestVar('filter_sort_order', 'desc', 'string')) === 'asc';
        $ids = $definition->dimensionIds;
        if ($definition->pivot !== null) {
            $ids[] = $definition->pivot['dimension'];
        }
        $tables->filter(static function (DataTable $table) use ($ids, $dimensions, $idSite, $ascending): void {
            $id = $ids[max(1, (int) $table->getMetadata(SavedReportTable::LEVEL)) - 1] ?? '';
            if (isset(self::VALUES[$id]) && self::sort($table, $dimensions->get($idSite, $id), $idSite, $ascending)) {
                self::without($table, 'Sort');
            }
        });
    }

    /**
     * Matomo's e-mails show the first 23 rows of a report and add up the rest: of a table by date that would be the
     * newest days of a month. It has a row for each day there too. Whoever asks for that wants the whole report, so the
     * 100 rows to which Matomo limits a request in the browser on its own ("Send now", a picture) do not apply either: they
     * would cut a year in May. A limit somebody chose holds.
     */
    public static function withEveryDay(DataTable\DataTableInterface $tables, ExplorationDefinition $definition): void
    {
        if (!ExplorationDefinition::listsEveryDay($definition->dimensionIds)) {
            return;
        }
        $filters = ['Truncate'];
        if (Common::getRequestVar('filter_truncate', 0, 'int') > 0
            && Common::getRequestVar('filter_limit', 0, 'int') === (int) (Config::getInstance()->General['API_datatable_default_limit'] ?? 0)) {
            $filters[] = 'Limit';
        }
        $tables->filter(static fn (DataTable $table) => self::without($table, ...$filters));
    }

    /** leaves some of Matomo's generic filters out for a table */
    private static function without(DataTable $table, string ...$filters): void
    {
        $disabled = $table->getMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME) ?: [];
        $table->setMetadata(DataTable::GENERIC_FILTERS_TO_DISABLE_METADATA_NAME, array_merge($disabled, $filters));
    }

    /** @return bool whether the dimension is one whose labels are sorted here; the row "Others" stays the last */
    public static function sort(DataTable $table, ?DimensionDefinition $dimension, int $idSite, bool $ascending): bool
    {
        if ($dimension === null || !isset(self::VALUES[$dimension->id])) {
            return false;
        }
        $places = [];
        foreach (range(...self::VALUES[$dimension->id]) as $place => $value) {
            $places[$dimension->formatLabel((string) $value, $idSite)] = $ascending ? $place : -$place;
        }
        $place = static fn (Row $row): int => $places[(string) $row->getColumn('label')] ?? PHP_INT_MAX;
        $table->sort(static fn (Row $a, Row $b): int => $place($a) <=> $place($b), 'label');
        return true;
    }
}
