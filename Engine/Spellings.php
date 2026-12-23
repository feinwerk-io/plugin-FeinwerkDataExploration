<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

/**
 * Finds the value the database chose for another one it took for the same: collations also put together "ß" with "ss" or
 * with "s", letters such as "ø" with their plain ones, symbols beyond the first plane (emoji) with each other, and leave
 * spaces at the end out. Which of these a database does is up to its collation. So a value is found only where a single
 * one fits, and only for a value that is known to be part of another one's group: this never says that two values are the
 * same.
 */
final class Spellings
{
    /** "ß" is "ss" in some collations and "s" in others, never both */
    private const SHARP_S = ['ss', 's'];

    /** @var array<string, array<string, array<int|string, true>>> per reading of "ß": key => the paths that read so */
    private array $paths = [];

    /** @param list<?string> $path the values of the row dimensions, the first one first */
    public function add(int|string $id, array $path): void
    {
        foreach (self::SHARP_S as $sharpS) {
            $this->paths[$sharpS][self::key($path, $sharpS)][$id] = true;
        }
    }

    /** @param list<?string> $path */
    public function find(array $path): int|string|null
    {
        $found = [];
        foreach (self::SHARP_S as $sharpS) {
            $found += $this->paths[$sharpS][self::key($path, $sharpS)] ?? [];
        }
        return count($found) === 1 ? array_key_first($found) : null;
    }

    private static function key(array $path, string $sharpS): string
    {
        return serialize(array_map(static function (?string $value) use ($sharpS): ?string {
            if ($value === null) {
                return null;
            }
            $plain = strtr((string) ReportLevels::fold($value), [
                'ß' => $sharpS, 'æ' => 'ae', 'œ' => 'oe', 'ø' => 'o', 'ł' => 'l', 'đ' => 'd', 'ı' => 'i',
            ]);
            return rtrim((string) preg_replace('/[\x{10000}-\x{10FFFF}]/u', "\u{FFFD}", $plain), ' ');
        }, $path));
    }
}
