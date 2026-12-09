<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

/**
 * What the raw data check found for one period: the days Matomo counted visits for that have no raw data left, the
 * day the raw data starts in the middle of, and the first day the website has data at all.
 */
final class RawDataCoverageResult
{
    /**
     * @param string $first the period's first day, Y-m-d in the website's time zone
     * @param string $last the period's last day, Y-m-d (may be today or later; those days are not checked)
     * @param int $checkedDays the days from $first up to yesterday of the website, at most to $last
     * @param int $missingDayCount the days Matomo counted visits for that have no raw visit left
     * @param list<array{0: string, 1: string}> $missingRanges first and last day of each run of missing days; days
     *        without visits in Matomo's archive between two missing days join the run (they are not counted)
     * @param list<string> $incompleteDays days with fewer raw visits than Matomo counted (at most one: where the raw
     *        data starts)
     * @param string|null $dataFrom the website's first day with data when it lies after $first, else null
     * @param int|null $leadingGapDays how many checked days come before the first complete day with visits when every
     *        missing, incomplete or before-$dataFrom day lies there (all checked days without such a complete day; 0
     *        when no day is missing, incomplete or before $dataFrom), null when such a day follows a complete one
     * @param bool $noRawData Matomo counted visits for checked days, but no day of the period (today included) has a raw visit
     */
    public function __construct(
        public readonly string $first,
        public readonly string $last,
        public readonly int $checkedDays,
        public readonly int $missingDayCount,
        public readonly array $missingRanges,
        public readonly array $incompleteDays,
        public readonly ?string $dataFrom,
        public readonly ?int $leadingGapDays,
        public readonly bool $noRawData = false
    ) {
    }

    /** The number of missing days (quiet days inside a range do not count). */
    public function missingDays(): int
    {
        return $this->missingDayCount;
    }

    /** No day is missing or incomplete (days before the website's first data do not count). */
    public function isComplete(): bool
    {
        return $this->missingRanges === [] && $this->incompleteDays === [];
    }

    /**
     * @return array{first: string, last: string, checkedDays: int, complete: bool, noRawData: bool, missingDays: int,
     *     missingRanges: list<array{0: string, 1: string}>, incompleteDays: list<string>, dataFrom: string|null,
     *     leadingGapDays: int|null}
     */
    public function toArray(): array
    {
        return [
            'first' => $this->first,
            'last' => $this->last,
            'checkedDays' => $this->checkedDays,
            'complete' => $this->isComplete(),
            'noRawData' => $this->noRawData,
            'missingDays' => $this->missingDayCount,
            'missingRanges' => $this->missingRanges,
            'incompleteDays' => $this->incompleteDays,
            'dataFrom' => $this->dataFrom,
            'leadingGapDays' => $this->leadingGapDays,
        ];
    }

    /** The result again from toArray()'s shape, as the cache keeps it. */
    public static function fromArray(array $data): self
    {
        return new self(
            (string) $data['first'],
            (string) $data['last'],
            (int) $data['checkedDays'],
            (int) $data['missingDays'],
            array_values(array_map(static fn ($range): array => [(string) $range[0], (string) $range[1]], (array) $data['missingRanges'])),
            array_values(array_map('strval', (array) $data['incompleteDays'])),
            isset($data['dataFrom']) ? (string) $data['dataFrom'] : null,
            isset($data['leadingGapDays']) ? (int) $data['leadingGapDays'] : null,
            !empty($data['noRawData'])
        );
    }
}
