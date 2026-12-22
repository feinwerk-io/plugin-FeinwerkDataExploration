<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive;
use Piwik\ArchiveProcessor\Rules;
use Piwik\Cache;
use Piwik\Container\StaticContainer;
use Piwik\DataAccess\ArchiveTableCreator;
use Piwik\DataAccess\ArchiveWriter;
use Piwik\DataAccess\Model;
use Piwik\DataTable;
use Piwik\Db;
use Piwik\Period\Range;
use Piwik\Segment;
use Psr\Log\LoggerInterface;

/**
 * Has Matomo add up a range again once more of its days hold an exploration's record than its stored sum counted.
 *
 * Matomo stores the sum of a range and goes on using it for a while. A range opened while the history of an exploration
 * was still being built would keep its "0 days" after the days are there: an invalidated day reaches only the ranges
 * that start in the same month, and the newest sum of any exploration decides how old the sums of the same range are.
 */
class RangeRenewal
{
    private const PLUGIN = 'FeinwerkDataExploration';

    /** seconds until a sum that stayed short is added up again although no day came: at least and at most */
    private const RETRY_SECONDS = [900, 3600];

    /**
     * Deletes the stored sums of the range that hold the exploration's record when they count fewer days than are
     * archived, as Matomo's purge deletes ranges. Marking them as outdated would not do: Matomo goes on using a marked
     * range with today in it. Once per number of days: a sum can stay short (a week not built yet), and a long range is
     * too dear to add up on every view. A failure leaves the report with the sum it has.
     *
     * @param string $start the range's first day on the website (Y-m-d)
     * @param string $end its last day
     * @param int $covered the days the stored sum counts
     * @return bool whether the range's next read adds it up again
     */
    public function renew(ArchivedExploration $exploration, string $date, string $segment, string $start, string $end, int $covered): bool
    {
        try {
            $of = new Segment($segment, [$exploration->idSite]);
            if (!Rules::isArchivingEnabledFor([$exploration->idSite], $of, 'range')) {
                return false;
            }
            $archived = $this->archivedDays($exploration, $segment, $start, $end);
            if ($archived <= $covered) {
                return false;
            }
            $cache = Cache::getLazyCache();
            $key = 'fwde_range_' . md5((string) json_encode([$exploration->recordName(), $date, $segment]));
            if ($cache->fetch($key) === $archived) {
                return false;
            }
            $cache->save($key, $archived, self::retrySeconds((int) Rules::getPeriodArchiveTimeToLiveDefault('range')));
            return $this->delete($exploration, $date, $segment, Rules::getDoneFlagArchiveContainsOnePlugin($of, self::PLUGIN));
        } catch (\Throwable $e) {
            StaticContainer::get(LoggerInterface::class)->warning('Feinwerk Data Exploration: the sum of saved exploration {id} for {range} was not renewed: {message}', [
                'id' => $exploration->idSaved, 'range' => $date, 'message' => $e->getMessage(),
            ]);
            return false;
        }
    }

    /** the range's own lifetime within these bounds: a week built meanwhile shows within the hour on every server */
    public static function retrySeconds(int $lifetime): int
    {
        return min(self::RETRY_SECONDS[1], max(self::RETRY_SECONDS[0], $lifetime));
    }

    /** how many days of the range hold the exploration's record; starts no archiving */
    private function archivedDays(ArchivedExploration $exploration, string $segment, string $start, string $end): int
    {
        $name = $exploration->markerName();
        /** @var Archive $archive */
        $archive = Archive::build($exploration->idSite, 'day', $start . ',' . $end, $segment);
        $archive->forceFetchingWithoutLaunchingArchiving();
        $tables = $archive->getDataTableFromNumeric($name);
        $archived = 0;
        foreach ($tables instanceof DataTable\Map ? $tables->getDataTables() : [$tables] as $table) {
            $row = $table instanceof DataTable ? $table->getFirstRow() : false;
            $archived += $row !== false && (float) $row->getColumn($name) > 0 ? 1 : 0;
        }
        return $archived;
    }

    private function delete(ArchivedExploration $exploration, string $date, string $segment, string $doneFlag): bool
    {
        // as Matomo reads the date ("last30" too); the sum is stored with the month the range starts in
        /** @var Archive $archive */
        $archive = Archive::build($exploration->idSite, 'range', $date, $segment);
        $range = $archive->getParams()->getPeriods()[0];
        $table = ArchiveTableCreator::getNumericTable($range->getDateStart());
        $archives = Db::fetchAll('SELECT DISTINCT flag.idarchive FROM `' . $table . '` flag INNER JOIN `' . $table . '` marker'
            . ' ON marker.idarchive = flag.idarchive AND marker.name = ?'
            . ' WHERE flag.idsite = ? AND flag.period = ' . Range::PERIOD_ID . ' AND flag.date1 = ? AND flag.date2 = ? AND flag.name = ? AND flag.value = ?', [
                $exploration->markerName(), $exploration->idSite, $range->getDateStart()->toString(), $range->getDateEnd()->toString(),
                $doneFlag, ArchiveWriter::DONE_PARTIAL,
            ]);
        if ($archives === []) {
            return false;
        }
        (new Model())->deleteArchiveIds($table, ArchiveTableCreator::getBlobTable($range->getDateStart()), array_map('intval', array_column($archives, 'idarchive')));
        return true;
    }
}
