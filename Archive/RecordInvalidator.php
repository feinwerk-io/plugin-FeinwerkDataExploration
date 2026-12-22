<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Archive\ArchiveInvalidator;

/**
 * Matomo's invalidator for building only this plugin's records again. Matomo notes the days it has to build again for
 * every plugin (a late visit, a deleted visitor) and drops the notes of all days it marks without a segment, also when
 * only one record of one plugin is asked for. Its own reports of these days would then stay as they are. Here the notes
 * stay: the next core:archive run works them off itself.
 */
class RecordInvalidator extends ArchiveInvalidator
{
    /**
     * No types and any further parameters: compatible with Matomo's method also when that gets some.
     *
     * @param int|string $idSite
     * @param \Piwik\Date $date
     * @param mixed ...$more
     * @return bool whether a note was dropped
     */
    public function forgetRememberedArchivedReportsToInvalidate($idSite, $date, ...$more): bool
    {
        return false;
    }
}
