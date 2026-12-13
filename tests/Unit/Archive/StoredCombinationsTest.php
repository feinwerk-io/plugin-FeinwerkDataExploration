<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Archive;

use PHPUnit\Framework\TestCase;
use Piwik\DataTable;
use Piwik\DataTable\Row;
use Piwik\Plugins\FeinwerkDataExploration\Archive\DayTree;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredCombinations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\StoredRow;

/**
 * The best combinations of an archived tree, picked table by table from what Matomo stored.
 *
 * @group FeinwerkDataExploration
 * @group FeinwerkDataExploration_Unit
 * @group Plugins
 */
class StoredCombinationsTest extends TestCase
{
    /** a tree of three levels whose rows hold at least as many visits as each row below them */
    private static function tree(int $seed): DataTable
    {
        mt_srand($seed);
        $root = new DataTable();
        for ($a = 0; $a < 30; $a++) {
            $visits = mt_rand(1, 2000);
            $first = self::row("a$a", 1, $visits);
            $second = new DataTable();
            for ($b = 0, $n = mt_rand(0, 12); $b < $n; $b++) {
                $inner = mt_rand(1, $visits);
                $row = self::row("b$b", 2, $inner);
                $third = new DataTable();
                for ($c = 0, $m = mt_rand(1, 4); $c < $m; $c++) {
                    $third->addRow(self::row("c$c", 3, mt_rand(1, $inner)));
                }
                $third->addSummaryRow(self::row(DataTable::LABEL_SUMMARY_ROW, 3, 1));
                $row->setSubtable($third);
                $second->addRow($row);
            }
            if ($second->getRowsCount() > 0) {
                $first->setSubtable($second);
            }
            $root->addRow($first);
        }
        return $root;
    }

    private static function row(string|int $label, int $level, int $visits): Row
    {
        return new Row([Row::COLUMNS => ['label' => $label, DayTree::LEVEL => $level, 'nb_visits' => $visits],
            Row::METADATA => [DayTree::RAW => is_int($label) ? null : strtoupper($label)]]);
    }

    /** the stored tables as Matomo answers them: the record's own table, then each sub table by its id */
    private static function blobs(DataTable $tree): array
    {
        $blobs = [];
        $serialized = $tree->getSerialized();
        ksort($serialized);
        foreach ($serialized as $id => $value) {
            $blobs[] = ['name' => $id === 0 ? 'Rec' : 'Rec_' . $id, 'value' => $value];
        }
        return $blobs;
    }

    private static function paths(array $rows): array
    {
        return array_map(static fn (StoredRow $row): string => implode('/', $row->path()) . '=' . $row->columns['nb_visits'], $rows);
    }

    /** @return list<array{0: string, 1: int}> every combination, in the tree's order */
    private static function all(DataTable $tree): array
    {
        $all = [];
        foreach ($tree->getRowsWithoutSummaryRow() as $a) {
            $one = strtoupper((string) $a->getColumn('label'));
            if (!$a->getSubtable()) {
                continue;
            }
            foreach ($a->getSubtable()->getRowsWithoutSummaryRow() as $b) {
                foreach ($b->getSubtable()->getRowsWithoutSummaryRow() as $c) {
                    $all[] = [$one . '/' . strtoupper($b->getColumn('label') . '/' . $c->getColumn('label')), (int) $c->getColumn('nb_visits')];
                }
            }
        }
        return $all;
    }

    public function testTheBestCombinationsAreThoseOfTheWholeTree(): void
    {
        foreach ([3, 17, 99] as $seed) {
            $tree = self::tree($seed);
            $all = self::all($tree);
            usort($all, static fn (array $a, array $b): int => $b[1] <=> $a[1]);
            foreach ([1, 7, 40, 100000] as $keep) {
                $expected = array_map(static fn (array $c): string => $c[0] . '=' . $c[1], array_slice($all, 0, $keep));
                $visits = static fn (StoredRow $row): int => (int) $row->columns['nb_visits'];
                foreach ([null, $visits] as $bound) {
                    $found = StoredCombinations::best(self::blobs($tree), 'Rec', 3, $visits, true, $keep, null, $bound);
                    $this->assertSame($expected, self::paths($found['rows']), "seed $seed, $keep rows");
                }
            }
        }
    }

