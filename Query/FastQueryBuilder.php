<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Query;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\MetricCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;

/**
 * The same questions for a fast copy of the raw data (Fast\FastData), whose engine is DuckDB inside MariaDB.
 *
 * - Texts of log_action (page URLs, titles, events) are grouped by a number that is the same for every spelling the
 *   database counts as one text; their names are looked up at the end, for the grouped rows only: fwde_k<n> is the text
 *   and fwde_n<n> its number.
 * - Texts of the visit or action itself (keywords, cities, custom dimensions) are grouped as the engine compares them, or
 *   by their exact form where it finds different words equal: fwde_h<n> is that key.
 * - The follow-up queries (comparison rows, "Others", levels, pivot cells, trend lines) are asked with these keys.
 * - Conditions on numbers and the sorting come after the names, in an outer query.
 * - The segment is a list of visits or actions, so its joins never repeat a row.
 * - Forms the engine does not know or reads in another way are written differently (the protected methods).
 */
final class FastQueryBuilder extends ExplorationQueryBuilder
{
    /** the column of log_action in the copy: one number for every spelling of a text */
    public const SPELLING = 'fw_spelling';

    /** between the keys of a row written as one text; no part of it can begin inside another one */
    private const BETWEEN = '|~=';

    /** how a space is written there */
    private const SPACE = '|~-';

    /** the kinds of labels whose stored values are free texts, not codes */
    private const FREE_TEXTS = ['raw', 'trimmed', 'campaign', 'channelGroup', 'city', 'deviceModel'];

    /**
     * Letters beyond those the engine takes for each other exactly as Matomo's tables do (e and É): it drops marks that
     * make another letter elsewhere, as in Cyrillic, Japanese, Thai, Hindi, Hebrew or Arabic. Also the letters that some
     * tables take for two others (ß, æ, œ, ĳ), so a row is found again whatever the engine makes of them, and the hyphen
     * nobody sees, which is nothing in some tables: the engine refuses it. The letters themselves, not their codes: a
     * backslash in the SQL text means something else from one connection to the other.
     */
    private const OTHER_LETTERS = "[^ -~\u{A1}-\u{A9}\u{AB}\u{AC}\u{AE}-\u{B1}\u{B4}\u{B6}-\u{B8}\u{BB}-\u{C5}\u{C7}-\u{CF}\u{D1}-\u{D7}\u{D9}-\u{DE}\u{E0}-\u{E5}\u{E7}-\u{EF}\u{F1}-\u{F7}\u{F9}-\u{10F}"
        . "\u{112}-\u{125}\u{128}-\u{130}\u{134}-\u{13E}\u{143}-\u{151}\u{154}-\u{17E}\u{1E00}-\u{1E9A}\u{1EA0}-\u{1EF9}\u{2010}\u{2012}-\u{2023}\u{2026}\u{2030}-\u{203A}"
        . "\u{20AC}\u{2122}\u{4E00}-\u{9FFC}\u{AC00}-\u{D7A3}]";

    /** the engine chooses the order itself */
    protected const VISIT_JOIN = 'INNER JOIN';

    // no row comes twice here, so rows are added up instead of counted by their id
    protected const ACTION_MEASURES = [
        'nb_pageviews' => ['fwde_pageviews', 'SUM(CASE WHEN ' . self::IS_PAGEVIEW . ' THEN 1 ELSE 0 END)'],
        'nb_events' => ['fwde_events', 'SUM(CASE WHEN ' . self::IS_EVENT . ' THEN 1 ELSE 0 END)'],
        'sum_event_value' => ['fwde_event_value', 'SUM(CASE WHEN ' . self::IS_EVENT . ' THEN log_link_visit_action.custom_float ELSE 0 END)'],
        'nb_downloads' => ['fwde_downloads', 'SUM(CASE WHEN fwde_url.type = 3 THEN 1 ELSE 0 END)'],
        'nb_outlinks' => ['fwde_outlinks', 'SUM(CASE WHEN fwde_url.type = 2 THEN 1 ELSE 0 END)'],
        'nb_searches' => ['fwde_searches', 'SUM(CASE WHEN fwde_search.idaction IS NOT NULL THEN 1 ELSE 0 END)'],
        'events_with_value' => ['fwde_events_with_value', 'SUM(CASE WHEN ' . self::IS_EVENT . ' AND log_link_visit_action.custom_float IS NOT NULL THEN 1 ELSE 0 END)'],
    ] + parent::ACTION_MEASURES;

