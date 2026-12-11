<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/**
 * PHP's memory as the archiving checks read it: the configured limit and the memory in use. A service (Matomo's
 * container), so a test can stand in for a nearly full process.
 */
class PhpMemory
{
    /** PHP's memory_limit as configured ("768M", "-1") */
    public function limit(): string
    {
        return (string) ini_get('memory_limit');
    }

    /** the memory PHP holds from the system (bytes), which memory_limit is checked against */
    public function usage(): int
    {
        return memory_get_usage(true);
    }

    /** gives memory PHP freed back to the system (a host may disable the function: then nothing is given back) */
    public function freeCaches(): void
    {
        if (function_exists('gc_mem_caches')) {
            gc_mem_caches();
        }
    }
}
