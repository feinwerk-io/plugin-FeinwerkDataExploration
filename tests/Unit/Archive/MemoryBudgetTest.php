<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Archive;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveMemoryLimit;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveRun;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\MemoryBudget;

/**
 * The memory one exploration may use for one day while Matomo archives it (patch 6.3.1 / 5.7.1): running out of memory
 * is fatal in PHP and ends the day's archive for every plugin, so the day queries get a row limit that fits, and a day
 * that does not fit is refused before it can take the process down.
 */
class MemoryBudgetTest extends TestCase
{
    private const MB = 1048576;

    public function testParseLimit(): void
    {
        $this->assertSame(768 * self::MB, MemoryBudget::parseLimit('768M'));
        $this->assertSame(1024 * self::MB, MemoryBudget::parseLimit('1G'));
        $this->assertSame(512 * 1024, MemoryBudget::parseLimit('512k'));
        $this->assertSame(134217728, MemoryBudget::parseLimit('134217728'));
        $this->assertSame(128 * self::MB, MemoryBudget::parseLimit(' 128M '));
        foreach (['-1', '0', '', 'lots'] as $none) {
            $this->assertNull(MemoryBudget::parseLimit($none), $none);
        }
    }

    public function testBudgetIsTheSettingWithinWhatPhpHasLeft(): void
    {
        $settings = new ArchiveSettings(memoryMb: 512);
        // no PHP limit (memory_limit = -1): the setting alone
        $this->assertSame(512 * self::MB, MemoryBudget::forDay($settings, '-1', $this->usage(100))->bytes);
        // plenty left under 768 MB: the setting
        $this->assertSame(512 * self::MB, MemoryBudget::forDay($settings, '768M', $this->usage(100))->bytes);
        // little left: 80 % of what is left
        $this->assertSame((int) ((768 - 600) * self::MB * 0.8), MemoryBudget::forDay($settings, '768M', $this->usage(600))->bytes);
        // nothing left
        $this->assertSame(0, MemoryBudget::forDay($settings, '128M', $this->usage(200))->bytes);
    }

    public function testBytesPerRowFollowsPhpsTableSizes(): void
    {
        // measured 2026-11-29 (PHP 8.3, query rows plus Matomo's rows), with a quarter more for long texts
        $this->assertSame(3025, MemoryBudget::bytesPerRow(6));
        $this->assertSame(3025, MemoryBudget::bytesPerRow(8));
        $this->assertSame(3925, MemoryBudget::bytesPerRow(9));
        $this->assertSame(5725, MemoryBudget::bytesPerRow(23));
        $this->assertSame(9325, MemoryBudget::bytesPerRow(40));
    }

    public function testRowsCap(): void
    {
        $budget = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 512), '-1', $this->usage(0));
        // a narrow exploration keeps every combination Matomo's day query allowed before
        $this->assertSame(ArchiveRun::MAX_DAY_COMBINATIONS, $budget->rowsCap(2, 8));
        // three dimensions, a pivot and ten metrics (the measured worst case): five queries of wide rows
        $this->assertSame(intdiv(512 * self::MB, 5 * 5725), $budget->rowsCap(5, 23));
        // not even 1,000 rows per query fit: 0, the day is refused
        $small = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 2), '-1', $this->usage(0));
        $this->assertSame(0, $small->rowsCap(1, 8));
        // one query of 1,000 rows fits in 4 MB, two do not: refused, never a limit of one row
        $four = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 4), '-1', $this->usage(0));
        $this->assertSame(1386, $four->requireRows(1, 8));
        $this->expectException(ArchiveMemoryLimit::class);
        $four->requireRows(2, 8);
    }

    public function testCheckRefusesWhatWouldNotFit(): void
    {
        $now = 100 * self::MB;
        $budget = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 20), '-1', function () use (&$now): int {
            return $now;
        });
        $now = 110 * self::MB;
        $budget->check(1000, 8);
        $now = 118 * self::MB;
        try {
            $budget->check(1000, 8);
            $this->fail('expected a refusal');
        } catch (ArchiveMemoryLimit $e) {
            $this->assertStringContainsString('archive_memory_mb', $e->getMessage());
        }
    }

    /**
     * patch review 2026-11-29: memory PHP keeps after freeing it is free for the day's rows; the budget starts from what
     * is really in use (gc_mem_caches), not from the chunks PHP still holds
     */
    public function testFreedMemoryIsNotCountedAsUsed(): void
    {
        // what PHP holds before (a long test run leaves partly used chunks; only wholly freed ones go back)
        gc_mem_caches();
        $before = memory_get_usage(true);
        $rows = [];
        for ($i = 0; $i < 200000; $i++) {
            $rows[] = ['label' => 'row ' . $i, 'value' => (string) $i];
        }
        $this->assertGreaterThan($before + 40 * self::MB, memory_get_usage(true));
        unset($rows);
        $budget = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 512), intdiv($before, self::MB) + 100 . 'M');
        // 100 MB above what PHP held before: about 80 % of it, not shrunk by the chunks the rows had taken
        $this->assertGreaterThan(60 * self::MB, $budget->bytes);
    }

    /** patch review 2026-11-29: before Matomo's rows are built, the rows held so far reserve their share */
    public function testCheckBuildReservesMatomosRows(): void
    {
        $now = 0;
        $budget = MemoryBudget::forDay(new ArchiveSettings(memoryMb: 20), '-1', function () use (&$now): int {
            return $now;
        });
        $now = 10 * self::MB;
        $budget->checkBuild(2000, 8);
        try {
            $budget->checkBuild(8000, 8);
            $this->fail('expected a refusal');
        } catch (ArchiveMemoryLimit $e) {
            $this->assertStringContainsString('archive_memory_mb', $e->getMessage());
        }
    }

    /** @return callable(): int memory in use, in MB */
    private function usage(int $mb): callable
    {
        return static fn (): int => $mb * self::MB;
    }
}
