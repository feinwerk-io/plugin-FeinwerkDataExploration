<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;

/**
 * A saved exploration that cannot be shown as a report right now (saved reports): its state no longer
 * resolves on the website (a dimension is gone, no metric is left), or the period is longer than an exploration may
 * cover (400), or the period is too large to compute live and Matomo's archive does not hold it yet (ArchiveNotReady,
 * 503). The message is translated; Email Reports Pro recognises the class to show it in its e-mail, Matomo's own
 * scheduled e-mail leaves such a report out.
 */
final class SavedReportUnavailable extends ExplorationException
{
    /** The same refusal as this class, a client's error (400). */
    public static function of(ExplorationException $e): self
    {
        return new self($e->getTranslationKey(), $e->getParams(), 400, $e->getMore());
    }
}