    /**
     * @param bool $segmented whether $segmentedSelect has a segment; without one it is not asked
     * @param array<string, DimensionDefinition> $hidden by id: the dimensions of conditions that are not shown
     */
    public function __construct(callable $segmentedSelect, callable $prefixTable, ?MetricCatalog $metrics = null, private readonly bool $segmented = true, array $hidden = [])
    {
        parent::__construct($segmentedSelect, $prefixTable, $metrics);
        $this->hidden = $hidden;
    }

    /**
     * The result has fwde_n<n> or fwde_h<n> beside fwde_k<n> for texts. $onlyKeys names a text by that key.
     */
    public function build(ExplorationDefinition $definition, array $dimensions, int $idSite, QueryContext $context, array $resolvedFilters = [], bool $sortOutsideGrouping = false, ?array $onlyKeys = null, bool $lastIsPivot = false): array
    {
        $keys = $this->keys($dimensions, $context);
        $aliases = array_keys($keys);
        $stageA = $this->stageA($definition, $dimensions, $keys, $idSite, $context, $resolvedFilters, false, null, null, $lastIsPivot);
        if ($onlyKeys !== null) {
            return $this->restricted($definition, $aliases, $stageA, $idSite, $context, $onlyKeys);
        }
        [$sql, $bind] = $this->stageB($definition, $aliases, $stageA, $idSite, $context);
        $sql .= self::groupBy($aliases, $stageA);
        [$sql, $names] = $this->named($definition, $dimensions, $aliases, $sql, $context);

        $where = [];
        foreach (FilterClauses::of($definition) as $clause) {
            if (!$clause['number']) {
                continue;
            }
            [$condition, $conditionBind] = self::clauseSql($clause, function (int $i, array &$conditionBind) use ($definition, $dimensions, $resolvedFilters, $names): ?string {
                $filter = $definition->filters[$i];
                if (in_array($filter['operator'], ExplorationDefinition::NUMBER_OPERATORS, true)) {
                    $conditionBind[] = $filter['value'];
                    return 'fwde_g.' . $filter['target'] . ' ' . self::NUMBER_SQL[$filter['operator']] . ' ?';
                }
                return $this->textCondition($filter, $i, $dimensions, $names['fwde_k' . self::labelKey($filter['target'])], $resolvedFilters, $conditionBind);
            });
            if ($condition !== null) {
                $where[] = $condition;
                array_push($bind, ...$conditionBind);
            }
        }
        $sql .= $where === [] ? '' : ' WHERE ' . implode(' AND ', $where);

        $sort = in_array($definition->sortColumn, ExplorationDefinition::LABEL_COLUMNS, true)
            ? $names['fwde_k' . self::labelKey($definition->sortColumn)]
            : 'fwde_g.' . $definition->sortColumn;
        $orderBy = [$sort . ' ' . strtoupper($definition->sortOrder)];
        foreach ($names as $name) {
            if ($name !== $sort) {
                $orderBy[] = $name . ' ASC';
            }
        }
        return ['sql' => $sql . ' ORDER BY ' . implode(', ', $orderBy) . ' LIMIT ' . $definition->limit, 'bind' => $bind];
    }

