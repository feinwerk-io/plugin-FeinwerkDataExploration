<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Plugins\FeinwerkDataExploration\Engine\AccessPolicy;
use Piwik\Cache;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedStateDefinition;

/**
 * The saved explorations Matomo archives: every saved table of a website,
 * shared ones and private ones whose owner may still use explorations there (a private one nobody can see is not
 * archived), at most `archive_max_explorations_per_site` of them (shared ones first, then private ones, each by
 * most recent change); none while `archive_reports` is off. The rest stay live reports. One query per call.
 */
final class ArchivedExplorations
{
    /** @var callable(int): array */
    private $rowsOfSite;

    /** @var callable(): array */
    private $rowsOfEverySite;

    /** @var callable(array, int): ExplorationDefinition */
    private $definitionOf;

    /** @var callable(string, int): bool whether a user may use explorations on a website */
    private $ownerCanUse;

    /**
     * @param callable(int): array|null $rowsOfSite a website's saved rows (default: SavedExplorationStore::listAll)
     * @param callable(): array|null $rowsOfEverySite every website's saved rows (default: listEverySite)
     * @param callable(array, int): ExplorationDefinition|null $definitionOf a saved state as a definition
     * @param callable(string, int): bool|null $ownerCanUse whether a private exploration's owner may still use
     *        explorations on its website (default: AccessPolicy::canUseAs, once per owner, website and request)
     */
    public function __construct(
        private readonly ArchiveSettings $settings,
        ?callable $rowsOfSite = null,
        ?callable $rowsOfEverySite = null,
        ?callable $definitionOf = null,
        ?callable $ownerCanUse = null
    ) {
        $store = null;
        $this->rowsOfSite = $rowsOfSite ?? static function (int $idSite) use (&$store): array {
            $store ??= new SavedExplorationStore();
            return $store->listAll($idSite);
        };
        $this->rowsOfEverySite = $rowsOfEverySite ?? static function () use (&$store): array {
            $store ??= new SavedExplorationStore();
            return $store->listEverySite();
        };
        $this->definitionOf = $definitionOf ?? self::definitions();
        $this->ownerCanUse = $ownerCanUse ?? static function (string $login, int $idSite): bool {
            $cache = Cache::getTransientCache();
            $key = 'FeinwerkDataExploration_owner_' . md5($login) . '_' . $idSite;
            if (!$cache->contains($key)) {
                $cache->save($key, AccessPolicy::canUseAs($login, $idSite));
            }
            return (bool) $cache->fetch($key);
        };
    }

    /** @return list<ArchivedExploration> */
    public function forSite(int $idSite): array
    {
        if (!$this->settings->reports) {
            return [];
        }
        return $this->select(($this->rowsOfSite)($idSite));
    }

    /**
     * The website's archived exploration with this id, from a list read once per request (Matomo's transient cache):
     * a flat or expanded report asks every sub table, each a request of its own to the API.
     */
    public static function cachedFind(int $idSite, int $idSaved, ArchiveSettings $settings): ?ArchivedExploration
    {
        $cache = Cache::getTransientCache();
        $key = 'FeinwerkDataExploration_archived_' . $idSite . '_' . md5(serialize($settings));
        $list = $cache->fetch($key);
        if (!is_array($list)) {
            $list = (new self($settings))->forSite($idSite);
            $cache->save($key, $list);
        }
        foreach ($list as $exploration) {
            if ($exploration->idSaved === $idSaved) {
                return $exploration;
            }
        }
        return null;
    }

    /** the website's archived exploration with this id, null when it is not archived (or not this website's) */
    public function find(int $idSite, int $idSaved): ?ArchivedExploration
    {
        foreach ($this->forSite($idSite) as $exploration) {
            if ($exploration->idSaved === $idSaved) {
                return $exploration;
            }
        }
        return null;
    }

