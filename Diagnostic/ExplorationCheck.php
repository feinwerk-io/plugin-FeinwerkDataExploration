<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Diagnostic;

use Piwik\Cache;
use Piwik\Common;
use Piwik\Db;
use Piwik\NumberFormatter;
use Piwik\Piwik;
use Piwik\Plugins\Diagnostics\Diagnostic\Diagnostic;
use Piwik\Plugins\Diagnostics\Diagnostic\DiagnosticResult;
use Piwik\Plugins\Diagnostics\Diagnostic\DiagnosticResultItem;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Query\StatementTimeLimit;
use Piwik\Plugins\PrivacyManager\PrivacyManager;
use Piwik\Site;

/**
 * The plugin's entry in Matomo's System Check (optional section): where explorations run, whether the database stops
 * long queries, how far back raw data goes and the limits in force. Admins look here first when explorations are slow.
 */
class ExplorationCheck implements Diagnostic
{
    /** websites named over the limit per website; the rest are counted in one line */
    private const NAMED_OVER_CAP = 5;

    /** @var callable(ArchiveSettings): array<int, array{archived: int, over: int}> */
    private $countsPerSite;

    /**
     * @param callable(ArchiveSettings): array<int, array{archived: int, over: int}>|null $countsPerSite archived and left
     *        out explorations per website (default: ArchivedExplorations, kept ten minutes: Matomo runs this check on
     *        every visit of the administration's home page)
     */
    public function __construct(?callable $countsPerSite = null)
    {
        $this->countsPerSite = $countsPerSite ?? static function (ArchiveSettings $settings): array {
            $cache = Cache::getLazyCache();
            $key = 'FeinwerkDataExploration_diagnostic_counts_' . md5(serialize($settings));
            $counts = $cache->fetch($key);
            if (!is_array($counts)) {
                $counts = (new ArchivedExplorations($settings))->countsPerSite();
                $cache->save($key, $counts, 600);
            }
            return $counts;
        };
    }

    public function execute()
    {
        $result = new DiagnosticResult(Piwik::translate('FeinwerkDataExploration_DiagnosticLabel'));
        try {
            $this->addItems($result);
        } catch (\Throwable $e) {
            // e.g. an unreachable [database_reader]: Matomo's System Check page must still show its other checks
            $result->setItems([new DiagnosticResultItem(
                DiagnosticResult::STATUS_WARNING,
                Piwik::translate('FeinwerkDataExploration_DiagnosticFailed', htmlspecialchars($e->getMessage(), ENT_QUOTES))
            )]);
        }

        return [$result];
    }