    public function buildPivotValues(ExplorationDefinition $definition, array $dimensions, DimensionDefinition $pivot, int $idSite, QueryContext $context, array $resolvedFilters, ?int $limit, bool $sortOutsideGrouping = false, ?string $orderColumn = null): array
    {
        [$all, $keys, $alias] = $this->withPivot($dimensions, $pivot, $context);
        $stageA = $this->stageA($definition, $all, $keys, $idSite, $context, $resolvedFilters, false, null, [$alias], true);
        [$sql, $bind] = $this->stageB($definition, [$alias], $stageA, $idSite, $context);
        [$sql, $names] = $this->named($definition, $all, [$alias], $sql . self::groupBy([$alias], $stageA), $context);
        $byName = $names[$alias] . ' ASC';
        $orderBy = $limit === null ? $byName
            : 'fwde_g.' . ($orderColumn ?? $definition->metricIds[0]) . ' DESC, ' . $byName . ' LIMIT ' . $limit;
        return ['sql' => $sql . ' ORDER BY ' . $orderBy, 'bind' => $bind];
    }

    /**
     * The grouped rows with the names of their texts.
     *
     * @param DimensionDefinition[] $dimensions the dimension of fwde_k<n> is the n-th
     * @param string[] $aliases the keys the rows are grouped by
     * @param string $grouped stage B with its GROUP BY
     * @return array{0: string, 1: array<string, string>} the SELECT up to its joins; by key alias the SQL of the value
     */
    private function named(ExplorationDefinition $definition, array $dimensions, array $aliases, string $grouped, QueryContext $context): array
    {
        $names = [];
        $select = [];
        $joins = '';
        foreach ($aliases as $alias) {
            $number = substr($alias, strlen('fwde_k'));
            $dimension = array_values($dimensions)[(int) $number - 1];
            if (!$dimension->readsActionText()) {
                $isText = self::isFreeText($dimension);
                $names[$alias] = 'fwde_g.' . ($isText ? 'fwde_i' . $number : $alias);
                $select[] = $names[$alias] . ' AS ' . $alias;
                if ($isText) {
                    $select[] = 'fwde_g.' . $alias . ' AS fwde_h' . $number;
                }
                continue;
            }
            // keySql() reads the text from the table alias "<alias>a"
            $names[$alias] = $dimension->keySql($context, 'fwde_x' . $number);
            $select[] = $names[$alias] . ' AS ' . $alias;
            $select[] = 'fwde_g.' . $alias . ' AS fwde_n' . $number;
            $joins .= ' LEFT JOIN ' . ($this->prefixTable)('log_action') . ' AS fwde_x' . $number . 'a ON fwde_x' . $number . 'a.idaction = fwde_g.fwde_i' . $number;
        }
        foreach ([...$definition->metricIds, self::VISITS] as $column) {
            $select[] = 'fwde_g.' . $column . ' AS ' . $column;
        }
        return ['SELECT ' . implode(', ', $select) . ' FROM (' . $grouped . ') AS fwde_g' . $joins, $names];
    }

    /**
     * The rows are grouped by their keys first; only then each group is matched with its row, so the comparison with
     * the rows of the table (up to 1,000, by date alone every day) runs for some thousand groups instead of millions of visits or actions.
     */
    protected function restricted(ExplorationDefinition $definition, array $aliases, array $stageA, int $idSite, QueryContext $context, array $onlyKeys, bool $byTime = false, ?array $pivot = null): array
    {
        $grouped = array_merge($aliases, $byTime ? ['fwde_t'] : []);
        $matchesPivot = $pivot !== null && !$pivot['others'] && $pivot['keys'] !== [];
        if ($matchesPivot) {
            $grouped[] = $pivot['alias'];
        }
        // the names are known to the caller
        unset($stageA['beside']);
        [$inner, $innerBind] = $this->stageB($definition, $grouped, $stageA, $idSite, $context);
        $where = $onlyKeys === [] ? ['1 = 0'] : $this->amongKeys($aliases, $onlyKeys, $innerBind);
        if ($pivot !== null) {
            [$pivotSql, $pivotBind] = $this->pivotCondition($pivot['alias'], $pivot['keys'], $pivot['others']);
            $where[] = $pivotSql;
            array_push($innerBind, ...$pivotBind);
        }
        $inner .= ' WHERE ' . implode(' AND ', $where) . ' GROUP BY ' . implode(', ', array_map(static fn (string $alias): string => 'fwde_a.' . $alias, $grouped));

        $bind = [];
        $whens = [];
        foreach ($onlyKeys as $index => $keys) {
            $parts = [];
            foreach ($aliases as $i => $alias) {
                $parts[] = $this->sameKey('fwde_g.' . $alias, $keys[$i] ?? null, $bind);
            }
            $whens[] = 'WHEN ' . implode(' AND ', $parts) . ' THEN ' . (int) $index;
        }
        $select = [($whens === [] ? 'NULL' : 'CASE ' . implode(' ', $whens) . ' END') . ' AS fwde_row'];
        if ($pivot !== null) {
            $pivotWhens = [];
            foreach ($matchesPivot ? array_values($pivot['keys']) : [] as $index => $key) {
                $pivotWhens[] = 'WHEN ' . $this->sameKey('fwde_g.' . $pivot['alias'], $key, $bind) . ' THEN ' . (int) $index;
            }
            $select[] = ($pivotWhens === [] ? 'NULL' : 'CASE ' . implode(' ', $pivotWhens) . ' END') . ' AS fwde_p';
        }
        if ($byTime) {
            $select[] = 'fwde_g.fwde_t AS fwde_t';
        }
        foreach ([...$definition->metricIds, self::VISITS] as $column) {
            $select[] = 'fwde_g.' . $column . ' AS ' . $column;
        }
        return [
            'sql' => 'SELECT * FROM (SELECT ' . implode(', ', $select) . ' FROM (' . $inner . ') AS fwde_g) AS fwde_r WHERE fwde_r.fwde_row IS NOT NULL',
            'bind' => array_merge($bind, $innerBind),
        ];
    }