    public function testAscendingByAnotherValueAndWithACondition(): void
    {
        $tree = self::tree(5);
        $all = array_filter(self::all($tree), static fn (array $c): bool => $c[1] > 50);
        usort($all, static fn (array $a, array $b): int => $a[1] <=> $b[1]);
        $found = StoredCombinations::best(
            self::blobs($tree),
            'Rec',
            3,
            static fn (StoredRow $row): int => (int) $row->columns['nb_visits'],
            false,
            25,
            static fn (StoredRow $row): bool => $row->columns['nb_visits'] > 50
        );
        $this->assertSame(array_map(static fn (array $c): string => $c[0] . '=' . $c[1], array_slice($all, 0, 25)), self::paths($found['rows']));
    }

    /** with a bound by the upper row's value, sub tables that cannot hold a better combination are not read */
    public function testSubTablesThatCannotMatterAreSkipped(): void
    {
        $tree = new DataTable();
        foreach ([1000, 900, 5, 4, 3] as $i => $visits) {
            $row = self::row("a$i", 1, $visits);
            $sub = new DataTable();
            foreach ([0, 1, 2] as $n) {
                $sub->addRow(self::row("b$n", 2, max(1, $visits - 100 * ($n + 1))));
            }
            $row->setSubtable($sub);
            $tree->addRow($row);
        }
        $blobs = self::blobs($tree);
        foreach ($blobs as $i => $blob) {
            if ($i >= 3) {
                $blobs[$i]['value'] = 'never unserialized';
            }
        }
        $visits = static fn (StoredRow $row): int => (int) $row->columns['nb_visits'];
        $found = StoredCombinations::best($blobs, 'Rec', 2, $visits, true, 3, null, $visits);
        $this->assertSame(['A0/B0=900', 'A0/B1=800', 'A1/B0=800'], self::paths($found['rows']));
    }

    /** rows whose next level was not kept count as combinations where asked, within the same limit */
    public function testRowsWithoutANextLevel(): void
    {
        $tree = self::tree(17);
        $visits = static fn (StoredRow $row): int => (int) $row->columns['nb_visits'];
        $without = array_filter($tree->getRowsWithoutSummaryRow(), static fn (Row $row): bool => !$row->getSubtable());
        $this->assertNotEmpty($without);
        $short = static fn (array $rows): array => array_values(array_filter($rows, static fn (StoredRow $row): bool => $row->level < 3));
        $plain = StoredCombinations::best(self::blobs($tree), 'Rec', 3, $visits, true, 100000);
        $this->assertSame([], $short($plain['rows']));
        $all = StoredCombinations::best(self::blobs($tree), 'Rec', 3, $visits, true, 100000, null, null, null, null, true);
        $this->assertCount(count($without), $short($all['rows']));
        $this->assertCount(count($plain['rows']) + count($without), $all['rows']);
        $this->assertCount(50, StoredCombinations::best(self::blobs($tree), 'Rec', 3, $visits, true, 50, null, null, null, null, true)['rows']);
    }

    public function testUpperRowsKeepTheirOthers(): void
    {
        $tree = self::tree(17);
        $found = StoredCombinations::best(self::blobs($tree), 'Rec', 3, static fn (StoredRow $row): int => (int) $row->columns['nb_visits'], true, 100000);
        $leaf = $found['rows'][0];
        $this->assertInstanceOf(StoredRow::class, $leaf->parent->others);
        $this->assertSame(1, $leaf->parent->others->columns['nb_visits']);
    }

    public function testACheckCanEndTheRead(): void
    {
        $this->expectException(\RuntimeException::class);
        StoredCombinations::best(self::blobs(self::tree(3)), 'Rec', 3, static fn (): int => 0, true, 10, null, null, static function (): void {
            throw new \RuntimeException('too long');
        });
    }
}
