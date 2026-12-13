<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\Archive;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;

/**
 * The plugin's own archiving settings (its own config keys, as they may differ from Matomo's defaults).
 */
class ArchiveSettingsTest extends TestCase
{
    public function testDefaults(): void
    {
        $s = ArchiveSettings::fromSection([]);
        $this->assertTrue($s->reports);
        $this->assertSame(6, $s->historyMonths);
        $this->assertSame('chosen', $s->historySegments);
        $this->assertSame('chosen', $s->segments);
        $this->assertSame(5, $s->historyBatch);
        $this->assertSame(50, $s->maxExplorationsPerSite);
        $this->assertSame(1000, $s->maxRows);
        $this->assertSame(100, $s->maxRowsSubtable);
        $this->assertSame(300, $s->querySeconds);
        $this->assertSame(512, $s->memoryMb);
    }

    public function testValues(): void
    {
        $s = ArchiveSettings::fromSection([
            'archive_reports' => '0', 'archive_history_months' => '12', 'archive_history_segments' => 'yes',
            'archive_segments' => 'On', 'archive_history_batch' => 2, 'archive_max_explorations_per_site' => '7',
            'archive_max_rows' => '500', 'archive_max_rows_subtable' => '20', 'archive_query_seconds' => '60',
            'archive_memory_mb' => '256',
        ]);
        $this->assertFalse($s->reports);
        $this->assertSame(12, $s->historyMonths);
        $this->assertSame('1', $s->historySegments);
        $this->assertSame('1', $s->segments);
        $this->assertSame(2, $s->historyBatch);
        $this->assertSame(7, $s->maxExplorationsPerSite);
        $this->assertSame(500, $s->maxRows);
        $this->assertSame(20, $s->maxRowsSubtable);
        $this->assertSame(60, $s->querySeconds);
        $this->assertSame(256, $s->memoryMb);
        // Matomo's INI reader may hand over PHP booleans
        $this->assertSame('1', ArchiveSettings::fromSection(['archive_segments' => true])->segments);
        $this->assertSame('0', ArchiveSettings::fromSection(['archive_segments' => false])->segments);
        $this->assertSame('0', ArchiveSettings::fromSection(['archive_segments' => 'Off'])->segments);
        $this->assertSame('chosen', ArchiveSettings::fromSection(['archive_segments' => ' Chosen '])->segments);
        $this->assertSame('chosen', ArchiveSettings::fromSection(['archive_segments' => 'sometimes'])->segments);
        $this->assertFalse(ArchiveSettings::fromSection(['archive_reports' => 'off'])->reports);
    }

    /** the config is the upper limit, the exploration's own choice decides below it */
    public function testWhichExplorationsAreArchivedForSegments(): void
    {
        $of = static fn (string $segments, string $history = 'chosen'): ArchiveSettings => ArchiveSettings::fromSection(['archive_segments' => $segments, 'archive_history_segments' => $history]);
        $this->assertFalse($of('0')->wantsSegments(true));
        $this->assertTrue($of('chosen')->wantsSegments(true));
        $this->assertFalse($of('chosen')->wantsSegments(false));
        $this->assertTrue($of('1')->wantsSegments(false));
        // the history: never more than what the archiving runs keep up
        $this->assertTrue($of('chosen')->wantsSegmentHistory(true));
        $this->assertFalse($of('chosen')->wantsSegmentHistory(false));
        $this->assertFalse($of('chosen', '0')->wantsSegmentHistory(true));
        $this->assertFalse($of('1')->wantsSegmentHistory(false), 'every exploration is archived, the history only of the chosen ones');
        $this->assertTrue($of('1', '1')->wantsSegmentHistory(false));
        $this->assertFalse($of('0', '1')->wantsSegmentHistory(true), 'no history nobody reads');
    }

    public function testInvalidFallsBack(): void
    {
        $s = ArchiveSettings::fromSection([
            'archive_history_months' => '-1', 'archive_history_batch' => '0', 'archive_max_rows' => '0',
            'archive_max_rows_subtable' => 'many', 'archive_query_seconds' => '0', 'archive_max_explorations_per_site' => '-3',
            'archive_reports' => 'maybe', 'archive_memory_mb' => '0',
        ]);
        $this->assertSame(6, $s->historyMonths);
        $this->assertSame(5, $s->historyBatch);
        $this->assertSame(1000, $s->maxRows);
        $this->assertSame(100, $s->maxRowsSubtable);
        $this->assertSame(300, $s->querySeconds);
        $this->assertSame(50, $s->maxExplorationsPerSite);
        $this->assertTrue($s->reports);
        $this->assertSame(512, $s->memoryMb);

        // 0 is a meaning of its own for these two: no history, no cap
        $zero = ArchiveSettings::fromSection(['archive_history_months' => '0', 'archive_max_explorations_per_site' => '0']);
        $this->assertSame(0, $zero->historyMonths);
        $this->assertSame(0, $zero->maxExplorationsPerSite);
    }
}