    /** With the website: the copy looks a visit up in a list of all of them, which then holds this website's visits only. */
    protected function visitLookup(string $alias, string $idVisit, int $idSite): string
    {
        return parent::visitLookup($alias, $idVisit, $idSite) . ' AND ' . $alias . '.idsite = ' . $idSite;
    }

    /**
     * The joins as they are; the segment as a list of the visits or actions it selects. What belongs to the visit (device,
     * country, referrer) is the same for all its pages, so it is read after they are grouped: carried through the
     * grouping it took three times as long and more memory than a question may have.
     */
    protected function units(array $select, array $from, string $where, array $bind, ?array $grouped, string $window, int $idSite): array
    {
        $ofVisit = $grouped === null ? [] : array_filter(array_intersect_key($select, array_flip($grouped)), static fn (string $sql): bool =>
            str_contains($sql, self::VISIT . '.') && !str_contains($sql, self::ACTION . '.') && !str_contains($sql, 'fwde_'));
        if ($ofVisit !== []) {
            $inner = array_diff_key($select, $ofVisit);
            if (!str_contains(implode(' ', [...$inner, $where, ...array_column($from, 'joinOn')]), self::VISIT . '.')) {
                $from = array_values(array_filter($from, static fn ($join): bool => $join !== self::VISIT));
            }
            $units = $this->units($inner, $from, $where, $bind, array_values(array_diff($grouped, array_keys($ofVisit))), $window, $idSite);
            foreach (array_keys($inner) as $alias) {
                $select[$alias] = 'fwde_b.' . $alias;
            }
            return ['sql' => 'SELECT ' . self::columns($select) . ' FROM (' . $units['sql'] . ') AS fwde_b LEFT JOIN ' . ($this->prefixTable)(self::VISIT)
                . ' AS ' . self::VISIT . ' ON ' . $this->visitLookup(self::VISIT, 'fwde_b.fwde_idvisit', $idSite), 'bind' => $units['bind']];
        }
        $base = $from[0];
        $sql = $this->selectFrom($select, ($this->prefixTable)($base) . ' AS ' . $base, $from, $idSite) . ' WHERE ' . $where;
        if ($this->visits !== null && $grouped !== null) {
            $visits = ($this->visits)(array_slice($bind, 0, 3));
            $sql .= ' AND ' . $base . '.idvisit IN (' . $visits['sql'] . ')';
            array_push($bind, ...$visits['bind']);
        } elseif ($this->segmented) {
            // actions where actions are counted: a segment on a page selects its page views here, not the whole visit
            $number = $base . ($base === self::ACTION ? '.idlink_va' : '.idvisit');
            $segment = ($this->segmentedSelect)($number, [$base], $window, array_slice($bind, 0, 3), null);
            $sql .= ' AND ' . $number . ' IN (' . $segment['sql'] . ')';
            array_push($bind, ...$segment['bind']);
        }
        return ['sql' => $sql . ($grouped === null ? '' : ' GROUP BY ' . self::perVisit($grouped)), 'bind' => $bind];
    }

