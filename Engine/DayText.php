<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Date;
use Piwik\Piwik;

/**
 * Days in the plugin's texts, in the current language and as the exploration page writes them (vue/src/format.ts
 * formatDate): "Dec 10, 2026", "10. Dez. 2026". A page then has one date format, whether a text comes from the server or not.
 */
final class DayText
{
    /** @param string $day YYYY-MM-DD */
    public static function day(string $day): string
    {
        // Matomo's short date names the month in every language the plugin ships in but German ("10.12.2026")
        $format = Piwik::translate('Intl_Format_Date_Short') === 'dd.MM.y' ? 'd. MMM y' : Date::DATE_FORMAT_SHORT;
        return Date::factory($day)->getLocalized($format);
    }

    /** One day, or a run of days ("Dec 10, 2026 to Dec 21, 2026"). */
    public static function run(string $from, string $to): string
    {
        return $from === $to ? self::day($from) : Piwik::translate('FeinwerkDataExploration_RawCoverageRange', [self::day($from), self::day($to)]);
    }
}
