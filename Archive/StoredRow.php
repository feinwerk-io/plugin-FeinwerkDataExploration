<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/**
 * A row of an archived exploration as stored, with the row it belongs to: light enough to hold thousands while an
 * archive is read table by table.
 */
final class StoredRow
{
    /** between the labels of a path's key; no label holds it */
    public const SEPARATOR = "\x1f";

    /** the "Others" row of its next level, when the archive cut that level */
    public ?StoredRow $others = null;

    /**
     * @param string $label the stored (folded) label
     * @param string|null $raw the stored value, null for a row without one
     * @param array<string, mixed> $columns the stored columns
     * @param int $idSubtable the stored id of its next level's table, 0 without one
     */
    public function __construct(
        public readonly ?StoredRow $parent,
        public readonly int $level,
        public readonly string $label,
        public readonly ?string $raw,
        public readonly array $columns,
        public readonly int $idSubtable
    ) {
    }

    /** @return list<string|null> the stored value of each dimension, the first one first */
    public function path(): array
    {
        $path = $this->parent !== null ? $this->parent->path() : [];
        $path[] = $this->raw;
        return $path;
    }

    /** the folded labels of its path: the same combination of another archive has the same key */
    public function key(): string
    {
        return ($this->parent !== null ? $this->parent->key() . self::SEPARATOR : '') . $this->label;
    }
}
