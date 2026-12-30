<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Engine\WholeVisits;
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
    /** of the names beside the table: markerName, incompleteRawName, memoryRefusedName, pivotTotalsName */
    private const SUFFIXES = ['_days', '_rawshort', '_mem', '_pt'];

    /** raised when the stored shape of every record changes (a new version for every exploration) */
    public const FORMAT = 1;

    private const PREFIX = 'FeinwerkDataExploration_saved';

    /**
     * the versions of its records: counting the matching actions alone (1), and counting whole visits under a segment on
     * actions (2, only where the exploration reads actions)
     * @var list<string>
     */
    private array $versions = [];

    /** @var callable(string, int): bool whether whole visits count under a segment of a website */
    private $wholeVisits;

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
     * @param callable(string, int): bool|null $wholeVisits whether whole visits count under a segment of a website
     *                                                      (default: Engine/WholeVisits.php)
     * @param DimensionCatalog|null $dimensions the website's dimensions (default: a new catalog)
     */
    public static function fromSavedRow(array $row, callable $definitionOf, ?callable $wholeVisits = null, ?DimensionCatalog $dimensions = null): ?self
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
        $versions = [self::versionOf($definition, $segment)];
        if (self::readsActions($definition, $idSite, $dimensions)) {
            $versions[] = self::versionOf($definition, $segment, true);
        }
        $wholeVisits ??= [WholeVisits::class, 'applies'];
        $exploration = new self(
            (int) ($row['idsaved'] ?? 0),
            $idSite,
            (string) ($row['login'] ?? ''),
            (bool) ($row['shared'] ?? false),
            (string) ($row['ts_updated'] ?? ''),
            $definition,
            $segment,
            isset($versions[1]) && $wholeVisits($segment, $idSite) ? $versions[1] : $versions[0],
            SavedExplorationRules::archivesSegments($state),
            ConditionLanguage::conditionsKey($state)
        );
        $exploration->versions = $versions;
        $exploration->wholeVisits = $wholeVisits;
        return $exploration;
    }

    /**
     * The exploration as archived for a segment of the website: under one on pages, events or other actions its records
     * have a name of their own, because they count differently from the ones kept from before.
     */
    public function under(string $segment): self
    {
        $other = $this->versions[1] ?? $this->version;
        if ($this->version === $other || !($this->wholeVisits)($segment, $this->idSite)) {
            return $this;
        }
        $under = new self($this->idSaved, $this->idSite, $this->owner, $this->shared, $this->updated, $this->definition,
            $this->segment, $other, $this->archiveSegments, $this->conditionsKey);
        $under->versions = $this->versions;
        $under->wholeVisits = $this->wholeVisits;
        return $under;
    }

    /**
     * The exploration with the records of its days archived before whole visits counted under its segment, which count the
     * matching actions alone; null where it counts as it did then. Ask it of under(): a segment of the website decides too.
     */
    public function earlier(): ?self
    {
        if (!isset($this->versions[1]) || $this->version !== $this->versions[1]) {
            return null;
        }
        $earlier = new self($this->idSaved, $this->idSite, $this->owner, $this->shared, $this->updated, $this->definition,
            $this->segment, $this->versions[0], $this->archiveSegments, $this->conditionsKey);
        // its one version: it stays the earlier one under any segment
        $earlier->versions = [$this->versions[0]];
        $earlier->wholeVisits = $this->wholeVisits;
        return $earlier;
    }

    /** @return list<string> every version its records can have: counting matching actions alone, then whole visits */
    public function versions(): array
    {
        return $this->versions;
    }

    /** @return list<string> the names of all its records, in every version */
    public function recordNames(): array
    {
        $names = [];
        foreach ($this->versions as $version) {
            $record = self::recordNameOf($this->idSaved, $version);
            array_push($names, $record, ...array_map(static fn (string $suffix): string => $record . $suffix, self::SUFFIXES));
        }
        return $names;
    }

    /** Whether a dimension, the pivot or a metric is about actions: visits alone are the same under every segment. */
    private static function readsActions(ExplorationDefinition $definition, int $idSite, ?DimensionCatalog $dimensions): bool
    {
        foreach ($definition->metricIds as $id) {
            if (MetricCatalog::byId($id)?->scope === MetricCatalog::SCOPE_ACTION) {
                return true;
            }
        }
        $ids = array_filter([...$definition->dimensionIds, $definition->pivot['dimension'] ?? null]);
        if (array_filter($ids, [DimensionCatalog::class, 'isAboutActions']) !== []) {
            return true;
        }
        // only the website knows what a custom dimension is about: its catalog is asked where the ids leave it open
        return array_filter($ids, [DimensionCatalog::class, 'mayBeAboutActions']) !== []
            && ($dimensions ?? new DimensionCatalog())->hasActionDimension($idSite, array_values($ids));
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

    /** The rows of a record's first level (the rest is "Others"): by date alone a report has every day of its period. */
    public function maxRows(ArchiveSettings $settings): int
    {
        return ExplorationDefinition::listsEveryDay($this->definition->dimensionIds) ? max($settings->maxRows, Limits::FAST_DAYS) : $settings->maxRows;
    }

    /** a numeric record per day (1), added up by Matomo: the number of a period's days that are archived */
    public function markerName(): string
    {
        return $this->recordName() . self::SUFFIXES[0];
    }

    /**
     * a numeric record per day built from incomplete raw data, so its figures are too low: 1 the website's raw data
     * starts inside the day, 2 the day has no raw data (ExplorationRecordBuilder); absent where nothing is known.
     * Matomo adds it up for periods, so a period's value only says whether one of its days is marked.
     */
    public function incompleteRawName(): string
    {
        return $this->recordName() . self::SUFFIXES[1];
    }

    /**
     * a numeric record of a week, month, year or range that was too large to add up within PHP's memory_limit (1): the
     * period then has neither table nor marker. Matomo adds it up, so a longer period knows that one of its parts lacks.
     */
    public function memoryRefusedName(): string
    {
        return $this->recordName() . self::SUFFIXES[2];
    }

    /** the exact totals per pivot value, from which reading picks a period's top values */
    public function pivotTotalsName(): string
    {
        return $this->recordName() . self::SUFFIXES[3];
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

    private static function versionOf(ExplorationDefinition $definition, string $segment, bool $wholeVisits = false): string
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
        if ($wholeVisits) {
            $shape[] = 'wholeVisits';
        }
        return substr(sha1((string) json_encode($shape)), 0, 8);
    }

    private static function archivable(ExplorationDefinition $definition): bool
    {
        if ($definition->needsFastData()) {
            // Matomo's tables, from which the archive is built, do not answer it
            return false;
        }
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
