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
 * Picks the best combinations of an archived exploration while its stored tables pass by one at a time (a table before
 * its sub tables, as Matomo numbers them): a wide exploration of a large website has hundreds of thousands of stored
 * rows, which would need gigabytes as loaded tables, while a report shows a few thousand at most.
 */
final class StoredCombinations
{
    /**
     * @param iterable<array{name: string, value: string}> $blobs the stored tables of one period (Archive::querySingleBlob)
     * @param int $levels the level of a combination (the number of row dimensions); deeper tables (a pivot) are not read
     * @param callable(StoredRow): (int|float|string|null) $value what the combinations are sorted by
     * @param (callable(StoredRow): bool)|null $passes a condition a combination must meet
     * @param (callable(StoredRow): (int|float))|null $bound for a descending sort: no combination below this upper row
     *                                                       has a higher value; its tables are skipped once enough
     *                                                       better ones are found
     * @param (callable(): void)|null $check called after each table read (may throw to end it)
     * @param (callable(list<StoredRow>): list<StoredRow>)|null $first picks the first-level rows to follow
     * @param bool $withShort whether an upper row that the archive holds without a next level counts as a combination
     * @return array{rows: list<StoredRow>, others: StoredRow|null, cut: bool} the best combinations in their order (equal
     *         ones as stored), the first level's "Others" row, and whether there were more combinations than asked for
     */
    public static function best(iterable $blobs, string $name, int $levels, callable $value, bool $descending, int $keep, ?callable $passes = null, ?callable $bound = null, ?callable $check = null, ?callable $first = null, bool $withShort = false): array
    {
        $parents = [];
        $others = null;
        $found = [];
        $worst = null;
        $prefix = $name . '_';
        $more = false;
        $cut = static function (array $found) use ($descending, $keep, &$more): array {
            // tables are skipped only after a cut, so this knows of every combination that is left out
            $more = $more || count($found) > $keep;
            usort($found, static fn (array $a, array $b): int => $descending ? self::compare($b[0], $a[0]) : self::compare($a[0], $b[0]));
            return array_slice($found, 0, $keep);
        };
        foreach ($blobs as $blob) {
            $parent = null;
            if ($blob['name'] !== $name) {
                $id = substr((string) $blob['name'], strlen($prefix));
                $parent = str_starts_with((string) $blob['name'], $prefix) && ctype_digit($id) ? ($parents[(int) $id] ?? null) : null;
                if ($parent === null) {
                    // a row that was cut off, not followed, or a level below the combinations
                    continue;
                }
                unset($parents[(int) $id]);
                if ($bound !== null && $descending && $worst !== null && $bound($parent) <= $worst) {
                    continue;
                }
            }
            $rows = self::rows((string) $blob['value'], $parent, $others);
            if ($parent === null && $first !== null) {
                $rows = $first($rows);
            }
            foreach ($rows as $row) {
                if ($row->level < $levels && $row->idSubtable > 0) {
                    $parents[$row->idSubtable] = $row;
                } elseif (($row->level === $levels || $withShort) && ($passes === null || $passes($row))) {
                    $found[] = [$value($row), $row];
                }
            }
            if (count($found) >= 2 * $keep) {
                $found = $cut($found);
                $worst = $found[$keep - 1][0];
            }
            if ($check !== null) {
                $check();
            }
        }
        $rows = array_column($cut($found), 1);
        return ['rows' => $rows, 'others' => $others, 'cut' => $more];
    }

    /**
     * The rows of one stored table; its "Others" row goes to the parent, the first level's into $rootOthers.
     *
     * @return list<StoredRow>
     */
    public static function rows(string $value, ?StoredRow $parent, ?StoredRow &$rootOthers = null): array
    {
        $stored = DataTable::fromSerializedArray($value);
        $rows = self::rowsOf($stored, $parent, $rootOthers);
        Common::destroy($stored);
        return $rows;
    }

    /**
     * The rows of a stored table that is loaded already.
     *
     * @return list<StoredRow>
     */
    public static function rowsOf(DataTable $stored, ?StoredRow $parent, ?StoredRow &$rootOthers = null): array
    {
        $rows = [];
        foreach ($stored->getRows() as $row) {
            $columns = $row->getColumns();
            $label = (string) ($columns['label'] ?? '');
            $level = $parent !== null ? $parent->level + 1 : 1;
            unset($columns['label'], $columns[DayTree::LEVEL]);
            if ($label === (string) DataTable::LABEL_SUMMARY_ROW) {
                $others = new StoredRow($parent, $level, $label, null, $columns, 0);
                if ($parent !== null) {
                    $parent->others = $others;
                } else {
                    $rootOthers = $others;
                }
                continue;
            }
            $raw = $row->getMetadata(DayTree::RAW);
            $rows[] = new StoredRow($parent, $level, $label, is_string($raw) ? $raw : DayTree::raw($label), $columns, abs((int) $row->getIdSubDataTable()));
        }
        return $rows;
    }

    /** numbers by value, texts in natural order without case, a missing value last in descending order */
    public static function compare(int|float|string|null $a, int|float|string|null $b): int
    {
        if ($a === null || $b === null) {
            return ($a !== null) <=> ($b !== null);
        }
        return is_string($a) || is_string($b) ? strnatcasecmp((string) $a, (string) $b) : $a <=> $b;
    }
}
