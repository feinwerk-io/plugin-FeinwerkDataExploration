<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Query;

use Piwik\Config;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;

/**
 * The same questions, quicker where every page view of a period counts: page URLs and titles are grouped by a number instead
 * of their long texts, and the texts are looked up at the end, for the grouped rows only.
 *
 * One text can have several numbers in log_action (a page and an event on it, "Shop" and "shop"). So each text of the
 * period is read once and gets the smallest number among those the database takes for the same text; the row shows the
 * text of that number.
 *
 * Left to the texts themselves, which are as quick there: tables of events, downloads, outlinks or searches and conditions
 * on a text (few actions are left, but every text of the period would be read), rows with something of the visit, and the
 * follow-up queries, which name rows by their texts.
 * For questions without a segment only: the caller chooses the builder.
 */
final class NumberQueryBuilder extends ExplorationQueryBuilder
{
    private const NUMBER = 'fwde_number';
    /** the dimensions that nearly every action has a text of */
    private const PAGES = ['pageUrl', 'pageTitle'];
    private const PLUGIN = 'FeinwerkDataExploration';
    private const SETTING = 'group_texts_by_number';

    /** Whether the database knows window functions: MySQL 8.0, MariaDB 10.2. TiDB calls itself MySQL 8.0 and is not tried. */
    public static function runsOn(string $serverVersion): bool
    {
        if (stripos($serverVersion, 'tidb') !== false) {
            return false;
        }
        // MariaDB may stand behind a version of its own ("5.5.5-10.6.18-MariaDB")
        if (preg_match('/(\d+\.\d+)\.\d+-mariadb/i', $serverVersion, $m)) {
            return version_compare($m[1], '10.2', '>=');
        }
        return preg_match('/^(\d+\.\d+)/', $serverVersion, $m) === 1 && version_compare($m[1], '8.0', '>=');
    }

    public static function enabled(): bool
    {
        try {
            $section = Config::getInstance()->{self::PLUGIN};
        } catch (\Throwable $e) {
            return true;
        }
        return self::enabledBy(is_array($section) ? $section : []);
    }

    /**
     * Only an explicit off counts: 0, off, no, false and empty in any case (Matomo's INI reader may hand over PHP false).
     *
     * @param array<string, mixed> $section the plugin's config.ini section
     */
    public static function enabledBy(array $section): bool
    {
        $value = $section[self::SETTING] ?? true;
        return is_bool($value) ? $value : !in_array(strtolower(trim((string) $value)), ['', '0', 'off', 'no', 'false'], true);
    }

    public function build(ExplorationDefinition $definition, array $dimensions, int $idSite, QueryContext $context, array $resolvedFilters = [], bool $sortOutsideGrouping = false, ?array $onlyKeys = null, bool $lastIsPivot = false): array
    {
        if ($onlyKeys === null) {
            $dimensions = $this->inNumbers($definition, $dimensions, $context, $idSite, $lastIsPivot);
        }
        return parent::build($definition, $dimensions, $idSite, $context, $resolvedFilters, $sortOutsideGrouping, $onlyKeys, $lastIsPivot);
    }

    public function buildArchiveLevel(ExplorationDefinition $definition, array $dimensions, int $idSite, QueryContext $context, array $resolvedFilters, int $level, bool $sortOutsideGrouping): array
    {
        $dimensions = array_values($dimensions);
        // the deeper ones are not grouped by here: a list of their texts would be read for nothing
        $grouped = array_slice($this->inNumbers($definition, $dimensions, $context, $idSite), 0, max(1, $level));
        return parent::buildArchiveLevel($definition, [...$grouped, ...array_slice($dimensions, count($grouped))], $idSite, $context, $resolvedFilters, $level, $sortOutsideGrouping);
    }

    public function buildPivotValues(ExplorationDefinition $definition, array $dimensions, DimensionDefinition $pivot, int $idSite, QueryContext $context, array $resolvedFilters, ?int $limit, bool $sortOutsideGrouping = false, ?string $orderColumn = null): array
    {
        $all = $this->inNumbers($definition, [...array_values($dimensions), $pivot], $context, $idSite, true);
        return parent::buildPivotValues($definition, array_slice($all, 0, -1), $all[count($all) - 1], $idSite, $context, $resolvedFilters, $limit, $sortOutsideGrouping, $orderColumn);
    }

    /**
     * The dimensions with a number in place of each page URL and title; as they are where the texts are left.
     *
     * @param DimensionDefinition[] $dimensions
     * @param bool $lastIsPivot the last one is a pivot: every row has a value of it, as of a first dimension
     * @return list<DimensionDefinition>
     */
    private function inNumbers(ExplorationDefinition $definition, array $dimensions, QueryContext $context, int $idSite, bool $lastIsPivot = false): array
    {
        $dimensions = array_values($dimensions);
        if ($context->scope !== QueryContext::SCOPE_ACTION || $this->visits !== null) {
            return $dimensions;
        }
        foreach ([$dimensions[0], ...($lastIsPivot ? array_slice($dimensions, -1) : [])] as $required) {
            if ($required->scope === DimensionCatalog::SCOPE_ACTION && !in_array($required->id, self::PAGES, true)) {
                return $dimensions;
            }
        }
        foreach ($definition->filters as $filter) {
            if (!in_array($filter['operator'], ExplorationDefinition::NUMBER_OPERATORS, true)) {
                return $dimensions;
            }
        }
        $joins = [];
        foreach ($dimensions as $i => $dimension) {
            array_push($joins, ...$dimension->joins($context, 'fwde_k' . ($i + 1)));
        }
        if ($this->readsLogVisit($this->keys($dimensions, $context), $joins)) {
            return $dimensions;
        }
        return array_map(fn (DimensionDefinition $dimension): DimensionDefinition => in_array($dimension->id, self::PAGES, true)
            ? $dimension->groupedBy(
                static fn (QueryContext $c, string $alias): string => $alias . 'a.' . self::NUMBER,
                fn (QueryContext $c, string $alias): array => array_map(fn (array $join): array => $this->numbers($join, $dimension->keySql($c, $alias), $c, $idSite), $dimension->joins($c, $alias))
            )
            : $dimension, $dimensions);
    }

