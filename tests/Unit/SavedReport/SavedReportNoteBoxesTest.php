<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\tests\Unit\SavedReport;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\SavedReportNotes;

/**
 * A saved report's notes as the boxes above its table and the line below it.
 *
 * @group FeinwerkDataExploration
 * @group FeinwerkDataExploration_Unit
 * @group Plugins
 */
class SavedReportNoteBoxesTest extends TestCase
{
    private static function note(string $type, string $text): array
    {
        return ['type' => $type, 'text' => $text];
    }

    public function testAPendingHistoryAndItsCoverageAreOneInformation(): void
    {
        $this->assertSame(
            ['<div class="alert alert-info">Pending. 3 of 26 days.</div>', ''],
            SavedReportNotes::boxes([self::note('history_pending', 'Pending.'), self::note('archive_coverage', '3 of 26 days.')])
        );
    }

    /** nothing archived yet: "0 of 26 days" would say the same twice */
    public function testAPendingHistoryWithoutAnyDaySaysItOnce(): void
    {
        $coverage = ['type' => 'archive_coverage', 'text' => '0 of 26 days.', 'covered' => 0, 'needed' => 26];
        $this->assertSame('<div class="alert alert-info">Pending.</div>', SavedReportNotes::boxes([self::note('history_pending', 'Pending.'), $coverage])[0]);
        $this->assertSame('<div class="alert alert-warning">0 of 26 days.</div>', SavedReportNotes::boxes([$coverage])[0]);
    }

    public function testWhatElseTheFiguresLackStaysAWarning(): void
    {
        $this->assertSame(
            ['<div class="alert alert-info">Pending. 3 of 26 days.</div><div class="alert alert-warning">No raw data. Too large.</div>', ''],
            SavedReportNotes::boxes([self::note('history_pending', 'Pending.'), self::note('archive_coverage', '3 of 26 days.'),
                self::note('raw_data', 'No raw data.'), self::note('archive_memory', 'Too large.')])
        );
    }

    public function testMissingDaysWithoutAPendingHistoryAreAWarning(): void
    {
        $this->assertSame(
            ['<div class="alert alert-warning">3 of 26 days.</div>', ''],
            SavedReportNotes::boxes([self::note('archive_coverage', '3 of 26 days.')])
        );
    }

    public function testLeftOutMetricsAndNumberConditionsStandBelowTheTableEscaped(): void
    {
        $this->assertSame(
            ['', 'The metric "&lt;b&gt;" is left out. Conditions.'],
            SavedReportNotes::boxes([self::note('left_out', 'The metric "<b>" is left out.'), self::note('number_conditions', ' Conditions. ')])
        );
        $this->assertSame(['', ''], SavedReportNotes::boxes([]));
    }
}
