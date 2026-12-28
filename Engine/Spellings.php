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
    /** more than one path reads so */
    private const SEVERAL = false;

    /** the most one path takes here, in bytes, measured with PHP 8.3 (its id, held by the caller too, is not counted) */
    public const BYTES_PER_PATH = 300;

    /**
     * Per reading of "ß" the one path that reads so, or SEVERAL; under '' the paths without "ß" (almost all), which read the
     * same either way and so are held once. The keys are digests: a path can hold long URLs, and an archived day has up to
     * 50,000 of them.
     *
     * @var array<string, array<string, int|string|false>>
     */
    private array $only = ['' => [], 'ss' => [], 's' => []];

    /** @param list<?string> $path the values of the row dimensions, the first one first */
    public function add(int|string $id, array $path): void
    {
        $keys = self::keys($path);
        foreach ($keys['ss'] === $keys['s'] ? ['' => $keys['s']] : $keys as $reading => $key) {
            $this->only[$reading][$key] = ($this->only[$reading][$key] ?? $id) === $id ? $id : self::SEVERAL;
        }
    }

    /** @param list<?string> $path */
    public function find(array $path): int|string|null
    {
        $found = null;
        foreach (self::keys($path) as $reading => $key) {
            foreach (['', $reading] as $held) {
                $id = $this->only[$held][$key] ?? null;
                if ($id === self::SEVERAL || ($id !== null && $found !== null && $id !== $found)) {
                    return null;
                }
                $found ??= $id;
            }
        }
        return $found;
    }

    /**
     * @param list<?string> $path
     * @return array{ss: string, s: string} per reading of "ß" the path's key
     */
    private static function keys(array $path): array
    {
        $plain = array_map(static function (?string $value): ?string {
            if ($value === null) {
                return null;
            }
            $plain = strtr((string) ReportLevels::fold($value), ['æ' => 'ae', 'œ' => 'oe', 'ø' => 'o', 'ł' => 'l', 'đ' => 'd', 'ı' => 'i']);
            return rtrim((string) preg_replace('/[\x{10000}-\x{10FFFF}]/u', "\u{FFFD}", $plain), ' ');
        }, $path);
        $key = static fn (string $sharpS): string => md5(serialize(array_map(
            static fn (?string $value): ?string => $value === null ? null : str_replace('ß', $sharpS, $value),
            $plain
        )), true);
        return ['ss' => $key('ss'), 's' => $key('s')];
    }
}
