<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ConditionLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Saved\KpiCardSettings;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationRules;

/**
 * A saved exploration that Matomo archives: a table (no KPI card, no funnel) whose metrics are not only unique visitors
 * and whose filters do not compare unique visitors (they cannot be added up across days; such explorations stay live
 * reports; unique pageviews add up across days and count like any other metric). Its version is a short hash of what shapes the stored data, so a change of the data
 * writes new records and no period mixes two definitions; how it is shown (name, menu, view, chart, sort, row limit,
 * pivot limit) is applied when reading and keeps the version.
 */
final class ArchivedExploration
{
    /** raised when the stored shape of every record changes (a new version for every exploration) */
    public const FORMAT = 1;

    private const PREFIX = 'FeinwerkDataExploration_saved';

    private function __construct(
        public readonly int $idSaved,
        public readonly int $idSite,
        public readonly string $owner,
        public readonly bool $shared,
        public readonly string $updated,
        public readonly ExplorationDefinition $definition,
        public readonly string $segment,
        public readonly string $version,
        /** its users' choice to archive it for the website's pre-processed segments too (no part of the version) */
        public readonly bool $archiveSegments = false,
        /** its conditions as written (ConditionLanguage: the language they are read in; no part of the version) */
        public readonly string $conditionsKey = ''
    ) {
    }

    /**
     * @param array<string, mixed> $row a saved exploration as SavedExplorationStore lists it
     * @param callable(array<string, string>, int): ExplorationDefinition $definitionOf a saved state as a definition
     *                                                                                  (throws when it is unusable)
     */
    public static function fromSavedRow(array $row, callable $definitionOf): ?self
    {
        $state = is_array($row['state'] ?? null) ? $row['state'] : [];
        if (($state['fwdeKind'] ?? '') === SavedExplorationRules::KIND_FUNNEL || KpiCardSettings::isCard($state)) {
            return null;
        }
        $idSite = (int) ($row['idsite'] ?? 0);
        try {
            $definition = $definitionOf($state, $idSite);
        } catch (\Throwable $e) {
            return null;
        }
        if (!self::archivable($definition)) {
            return null;
        }
        $segment = (string) ($row['segment'] ?? '');
        return new self(
            (int) ($row['idsaved'] ?? 0),
            $idSite,
            (string) ($row['login'] ?? ''),
            (bool) ($row['shared'] ?? false),
            (string) ($row['ts_updated'] ?? ''),
            $definition,
            $segment,
            self::versionOf($definition, $segment),
            SavedExplorationRules::archivesSegments($state),
            ConditionLanguage::conditionsKey($state)
        );
    }

    /** @return list<string> its distinct metrics whose days cannot be added up (unique visitors) */
    public function distinctMetrics(): array
    {
        return array_values(array_filter($this->definition->metricIds,
            static fn (string $id): bool => !StoredMetrics::addsUpAcrossDays($id)));
    }

    public function recordName(): string
    {
        return self::recordNameOf($this->idSaved, $this->version);
    }

    /** the record of an exploration's version, also for one that is not resolved right now */
    public static function recordNameOf(int $idSaved, string $version): string
    {
        return self::PREFIX . $idSaved . '_' . $version;
    }

    /** a numeric record per day (1), added up by Matomo: the number of a period's days that are archived */
    public function markerName(): string
    {
        return $this->recordName() . '_days';
    }

    /**
     * a numeric record per day built from incomplete raw data, so its figures are too low: 1 the website's raw data
     * starts inside the day, 2 the day has no raw data (ExplorationRecordBuilder); absent where nothing is known.
     * Matomo adds it up for periods, so a period's value only says whether one of its days is marked.
     */
    public function incompleteRawName(): string
    {
        return $this->recordName() . '_rawshort';
    }

    /**
     * a numeric record of a week, month, year or range that was too large to add up within PHP's memory_limit (1): the
     * period then has neither table nor marker. Matomo adds it up, so a longer period knows that one of its parts lacks.
     */
    public function memoryRefusedName(): string
    {
        return $this->recordName() . '_mem';
    }

    /** the exact totals per pivot value, from which reading picks a period's top values */
    public function pivotTotalsName(): string
    {
        return $this->recordName() . '_pt';
    }

    /** only the conditions the archive applies (Archive/FilterSplit.php); the rest is applied when reading */
    private static function archiveFiltersOf(ExplorationDefinition $definition): ?array
    {
        [$archive] = FilterSplit::split($definition, FilterSplit::isMetricTarget(...));
        $groups = $archive->filterGroupsArray();
        return $groups === null ? null : ['match' => $archive->match, 'groups' => $groups];
    }

    /** the filter groups applied when reading, null when the archive applies them all */
    public function readFilters(): ?array
    {
        return FilterSplit::split($this->definition, FilterSplit::isMetricTarget(...))[1];
    }

    private static function versionOf(ExplorationDefinition $definition, string $segment): string
    {
        $stored = [];
        foreach ($definition->metricIds as $metricId) {
            $stored = array_merge($stored, StoredMetrics::columns($metricId));
        }
        // since 6.6.0 / 5.10.0 an action dimension below the first may be empty ("... not defined"):
        // only explorations whose rows can change get a new version, and so their history again. Under a first
        // dimension about actions that is any deeper one about actions; under a first dimension of the visit one deeper
        // action dimension is required as before, two make an "either" (ExplorationQueryBuilder::stageA). The pivot
        // keeps its rule.
        $ids = $definition->dimensionIds;
        $deeperActions = count(array_filter(array_slice($ids, 1), [DimensionCatalog::class, 'mayBeAboutActions']));
        $firstAboutActions = $ids !== [] && DimensionCatalog::mayBeAboutActions($ids[0]);
        $emptyDeeper = $firstAboutActions ? $deeperActions >= 1 : $deeperActions >= 2;
        $shape = [
            self::FORMAT,
            $definition->dimensionIds,
            $definition->pivot['dimension'] ?? null,
            $stored,
            $definition->idGoal,
            self::archiveFiltersOf($definition),
            $segment,
        ];
        if ($emptyDeeper) {
            $shape[] = 'emptyDeeper';
        }
        // a distinct count that adds up across days (earlier archives left unique pageviews out): a new version builds
        // the history; the marker keeps its name, so the versions of existing explorations stay as they are
        if (array_filter($definition->metricIds, [StoredMetrics::class, 'isAddedUpDistinct']) !== []) {
            $shape[] = 'uniqPageviewsAddedUp';
        }
        return substr(sha1((string) json_encode($shape)), 0, 8);
    }

    private static function archivable(ExplorationDefinition $definition): bool
    {
        $distinct = static fn (string $id): bool => !StoredMetrics::addsUpAcrossDays($id);
        if ($definition->metricIds === [] || count(array_filter($definition->metricIds, $distinct)) === count($definition->metricIds)) {
            return false;
        }
        foreach ($definition->filters as $filter) {
            if ($distinct((string) ($filter['target'] ?? ''))) {
                return false;
            }
        }
        return true;
    }
}
