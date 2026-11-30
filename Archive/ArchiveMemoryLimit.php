<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/** A day of a saved exploration refused for memory (MemoryBudget): no record, no marker, the day goes on the retry list. */
final class ArchiveMemoryLimit extends \RuntimeException
{
}