    private function addItems(DiagnosticResult $result): void
    {
        $limits = (new LimitsProvider())->get();

        if (!$limits->useReader) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticReplicaOff')));
        } elseif (Db::hasReaderConfigured()) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_OK, Piwik::translate('FeinwerkDataExploration_DiagnosticReplica')));
        } else {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticNoReplica')));
        }

        $db = $limits->useReader ? Db::getReader() : Db::get();
        $stopsLongQueries = StatementTimeLimit::apply('SELECT 1', max(1, $limits->timeoutSeconds), (string) $db->getServerVersion()) !== 'SELECT 1';
        $result->addItem($stopsLongQueries
            ? new DiagnosticResultItem(DiagnosticResult::STATUS_OK, Piwik::translate('FeinwerkDataExploration_DiagnosticTimeLimit', [$limits->timeoutSeconds]))
            : new DiagnosticResultItem(DiagnosticResult::STATUS_WARNING, Piwik::translate('FeinwerkDataExploration_DiagnosticNoTimeLimit')));

        $purge = PrivacyManager::getPurgeDataSettings();
        $result->addItem(!empty($purge['delete_logs_enable']) && (int) ($purge['delete_logs_older_than'] ?? 0) > 0
            ? new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticRawDataDeleted', [(int) $purge['delete_logs_older_than']]))
            : new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticRawDataKept')));

        $numbers = NumberFormatter::getInstance();
        $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticLimits', [
            (string) $limits->maxDays,
            $numbers->formatNumber($limits->maxRows),
            $numbers->formatNumber($limits->maxVisits),
            (string) $limits->maxConcurrent,
        ])));
        $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, $limits->longPeriodVisits > 0
            ? Piwik::translate('FeinwerkDataExploration_DiagnosticLongPeriods', [
                (string) $limits->allowedDays(),
                $numbers->formatNumber($limits->visitThreshold(true)),
            ])
            : Piwik::translate('FeinwerkDataExploration_DiagnosticLongPeriodsOff')));
        try {
            $this->addArchiving($result);
        } catch (\Throwable $e) {
            // the lines above stay
            $result->addItem(new DiagnosticResultItem(
                DiagnosticResult::STATUS_WARNING,
                Piwik::translate('FeinwerkDataExploration_DiagnosticFailed', htmlspecialchars($e->getMessage(), ENT_QUOTES))
            ));
        }
    }

    /** A website as the System Check names it: its name and id, or its id alone once it is gone (HTML, escaped). */
    private static function siteLabel(int $idSite): string
    {
        try {
            $name = Common::unsanitizeInputValue((string) Site::getNameFor($idSite));
        } catch (\Throwable $e) {
            $name = '';
        }
        $id = 'ID ' . $idSite;
        return $name === '' ? $id : htmlspecialchars($name, ENT_QUOTES) . ' (' . $id . ')';
    }

    /**
     * Archiving, the plugin's main recurring load: whether it runs and with which history and segments, and the website
     * with the most archived explorations against the limit per website (a warning where more would be archived).
     */
    private function addArchiving(DiagnosticResult $result): void
    {
        $settings = ArchiveSettings::fromConfig();
        if (!$settings->reports) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveOff')));
            return;
        }
        $segments = [
            ArchiveSettings::SEGMENTS_CHOSEN => 'FeinwerkDataExploration_DiagnosticArchiveSegmentsChosen',
            ArchiveSettings::SEGMENTS_ALL => 'FeinwerkDataExploration_DiagnosticArchiveSegmentsAll',
        ][$settings->segments] ?? 'FeinwerkDataExploration_DiagnosticArchiveSegmentsNone';
        $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticArchive', [
            $settings->historyMonths > 0
                ? Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveHistory', [(string) $settings->historyMonths])
                : Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveHistoryNone'),
            Piwik::translate($segments),
        ])));

        $counts = ($this->countsPerSite)($settings);
        $most = null;
        foreach ($counts as $idSite => $count) {
            if ($count['archived'] > 0 && ($most === null || $count['archived'] > $counts[$most]['archived'])) {
                $most = $idSite;
            }
        }
        if ($most === null) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveCountNone')));
        } else {
            $cap = $settings->maxExplorationsPerSite;
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_INFORMATIONAL, $cap > 0
                ? Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveCount', [(string) $counts[$most]['archived'], self::siteLabel($most), (string) $cap])
                : Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveCountNoCap', [(string) $counts[$most]['archived'], self::siteLabel($most)])));
        }
        // the websites with the most explorations left out first
        $over = array_filter(array_map(static fn (array $count): int => (int) $count['over'], $counts));
        arsort($over);
        foreach (array_slice($over, 0, self::NAMED_OVER_CAP, true) as $idSite => $left) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_WARNING, Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveOverCap', [
                self::siteLabel((int) $idSite), (string) $left, (string) $settings->maxExplorationsPerSite,
            ])));
        }
        if (count($over) > self::NAMED_OVER_CAP) {
            $result->addItem(new DiagnosticResultItem(DiagnosticResult::STATUS_WARNING, Piwik::translate('FeinwerkDataExploration_DiagnosticArchiveOverCapMore', [
                (string) (count($over) - self::NAMED_OVER_CAP),
            ])));
        }
    }
}