    /**
     * The join of log_action for a text, replaced by the texts of the period: each number with the smallest number of
     * the same text.
     *
     * @param array{table: string, tableAlias: string, joinOn: string} $join
     * @param string $text the SQL of the text, read from the join's alias
     * @return array{sql: string, bind: list<string|int>, tableAlias: string, joinOn: string, column: string}
     */
    private function numbers(array $join, string $text, QueryContext $context, int $idSite): array
    {
        $alias = $join['tableAlias'];
        if (!preg_match('/^' . $alias . '\.idaction = ' . self::ACTION . '\.(\w+)/', $join['joinOn'], $m)) {
            throw new \LogicException('not a text of an action: ' . $join['joinOn']);
        }
        $actions = self::ACTION;
        // a fingerprint of what the database compares (capitals and accents): it sorts by the beginning of a long text only.
        // Whether spaces at the end count is the column's own rule, which an empty text of it answers; where they do not,
        // neither does what weighs the same (a no-break space in some collations).
        $space = "WEIGHT_STRING(CONCAT(LEFT($text, 0), ' '))";
        $same = "SHA2(CASE WHEN LEFT($text, 0) = ' ' THEN TRIM(TRAILING $space FROM WEIGHT_STRING(TRIM(TRAILING ' ' FROM $text)))"
            . " ELSE WEIGHT_STRING($text) END, 256)";
        $texts = "SELECT DISTINCT $actions.$m[1] FROM " . ($this->prefixTable)($actions) . " AS $actions"
            . " WHERE $actions.server_time >= ? AND $actions.server_time <= ? AND $actions.idsite = ?";
        return [
            // the texts first: the other way round the database would read every text of every website
            'sql' => "SELECT $alias.idaction, $alias.type, MIN($alias.idaction) OVER (PARTITION BY $same) AS " . self::NUMBER
                . " FROM ($texts) AS $actions STRAIGHT_JOIN " . ($this->prefixTable)('log_action') . " AS $alias ON $join[joinOn] WHERE $text IS NOT NULL",
            'bind' => [$context->windowStartUtc, $context->windowEndUtc, $idSite],
            'tableAlias' => $alias,
            'joinOn' => $m[0],
            'column' => $m[1],
        ];
    }

    protected function units(array $select, array $from, string $where, array $bind, ?array $grouped, string $window, int $idSite): array
    {
        $numbers = array_values(array_filter($from, static fn ($join): bool => isset($join['sql'])));
        if ($numbers === [] || $grouped === null) {
            return parent::units($select, $from, $where, $bind, $grouped, $window, $idSite);
        }
        foreach ($numbers as $join) {
            $hasPage = $join['tableAlias'] . '.' . self::NUMBER . ' IS NOT NULL';
            if ($join['column'] !== 'idaction_url' || !(str_contains($where, " AND $hasPage") || str_contains($where, " AND ($hasPage)"))) {
                continue;
            }
            // every row has this page, so its type is known: the page is not looked up once more for every action
            $from = array_values(array_filter($from, static fn ($other): bool => !is_array($other) || $other['tableAlias'] !== 'fwde_url'));
            $select = array_map(static fn (string $sql): string => str_replace('fwde_url.', $join['tableAlias'] . '.', $sql), $select);
            break;
        }
        return [
            'sql' => $this->selectFrom($select, ($this->prefixTable)(self::ACTION) . ' AS ' . self::ACTION, $from, $idSite) . ' WHERE ' . $where . ' GROUP BY ' . self::perVisit($grouped),
            'bind' => [...array_merge(...array_column($numbers, 'bind')), ...$bind],
        ];
    }

    protected function sorted(ExplorationDefinition $definition, array $dimensions, array $aliases, QueryContext $context, string $grouped, string $orderBy, bool $outside): string
    {
        $select = [];
        $joins = '';
        foreach ($aliases as $alias) {
            $text = array_values($dimensions)[(int) substr($alias, strlen('fwde_k')) - 1]->text;
            if ($text === null) {
                $select[] = "fwde_g.$alias AS $alias";
                continue;
            }
            $select[] = $text->keySql($context, $alias) . " AS $alias";
            $joins .= ' LEFT JOIN ' . ($this->prefixTable)('log_action') . " AS {$alias}a ON {$alias}a.idaction = fwde_g.$alias";
        }
        if ($joins === '') {
            return parent::sorted($definition, $dimensions, $aliases, $context, $grouped, $orderBy, $outside);
        }
        foreach (array_keys($this->metricColumns($definition, $context->scope === QueryContext::SCOPE_ACTION)) as $column) {
            $select[] = "fwde_g.$column AS $column";
        }
        return 'SELECT ' . implode(', ', $select) . ' FROM (' . $grouped . ') AS fwde_g' . $joins . $orderBy;
    }
}
