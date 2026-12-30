<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/**
 * The days of a period by what is stored of them: in the way of counting that its report shows (KeptDays), in the other one
 * alone, or in neither. Days as Y-m-d, runs as [first, last].
 */
final class DaysByWay
{
    /**
     * @param array<string, float> $visits by day, for every day of the period in ascending order
     * @param array<string, float> $shown by day: above 0 where the day is stored in the way the report shows
     * @param array<string, float> $other the same for the other way, at least for the days between the first and the last one
     *                                    that the shown way lacks
     * @param list<string> $lacking the days with visits that the shown way lacks, ascending
     * @param bool $showsKept the report shows the days kept in the earlier way of counting
     */
    public function __construct(private readonly array $visits, private readonly array $shown, private readonly array $other, private readonly array $lacking, private readonly bool $showsKept = false)
    {
    }

    /** @return list<string> the days stored in the other way alone */
    public function otherAlone(): array
    {
        return array_values(array_filter($this->lacking, fn (string $day): bool => ($this->other[$day] ?? 0) > 0));
    }

    /**
     * The days with visits that are stored in neither way. Days without visits between two of them join their run, so a history
     * not built yet is one run, not one per busy day.
     *
     * @return list<array{0: string, 1: string}>
     */
    public function missing(): array
    {
        return $this->runs(array_values(array_diff($this->lacking, $this->otherAlone())));
    }

    /** How many days with visits are stored in neither way; the days without visits in the runs of missing() are not counted. */
    public function missingCount(): int
    {
        return count($this->lacking) - count($this->otherAlone());
    }

    /** Whether every day with visits is stored in the other way alone. */
    public function areAllOther(): bool
    {
        return $this->lacking !== [] && array_filter($this->shown) === [] && count($this->otherAlone()) === count($this->lacking);
    }

    /**
     * The days the figures cover, when they are one part of the period; null when they are all of it, more parts than one, or
     * none. Days without visits at the start or end of the period belong to the part beside them.
     *
     * @return array{0: string, 1: string}|null
     */
    public function covers(): ?array
    {
        $runs = $this->lacking === [] ? [] : $this->runs(array_keys(array_filter($this->shown)));
        if (count($runs) !== 1) {
            return null;
        }
        [$first, $last] = $runs[0];
        $days = array_keys($this->visits);
        return [$first < $this->lacking[0] ? $days[0] : $first, $last > $this->lacking[count($this->lacking) - 1] ? $days[count($days) - 1] : $last];
    }

    /**
     * A date range whose report shows the days counted the other way: of the earlier way those that the report lacks, of the new
     * way all of the period. Null without any, and where the range would show the same way again, as it has more days of that.
     *
     * @return array{0: string, 1: string}|null
     */
    public function rangeOfOther(): ?array
    {
        $days = $this->showsKept ? array_keys(array_filter($this->other)) : $this->otherAlone();
        if ($days === []) {
            return null;
        }
        [$first, $last] = [$days[0], $days[count($days) - 1]];
        $count = static fn (array $stored): int => count(array_filter($stored, static fn (float $marker, string $day): bool => $marker > 0 && $day >= $first && $day <= $last, ARRAY_FILTER_USE_BOTH));
        [$new, $kept] = $this->showsKept ? [$count($this->other), $count($this->shown)] : [$count($this->shown), $count($this->other)];
        return KeptDays::areShown($new, $kept) === $this->showsKept ? null : [$first, $last];
    }

    /**
     * Whether a range has no day with visits but those stored in the other way alone, so that naming the range names just them.
     *
     * @param array{0: string, 1: string} $range
     */
    public function isOtherAlone(array $range): bool
    {
        $others = array_flip($this->otherAlone());
        foreach ($this->visits as $day => $visits) {
            if ($day >= $range[0] && $day <= $range[1] && !isset($others[$day])
                && ($visits > 0 || ($this->shown[$day] ?? 0) > 0 || in_array($day, $this->lacking, true))) {
                return false;
            }
        }
        return true;
    }

    /**
     * Whether more days of a range are stored in the earlier way than its days with visits from a day on, as many as a report
     * calculated from raw data that begins there has. For a report of the new way.
     *
     * @param array{0: string, 1: string} $range rangeOfOther()
     */
    public function hasMoreOther(array $range, string $from): bool
    {
        [$first, $last] = $range;
        $kept = array_filter($this->other, static fn (float $marker, string $day): bool => $marker > 0 && $day >= $first && $day <= $last, ARRAY_FILTER_USE_BOTH);
        $left = array_filter($this->visits, fn (float $visits, string $day): bool => $day >= max($from, $first) && $day <= $last
            && ($visits > 0 || ($this->shown[$day] ?? 0) > 0 || in_array($day, $this->lacking, true)), ARRAY_FILTER_USE_BOTH);
        return KeptDays::areShown(count($left), count($kept));
    }

    /**
     * @param list<string> $days ascending
     * @return list<array{0: string, 1: string}> with nothing between two days of a run but days without visits
     */
    private function runs(array $days): array
    {
        $isOf = array_flip($days);
        $isLacking = array_flip($this->lacking);
        $runs = [];
        $isOpen = false;
        foreach ($this->visits as $day => $visits) {
            if (isset($isOf[$day])) {
                if ($isOpen) {
                    $runs[count($runs) - 1][1] = $day;
                } else {
                    $runs[] = [$day, $day];
                }
                $isOpen = true;
            } elseif ($visits > 0 || ($this->shown[$day] ?? 0) > 0 || ($this->other[$day] ?? 0) > 0 || isset($isLacking[$day])) {
                $isOpen = false;
            }
        }
        return $runs;
    }
}
