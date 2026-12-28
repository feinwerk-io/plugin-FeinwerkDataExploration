<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\Db;
use Piwik\Period;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;

/**
 * A period of days that are stored only as they were counted before whole visits counted (KeptDays): the exploration with
 * those records, and the stored periods that hold the days.
 */
final class KeptPeriod
{
    /**
     * A sub table of the period has an id below 2^48 for the report: Matomo's number of it in the lower bits, 28 bits of the
     * stamp() in the upper ones, so an id says whether it was given for the archives the period is read from now. A browser
     * keeps such a number as it is (up to 2^53).
     */
    private const NUMBER_BITS = 20;

    private ?string $stamp = null;

    /**
     * @param ArchivedExploration $exploration with the records of the earlier way (ArchivedExploration::earlier)
     * @param list<Period> $parts the stored archives that together hold every kept day of the period once, by date: the
     *                            period's own where it holds them all
     * @param int $covered how many of the period's days are kept
     * @param int $needed how many of the period's days have visits: the kept ones, those counted the new way alone and those
     *                    stored in neither way
     * @param list<string> $held the kept days (Y-m-d) whose own report Matomo has deleted, while a part of the period holds them
     */
    public function __construct(
        public readonly ArchivedExploration $exploration,
        public readonly string $period,
        public readonly string $date,
        public readonly string $segment,
        public readonly array $parts,
        public readonly int $covered,
        public readonly int $needed,
        public readonly array $held = []
    ) {
    }

    /**
     * Names the stored archives the period is made of: another one when one of them is stored again or gone. Matomo writes
     * no record of the earlier way any more, but it deletes old reports of days, and then their month stands in.
     */
    public function stamp(): string
    {
        if ($this->stamp === null) {
            $ofMonth = [];
            foreach ($this->parts as $part) {
                $ofMonth[substr($part->getDateStart()->toString(), 0, 7)][] = $part;
            }
            $archives = [];
            foreach ($ofMonth as $month => $parts) {
                $table = ArchiveTableCreator::getNumericTable($parts[0]->getDateStart(), false);
                if ($table === null) {
                    continue;
                }
                $bind = [$this->exploration->idSite, $this->exploration->markerName()];
                foreach ($parts as $part) {
                    array_push($bind, (int) $part->getId(), $part->getDateStart()->toString(), $part->getDateEnd()->toString());
                }
                // of every segment: one stored again changes the stamp for all, which costs a sum, never a wrong one
                $archives[$month] = Db::fetchAll('SELECT idarchive, ts_archived FROM `' . $table . '` WHERE idsite = ? AND name = ? AND ('
                    . implode(' OR ', array_fill(0, count($parts), '(period = ? AND date1 = ? AND date2 = ?)')) . ') ORDER BY idarchive', $bind);
            }
            $this->stamp = sha1((string) json_encode([$this->exploration->idSite, $this->exploration->recordName(), trim($this->segment),
                array_map(static fn (Period $part): string => $part->getId() . ' ' . $part->getRangeString(), $this->parts), $archives]));
        }
        return $this->stamp;
    }

    /**
     * The id of a sub table by Matomo's number of it; null above a million of them, more than a report can hold in memory,
     * and on a PHP of 32 bits, which has no numbers that long: such a row does not open.
     */
    public function idOf(int $number): ?int
    {
        return PHP_INT_SIZE >= 8 && $number > 0 && $number < 1 << self::NUMBER_BITS ? ($this->stampBits() << self::NUMBER_BITS) + $number : null;
    }

    /** Matomo's number of a sub table by its id, null for an id given for other archives: it may be another row there. */
    public function numberOf(int $id): ?int
    {
        $number = $id % (1 << self::NUMBER_BITS);
        return $number > 0 && $id >> self::NUMBER_BITS === $this->stampBits() ? $number : null;
    }

    private function stampBits(): int
    {
        return (int) hexdec(substr($this->stamp(), 0, 7));
    }

    /** A reader of the period's kept days, for the period, date and segment it was asked for. */
    public function reader(?DimensionCatalog $catalog = null): ArchivedReportReader
    {
        return new ArchivedReportReader($catalog, false, new KeptRecords($this));
    }

    /** The same for every combination at once. */
    public function combinations(DimensionCatalog $catalog): CombinationReader
    {
        return new CombinationReader($catalog, CombinationReader::MAX_FLAT, new KeptRecords($this));
    }
}
