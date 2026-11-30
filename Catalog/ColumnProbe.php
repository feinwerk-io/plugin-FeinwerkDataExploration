<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Catalog;

use Matomo\Cache\Cache;
use Piwik\Common;
use Piwik\DbHelper;

/**
 * Tells whether a log table has a column, e.g. one another plugin adds. An active plugin whose install failed, or a
 * deactivated one, must not make the exploration query a column that is not there.
 */
class ColumnProbe
{
    /** @var callable fn(string $table): string[] */
    private $columnsOf;

    /** @var array<string, string[]> */
    private array $columns = [];

    public function __construct(?callable $columnsOf = null)
    {
        $this->columnsOf = $columnsOf
            ?? self::cached(static fn (string $table): array => array_keys(DbHelper::getTableColumns(Common::prefixTable($table))));
    }

    /**
     * A table's columns read once per request (Matomo's transient cache), not once per catalog: with Matomo's AI Agents
     * column every catalog asks for log_visit's columns, while archiving once per saved exploration and day.
     *
     * @param callable $columnsOf fn(string $table): string[]
     * @param Cache|null $cache Matomo's transient cache by default (tests pass their own)
     * @return callable fn(string $table): string[]
     */
    public static function cached(callable $columnsOf, ?Cache $cache = null): callable
    {
        return static function (string $table) use ($columnsOf, $cache): array {
            $cache ??= \Piwik\Cache::getTransientCache();
            $key = 'FeinwerkDataExploration_columns_' . $table;
            if ($cache->contains($key)) {
                return $cache->fetch($key);
            }
            $columns = $columnsOf($table);
            $cache->save($key, $columns);
            return $columns;
        };
    }

    /**
     * @param string $table without the table prefix, e.g. log_visit
     */
    public function hasColumn(string $table, string $column): bool
    {
        if (!isset($this->columns[$table])) {
            $this->columns[$table] = ($this->columnsOf)($table);
        }
        return in_array($column, $this->columns[$table], true);
    }
}
