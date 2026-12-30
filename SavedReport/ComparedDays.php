<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

use Piwik\Common;
use Piwik\DataTable;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ComparisonTable;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;

/**
 * Days in Matomo's comparison of a saved report with other periods. Matomo looks for a row's label in the other period's
 * report, and no date stands in two periods. So the days are compared by their place, as on the exploration page: the other
 * report names its first day like the first day of the period it is compared with, and so on. A day that a shorter period
 * does not have gets no figures, where Matomo would set 0.
 */
final class ComparedDays
{
    /** metadata (true) of a report's table whose days are compared by their place in the period */
    public const BY_PLACE = 'fwde_days_by_place';

    private const DAY = '\d{4}-\d\d-\d\d';

    /** @var array<string, string> by website and exploration: the first day of the period that others are compared with */
    private static array $firstDays = [];

    /**
     * Matomo asks for the report first, and then for the same report of every period it is compared with.
     *
     * @param bool $flat one row per combination of the dimensions
     */
    public static function answered(DataTable\DataTableInterface $table, ExplorationDefinition $definition, int $idSite, int $idSaved, string $period, string $date, bool $flat = false): void
    {
        $level = array_search('date', $definition->dimensionIds, true);
        if ($level === false || !$table instanceof DataTable || Common::getRequestVar('compareDates', [], 'array') === []) {
            return;
        }
        $level++;
        $isLast = $level === count($definition->dimensionIds) && $definition->pivot === null;
        $key = $idSite . '|' . $idSaved;
        [$first] = $days = SavedReportTable::days($idSite, trim($period), trim($date));
        if (Common::getRequestVar('compare', 0, 'int') === 1) {
            self::$firstDays[$key] = $first;
            $table->queueFilter(static function (DataTable $compared) use ($idSite, $level, $first, $flat, $isLast): void {
                self::leaveOutDays($compared, $idSite, $level, $first, $flat, $isLast);
            });
        } elseif (isset(self::$firstDays[$key]) && self::isCompared($idSite, $days)) {
            $shift = ComparisonTable::daysBetween($first, self::$firstDays[$key]);
            if ($shift !== 0) {
                self::rename($table, $level - max(1, (int) $table->getMetadata(SavedReportTable::LEVEL)), $shift);
            }
        }
    }

    /**
     * Whether the request compares with this period. A request can name compared periods without comparing them, and one process
     * can answer several requests. Told by its days: for an opened row Matomo names another date of the same month.
     *
     * @param array{0: string, 1: string} $days
     */
    private static function isCompared(int $idSite, array $days): bool
    {
        $periods = array_values(Common::getRequestVar('comparePeriods', [], 'array'));
        foreach (array_values(Common::getRequestVar('compareDates', [], 'array')) as $n => $date) {
            if (isset($periods[$n]) && SavedReportTable::days($idSite, (string) $periods[$n], (string) $date) === $days) {
                return true;
            }
        }
        return false;
    }

    /** @param int $below how many levels below the table the days stand, less than 0 where they stand above it */
    private static function rename(DataTable $table, int $below, int $shift): void
    {
        foreach ($below < 0 ? [] : $table->getRows() as $row) {
            $day = (string) $row->getColumn('label');
            if ($below > 0) {
                $next = $row->getSubtable();
                if ($next instanceof DataTable) {
                    self::rename($next, $below - 1, $shift);
                }
            } elseif (preg_match('/^' . self::DAY . '$/', $day) === 1) {
                $row->setColumn('label', self::moved($day, $shift));
            }
        }
        $table->setLabelsHaveChanged();
    }

    /** takes the figures of the days out that a period does not have, once Matomo has compared the rows */
    private static function leaveOutDays(DataTable $table, int $idSite, int $level, string $first, bool $flat, bool $isLast): void
    {
        $segments = count((array) $table->getMetadata('compareSegments'));
        $dates = array_values((array) $table->getMetadata('compareDates'));
        $periods = array_values((array) $table->getMetadata('comparePeriods'));
        if ($segments === 0 || count($periods) < 2) {
            return;
        }
        $table->setMetadata(self::BY_PLACE, true);
        $others = [];
        $today = HistoryQueue::websiteToday($idSite);
        foreach ($periods as $n => $period) {
            [$start, $end] = SavedReportTable::days($idSite, (string) $period, (string) ($dates[$n] ?? ''));
            // the running period does not have its days to come yet
            $others[$n] = [ComparisonTable::daysBetween($first, $start), min($end, $today)];
        }
        $below = $flat ? 0 : $level - max(1, (int) $table->getMetadata(SavedReportTable::LEVEL));
        // one row per combination: the days stand first, or after the values of the dimensions above them
        $day = '/' . ($flat && $level > 1 ? ' - ' : '^') . '(' . self::DAY . ')' . ($flat ? '(?= - |$)' : '$') . '/';
        self::leaveOut($table, $below, $day, $others, $segments, $first, $isLast);
    }

    /**
     * @param array<int, array{0: int, 1: string}> $others of every period: the days between its first day and the report's, its last day so far
     * @param string $first the first day of the report's own period
     * @param bool $isLast whether no other dimension stands after the days
     */
    private static function leaveOut(DataTable $table, int $below, string $pattern, array $others, int $segments, string $first, bool $isLast): void
    {
        foreach ($below < 0 ? [] : $table->getRows() as $row) {
            if ($below > 0) {
                $next = $row->getSubtable();
                if ($next instanceof DataTable) {
                    self::leaveOut($next, $below - 1, $pattern, $others, $segments, $first, $isLast);
                }
                continue;
            }
            $label = (string) ($row->getMetadata('combinedLabel') ?: $row->getColumn('label'));
            $comparisons = $row->getComparisons();
            if (!$comparisons || !preg_match_all($pattern, $label, $found)) {
                continue;
            }
            // the value of another dimension can hold a date too, such as a page title
            $days = array_values(array_filter($found[1], static fn (string $one): bool => $one >= $first && $one <= $others[0][1]));
            if ($days === []) {
                continue;
            }
            $day = $isLast ? end($days) : $days[0];
            $series = array_values($comparisons->getRows());
            foreach ($series as $n => $one) {
                [$shift, $last] = $others[intdiv($n, $segments)] ?? [0, ''];
                if ($last !== '' && self::moved($day, $shift) > $last) {
                    ComparedWays::withoutFigures($one);
                    // of two periods the first one's row has the change: against nothing it would be +100 %
                    if (count($others) === 2) {
                        ComparedWays::withoutChange($series[$n % $segments]);
                    }
                }
            }
        }
    }

    private static function moved(string $day, int $days): string
    {
        return gmdate('Y-m-d', (int) strtotime($day . ' 12:00:00 UTC') + $days * 86400);
    }
}