    /** @param array{beside: array<string, array{0: string, 1: bool}>} $stageA */
    private static function groupBy(array $aliases, array $stageA): string
    {
        $columns = $aliases;
        foreach ($aliases as $alias) {
            if ($stageA['beside'][$alias][1] ?? false) {
                $columns[] = $stageA['beside'][$alias][0];
            }
        }
        return ' GROUP BY ' . implode(', ', array_map(static fn (string $column): string => 'fwde_a.' . $column, $columns));
    }

    private static function isFreeText(DimensionDefinition $dimension): bool
    {
        return !$dimension->readsActionText() && in_array($dimension->labelKind, self::FREE_TEXTS, true) && !in_array($dimension->id, self::NO_TEXTS, true);
    }

    protected function groupKey(DimensionDefinition $dimension, QueryContext $context, string $alias): string
    {
        if ($dimension->readsActionText()) {
            return $alias . 'a.' . self::SPELLING;
        }
        $key = parent::groupKey($dimension, $context, $alias);
        if (!self::isFreeText($dimension)) {
            return $key;
        }
        // most texts have no letter beyond ASCII, which is quick to see
        return 'CASE WHEN LENGTH(' . $key . ') = CHAR_LENGTH(' . $key . ') THEN ' . $key
            . ' WHEN ' . $key . " REGEXP '" . self::OTHER_LETTERS . "' THEN " . self::hashSql($key) . ' ELSE ' . $key . ' END';
    }

    /** The engine takes more letters for one than Matomo's tables do: DISTINCT would name only one of two such words. */
    protected function spellings(DimensionDefinition $dimension, string $key): string
    {
        return self::isFreeText($dimension) ? ' GROUP BY ' . $key . ', ' . self::hashSql($key) : '';
    }

    /**
     * Beside the number of a text its smallest idaction among the rows of the question (the name is then one of this
     * website and period), beside the key of a free text the text.
     */
    protected function besideKeys(array $aliases, array $dimensions, QueryContext $context): array
    {
        $beside = [];
        foreach ($aliases as $alias) {
            $number = substr($alias, strlen('fwde_k'));
            $dimension = $dimensions[(int) $number - 1];
            if ($dimension->readsActionText()) {
                $idAction = $alias . 'a.idaction';
                $beside[$alias] = ['fwde_i' . $number, $context->scope === QueryContext::SCOPE_ACTION ? 'MIN(' . $idAction . ')' : $idAction, false];
            } elseif (self::isFreeText($dimension)) {
                $beside[$alias] = ['fwde_i' . $number, $dimension->keySql($context, $alias), true];
            }
        }
        return $beside;
    }

