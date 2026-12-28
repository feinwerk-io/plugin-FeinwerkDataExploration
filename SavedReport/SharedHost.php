<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\SavedReport;

/**
 * The host all URLs of a list share. Matomo keeps page URLs without their protocol ("shop.example/basket"), downloads and
 * outlinks with it; there it counts to the host, because the same path over http and https are two rows, which would look
 * alike. While every row starts with the same host, a table shows the paths and names the host once in its heading, as
 * the exploration page does (vue/src/urlHost.ts, the same rule).
 */
final class SharedHost
{
    /** the dimensions whose values are URLs (URL_DIMENSIONS in vue/src/urlHost.ts) */
    public const URL_DIMENSIONS = ['pageUrl', 'entryPageUrl', 'exitPageUrl', 'downloadUrl', 'outlinkUrl'];

    private const HOST = '~^((?:https?://)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?)(?=[/?#]|$)~i';

    /**
     * @param iterable<string> $values without the rows that are no value ("Others", "... not defined")
     * @return string|null the host every value starts with, null when they differ or one is no such URL
     */
    public static function of(iterable $values): ?string
    {
        $shared = null;
        foreach ($values as $value) {
            $host = self::hostOf($value);
            if ($host === null || ($shared !== null && $host !== $shared)) {
                return null;
            }
            $shared = $host;
        }
        return $shared;
    }

    /** the value without that host ("/" for the host alone); any other value as it is */
    public static function without(string $value, string $host): string
    {
        if (self::hostOf($value) !== $host) {
            return $value;
        }
        $path = substr($value, strlen($host));
        return $path === '' ? '/' : $path;
    }

    private static function hostOf(string $value): ?string
    {
        return preg_match(self::HOST, $value, $match) === 1 ? $match[1] : null;
    }
}
