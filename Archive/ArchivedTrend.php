<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\Common;
use Piwik\DataTable;
use Piwik\Date;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Explorer;
use Piwik\Site;

/**
 * The first rows of an archived result over time. Each point is a day, a week or a month as Matomo archived it: a week
 * or month the period cuts, or one whose own archive lacks days Matomo has archived since, is added up from its days. A
 * point whose days the archive lacks has no value, and neither has a row that is not among the rows an archive keeps
 * (it is part of "Others" there). Only stored archives are read, none is built.
 */
final class ArchivedTrend
{
    /** days up to about three months, weeks up to two years, months beyond */
    private const MAX_DAYS = 92;
    private const MAX_DAYS_IN_WEEKS = 731;

    /** the most points of a line; a longer period shows its last ones */
    private const MAX_POINTS = 120;

    /** the most days read for points without a complete archive of their own; further ones stay without a value */
    private const MAX_DAY_READS = 370;

    private readonly ArchivedReportReader $reader;

    public function __construct(private readonly DimensionCatalog $catalog)
    {
        $this->reader = new ArchivedReportReader($catalog);
    }

    /**
     * The points of the days $first to $last (YYYY-MM-DD): each with its first day (time), its last one (until) and the
     * archives that hold it ([period, day] pairs). A period of more points than a line shows ends today at the latest.
     *
     * @return array{0: 'day'|'week'|'month', 1: list<array{time: string, until: string, reads: list<array{0: string, 1: string}>}>}
     */
    public static function points(string $first, string $last, string $today = ''): array
    {
        $days = self::daysBetween($first, $last) + 1;
        $unit = $days <= self::MAX_DAYS ? 'day' : ($days <= self::MAX_DAYS_IN_WEEKS ? 'week' : 'month');
        $points = [];
        for ($day = $first; $day <= $last; $day = self::addDays($points[count($points) - 1]['until'], 1)) {
            [$from, $until] = match ($unit) {
                'day' => [$day, $day],
                // by the number of the weekday (1 Monday to 7 Sunday), not by a relative date: those follow PHP's timezone
                'week' => [self::addDays($day, 1 - (int) gmdate('N', self::time($day))), self::addDays($day, 7 - (int) gmdate('N', self::time($day)))],
                'month' => [substr($day, 0, 8) . '01', gmdate('Y-m-t', self::time($day))],
            };
            $whole = $from === $day && $until <= $last;
            $until = min($until, $last);
            $points[] = ['time' => $day, 'until' => $until, 'reads' => $whole ? [[$unit, $day]] : self::dayReads(self::days($day, $until))];
        }
        if (count($points) > self::MAX_POINTS && $today !== '') {
            $points = array_values(array_filter($points, static fn (array $point): bool => $point['time'] <= $today));
        }
        return [$unit, array_slice($points, -self::MAX_POINTS)];
    }

    /**
     * @param string $period the period asked for (its days from the website's creation on are the axis)
     * @param array{0: string, 1: string, 2: string} $source the archive that answered the period: [period, date, segment]
     * @param ExplorationDefinition $shown the exploration with the sort its rows are shown in
     * @param list<string> $answered the metrics the archive answers for the period
     * @param int $lines the number of rows
     * @param string|null $today null: the website's today
     * @return array{unit: string, points: int, missing: int, cut: int, rows: list<array<string, int|float|string|null>>}
     */
    public function read(ArchivedExploration $exploration, string $period, string $date, array $source, ExplorationDefinition $shown, array $answered, int $lines, ?string $today = null): array
    {
        $today ??= Date::factoryInTimezone('today', Site::getTimezoneFor($exploration->idSite))->toString();
        [$fromPeriod, $fromDate, $segment] = $source;
        [$first, $last] = ArchivedReportReader::days($exploration->idSite, $period, $date);
        [$unit, $points] = self::points($first, $last, $today);
        if ($points === []) {
            return ['unit' => $unit, 'points' => 0, 'missing' => 0, 'cut' => 0, 'rows' => []];
        }
        $rows = (new CombinationReader($this->catalog))->best($exploration, $fromPeriod, $fromDate, $segment, $shown, $lines);
        $archived = $this->reader->archivedDays($exploration, $points[0]['time'], min($last, $today), $segment, false);
        $own = $unit === 'day' ? [] : $this->ownDays($exploration, $unit, $points[0]['time'], min($last, $today), $segment);

        $values = [];
        $cut = [];
        $missing = 0;
        $dayReads = 0;
        // the newest first: if the days to read run out, the oldest points stay without a value
        foreach (array_reverse($points, true) as $n => $point) {
            if ($point['time'] > $today) {
                continue;
            }
            $days = self::days($point['time'], min($point['until'], $today));
            $lacking = array_values(array_intersect($days, $archived['missing']));
            if ($lacking === [$today]) {
                // today is archived later: the point has its days so far, a point of today alone no value yet
                array_pop($days);
                if ($days === []) {
                    continue;
                }
            } elseif ($lacking !== []) {
                $missing++;
                continue;
            }
            $stored = array_values(array_filter($days, static fn (string $day): bool => ($archived['markers'][$day] ?? 0) > 0));
            $reads = $point['reads'];
            if ($reads[0][0] === 'day' || ($own[$point['time']] ?? 0) < count($stored)) {
                $reads = self::dayReads($stored);
                $dayReads += $unit === 'day' ? 0 : count($reads);
                if ($dayReads > self::MAX_DAY_READS) {
                    $missing++;
                    continue;
                }
            }
            [$values[$n], $cut[$n]] = $this->columnsOf($exploration, $reads, $segment, $rows);
        }

        $out = [];
        foreach ($rows as $line => $row) {
            $labels = [];
            foreach ($row->path() as $at => $raw) {
                $dimension = $this->reader->dimension($exploration, $at + 1);
                $labels[ExplorationDefinition::LABEL_COLUMNS[$at]] = $dimension !== null ? $dimension->formatLabel($raw, $exploration->idSite) : (string) $raw;
            }
            foreach ($points as $n => $point) {
                $cells = $labels + ['time' => $point['time'], 'until' => $point['until']];
                foreach ($answered as $metric) {
                    $columns = $values[$n][$row->key()] ?? null;
                    $cells[$metric] = !isset($values[$n]) || isset($cut[$n][$row->key()]) ? null
                        : Explorer::metricValue($metric, $columns === null ? null : StoredMetrics::value($metric, $columns, $unit === 'day'));
                }
                $out[] = $cells + ['fwde_line' => $line];
            }
        }
        return ['unit' => $unit, 'points' => count($points), 'missing' => $missing, 'cut' => count(array_filter($cut)), 'rows' => $out];
    }