    /** @return list<ArchivedExploration> every website's, the cap applied per website */
    public function forAllSites(): array
    {
        if (!$this->settings->reports) {
            return [];
        }
        $bySite = [];
        foreach (($this->rowsOfEverySite)() as $row) {
            $bySite[(int) $row['idsite']][] = $row;
        }
        $all = [];
        foreach ($bySite as $rows) {
            $all = array_merge($all, $this->select($rows));
        }
        return $all;
    }

    /**
     * The website's archived explorations and the ids of those that could be archived but are over the limit per
     * website (archive_max_explorations_per_site); both empty while archiving is off.
     *
     * @return array{0: list<ArchivedExploration>, 1: list<int>}
     */
    public function forSiteWithCapped(int $idSite): array
    {
        if (!$this->settings->reports) {
            return [[], []];
        }
        $all = $this->archivable(($this->rowsOfSite)($idSite));
        $archived = $this->capped($all);
        $kept = array_flip(array_map(static fn (ArchivedExploration $e): int => $e->idSaved, $archived));
        $over = array_values(array_filter(
            array_map(static fn (ArchivedExploration $e): int => $e->idSaved, $all),
            static fn (int $id): bool => !isset($kept[$id])
        ));
        return [$archived, $over];
    }

    /**
     * Per website with saved explorations: how many are archived and how many more could be but are over the limit
     * per website (archive_max_explorations_per_site), from one read of every website's rows; empty while archiving is
     * off.
     *
     * @return array<int, array{archived: int, over: int}>
     */
    public function countsPerSite(): array
    {
        if (!$this->settings->reports) {
            return [];
        }
        $bySite = [];
        foreach (($this->rowsOfEverySite)() as $row) {
            $bySite[(int) $row['idsite']][] = $row;
        }
        $counts = [];
        foreach ($bySite as $idSite => $rows) {
            $all = $this->archivable($rows);
            $archived = count($this->capped($all));
            $counts[$idSite] = ['archived' => $archived, 'over' => count($all) - $archived];
        }
        return $counts;
    }

    /** @return list<ArchivedExploration> */
    private function select(array $rows): array
    {
        return $this->capped($this->archivable($rows));
    }

    /** @return list<ArchivedExploration> the rows that can be archived, shared ones first, then by most recent change */
    private function archivable(array $rows): array
    {
        $archived = [];
        foreach ($rows as $row) {
            // a private exploration of an owner who lost access to the website (or a role that may use explorations)
            // is seen by nobody; its records stay (the weekly cleanup keeps those of existing explorations)
            if (empty($row['shared']) && !($this->ownerCanUse)((string) $row['login'], (int) $row['idsite'])) {
                continue;
            }
            $exploration = ArchivedExploration::fromSavedRow($row, $this->definitionOf);
            if ($exploration !== null) {
                $archived[] = $exploration;
            }
        }
        usort($archived, static fn (ArchivedExploration $a, ArchivedExploration $b): int => [$b->shared, $b->updated, $b->idSaved]
            <=> [$a->shared, $a->updated, $a->idSaved]);
        return $archived;
    }

    /**
     * @param list<ArchivedExploration> $archivable
     * @return list<ArchivedExploration>
     */
    private function capped(array $archivable): array
    {
        $cap = $this->settings->maxExplorationsPerSite;
        return $cap > 0 ? array_slice($archivable, 0, $cap) : $archivable;
    }

    /** @return callable(array, int): ExplorationDefinition a saved state as getSavedReport builds it (catalogs once per call) */
    public static function definitions(): callable
    {
        $dimensions = null;
        $metrics = null;
        $limits = null;
        return static function (array $state, int $idSite) use (&$dimensions, &$metrics, &$limits): ExplorationDefinition {
            $dimensions ??= new DimensionCatalog();
            $metrics ??= new MetricCatalog();
            $limits ??= (new LimitsProvider())->get();
            return ExplorationDefinition::fromJson(
                (string) json_encode(SavedStateDefinition::toDefinition($state, $idSite, $dimensions, $metrics, $limits)),
                $idSite,
                $dimensions,
                $metrics,
                $limits
            );
        };
    }
}