    /**
     * With several dimensions the keys of a row are written as one text and looked up in a list, which takes as long for
     * a thousand rows as for one; compared key by key they took minutes on a large website. The text compares as its keys
     * do ("Shoes" and "shoes" are one). A key the engine takes as no value, or that holds one of the marks, stands there as
     * its hash; the rows with a hash in the same places share a list, so there is never a condition per row. A space is
     * written as a mark: with a space in one of the values the engine looks for the other kinds of a space in every row,
     * which takes more than twice as long, and a key with one of those is a hash already (groupKey()).
     */
    protected function isShown(array $aliases, array $shownKeys, array &$bind): string
    {
        if (count($aliases) === 1) {
            return implode(' AND ', $this->amongKeys($aliases, $shownKeys, $bind));
        }
        $lists = [];
        foreach ($shownKeys as $keys) {
            $written = [];
            $texts = [];
            foreach ($aliases as $i => $alias) {
                $key = 'fwde_a.' . $alias;
                $value = $keys[$i] ?? null;
                $isHashed = is_string($value) && (self::isNoValue($value) || str_contains($value, self::BETWEEN) || str_contains($value, self::SPACE));
                $written[] = "CASE WHEN $key IS NULL THEN 'n' ELSE CONCAT('v', " . ($isHashed ? self::hashSql($key) : $key) . ') END';
                $texts[] = $value === null ? 'n' : 'v' . ($isHashed ? self::hash($value) : $value);
            }
            $lists["CONCAT_WS('" . self::BETWEEN . "', " . implode(', ', $written) . ')'][] = implode(self::BETWEEN, $texts);
        }
        $marked = [];
        foreach ($lists as $written => $texts) {
            $hasSpace = array_filter($texts, static fn (string $text): bool => str_contains($text, ' ')) !== [];
            $marked[$hasSpace ? "REPLACE($written, ' ', '" . self::SPACE . "')" : $written] = $hasSpace ? str_replace(' ', self::SPACE, $texts) : $texts;
        }
        return $this->amongLists($marked, $bind);
    }

    protected function sameKey(string $key, int|string|null $value, array &$bind): string
    {
        if ($value === null) {
            return $key . ' IS NULL';
        }
        [$written, $bind[]] = self::comparable($key, $value);
        return $written . ' = ?';
    }

    protected function among(string $key, array $values, array &$bind): string
    {
        $lists = [];
        foreach ($values as $value) {
            [$written, $text] = self::comparable($key, $value);
            $lists[$written][] = $text;
        }
        return $this->amongLists($lists, $bind);
    }

    /** @param non-empty-array<string, non-empty-list<int|string>> $lists the values by the SQL they are compared with */
    private function amongLists(array $lists, array &$bind): string
    {
        $tests = [];
        foreach ($lists as $written => $values) {
            $tests[] = parent::among($written, $values, $bind);
        }
        return count($tests) === 1 ? $tests[0] : '(' . implode(' OR ', $tests) . ')';
    }

    /**
     * How a key is compared with a value: as it is, by its hash where the engine takes the value as none, and with a mark
     * behind a space at its end, which is none either.
     *
     * @return array{0: string, 1: int|string} the SQL for the key, the value beside it
     */
    private static function comparable(string $key, int|string $value): array
    {
        if (is_int($value)) {
            return [$key, $value];
        }
        if (self::isNoValue($value)) {
            return [self::hashSql($key), self::hash($value)];
        }
        return str_ends_with($value, ' ') ? ['CONCAT(' . $key . ", '.')", $value . '.'] : [$key, $value];
    }

    /** The hash of a key: the same for capitals and small letters, which the engine groups as one row. */
    private static function hashSql(string $key): string
    {
        return 'MD5(LOWER(' . $key . '))';
    }

    /** The hash of a value as hashSql() makes it of the key. */
    private static function hash(string $value): string
    {
        return md5(mb_strtolower($value));
    }

    /**
     * Whether the engine refuses a text as a value wherever it stands: a control character in it (a tab, a line break), a
     * capital sharp s or a long s, which groupKey() leaves as they are because REGEXP takes them for small letters.
     */
    private static function isNoValue(string $value): bool
    {
        return preg_match('/[\x00-\x1F\x7F]|\xE1\xBA\x9E|\xC5\xBF/', $value) === 1;
    }

    protected function rate(string $numerator, string $denominator, int $digits): string
    {
        // half up in whole numbers, as Matomo's tables round: the engine divides as floating point numbers, where 0.125
        // becomes 0.12
        $factor = 10 ** $digits;
        $sum = '(2 * ' . $factor . ' * ' . $numerator . ' + ' . $denominator . ')';
        $double = '(2 * ' . $denominator . ')';
        return '(' . $sum . ' - ' . $sum . ' % ' . $double . ') / ' . $double . ' / ' . $factor;
    }

    protected function visitorsPerDay(string $idVisitor, string $day): string
    {
        return 'COUNT(DISTINCT CONCAT(HEX(' . $idVisitor . '), ' . $day . '))';
    }
}