    /**
     * How many days each week's or month's own archive holds, by its first day.
     *
     * @return array<string, float>
     */
    private function ownDays(ArchivedExploration $exploration, string $unit, string $first, string $last, string $segment): array
    {
        $archive = Archive::build($exploration->idSite, $unit, $first . ',' . $last, $segment);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $tables = $archive->getDataTableFromNumeric($exploration->markerName());
        $days = [];
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$tables] as $table) {
            $period = $table->getMetadata('period');
            $row = $table->getFirstRow();
            if ($period instanceof \Piwik\Period && $row !== false) {
                $days[$period->getDateStart()->toString()] = (float) $row->getColumn($exploration->markerName());
            }
        }
        return $days;
    }

    /**
     * The stored columns of the rows in these archives, added up, by the row's key (rows they lack are left out), and the
     * keys of the rows they hold only as part of "Others". Days a row is part of "Others" on are missing from its sum, as
     * in the archive of the whole week or month and in the table.
     *
     * @param list<array{0: string, 1: string}> $reads
     * @param list<StoredRow> $rows
     * @return array{0: array<string, array<string, int|float>>, 1: array<string, true>}
     */
    private function columnsOf(ArchivedExploration $exploration, array $reads, string $segment, array $rows): array
    {
        $ops = StoredMetrics::aggregationOps($exploration->definition->metricIds);
        $wanted = array_fill_keys(array_map(static fn (StoredRow $row): string => $row->key(), $rows), true);
        $sums = [];
        $cut = [];
        foreach ($reads as [$period, $day]) {
            $archive = Archive::build($exploration->idSite, $period, $day, $segment);
            $archive->forceFetchingWithoutLaunchingArchiving();
            foreach ($this->find($archive, $exploration->recordName(), null, $wanted, $cut) as $key => $columns) {
                foreach ($columns as $column => $value) {
                    if (!is_numeric($value)) {
                        continue;
                    }
                    $before = $sums[$key][$column] ?? null;
                    $sums[$key][$column] = $before === null ? $value + 0 : (($ops[$column] ?? 'sum') === 'max' ? max($before, $value + 0) : $before + $value);
                }
            }
        }
        return [$sums, array_diff_key($cut, $sums)];
    }

    /**
     * The wanted rows of one archive: the first level's table, then only the sub tables on their way.
     *
     * @param array<string, true> $wanted keys (StoredRow::key) below $parent
     * @param array<string, true> $cut gets the keys this archive holds only as part of "Others"
     * @return array<string, array<string, mixed>>
     */
    private function find(Archive $archive, string $name, ?StoredRow $parent, array $wanted, array &$cut): array
    {
        $table = $archive->getDataTable($name, $parent?->idSubtable);
        if (!$table instanceof DataTable) {
            return [];
        }
        $found = [];
        $others = null;
        $rows = StoredCombinations::rowsOf($table, $parent, $others);
        $others = $parent !== null ? $parent->others : $others;
        Common::destroy($table);
        $open = $wanted;
        foreach ($rows as $row) {
            $key = $row->key();
            if (isset($wanted[$key])) {
                $found[$key] = $row->columns;
                unset($open[$key]);
                continue;
            }
            $below = self::below($key, $wanted);
            if ($below === []) {
                continue;
            }
            $open = array_diff_key($open, $below);
            if ($row->idSubtable > 0) {
                $found += $this->find($archive, $name, $row, $below, $cut);
            } else {
                // its next level was not kept
                $cut += $below;
            }
        }
        if ($others !== null) {
            $cut += $open;
        }
        return $found;
    }

    /**
     * The wanted keys under a row.
     *
     * @param array<string, true> $wanted
     * @return array<string, true>
     */
    private static function below(string $key, array $wanted): array
    {
        return array_filter($wanted, static fn ($other): bool => str_starts_with((string) $other, $key . StoredRow::SEPARATOR), ARRAY_FILTER_USE_KEY);
    }

    /**
     * @param list<string> $days
     * @return list<array{0: string, 1: string}>
     */
    private static function dayReads(array $days): array
    {
        return array_map(static fn (string $day): array => ['day', $day], $days);
    }

    /** @return list<string> */
    private static function days(string $first, string $last): array
    {
        $days = [];
        for ($day = $first; $day <= $last; $day = self::addDays($day, 1)) {
            $days[] = $day;
        }
        return $days;
    }

    private static function daysBetween(string $first, string $last): int
    {
        return (int) round((self::time($last) - self::time($first)) / 86400);
    }

    private static function addDays(string $day, int $days): string
    {
        return gmdate('Y-m-d', self::time($day) + $days * 86400);
    }

    private static function time(string $day): int
    {
        return (int) strtotime($day . ' 00:00:00 UTC');
    }
}
