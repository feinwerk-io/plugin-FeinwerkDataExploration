<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Container\StaticContainer;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastSources;
use Piwik\Plugins\FeinwerkDataExploration\SystemSettings;

/**
 * The limits in force: the super user's settings (the defaults when they cannot be read), which a listener of the
 * event "FeinwerkDataExploration.getLimits" may replace.
 */
final class LimitsProvider
{
    public const EVENT = 'FeinwerkDataExploration.getLimits';

    public function get(): Limits
    {
        $limits = self::fromSettings();

        /**
         * Triggered before an exploration runs. Replace $limits to change the protections (e.g. longer periods).
         *
         * @param Limits &$limits
         */
        Piwik::postEvent(self::EVENT, [&$limits]);

        return ($limits instanceof Limits ? $limits : new Limits())->withFastData(StaticContainer::get(FastSources::class)->exist());
    }

    private static function fromSettings(): Limits
    {
        try {
            $settings = new SystemSettings();
            $maxRows = (int) $settings->maxRows->getValue();
            return new Limits(
                maxDays: (int) $settings->maxDays->getValue(),
                defaultRows: min(100, $maxRows),
                maxRows: $maxRows,
                timeoutSeconds: (int) $settings->timeoutSeconds->getValue(),
                maxVisits: (int) $settings->maxVisits->getValue(),
                useReader: (bool) $settings->useReader->getValue(),
                longPeriodVisits: (int) $settings->longPeriodVisits->getValue(),
                archiveVisits: (int) $settings->archiveVisits->getValue(),
                maxHits: $settings->maxHits === null ? (new Limits())->maxHits : (int) $settings->maxHits->getValue()
            );
        } catch (\Throwable $e) {
            return new Limits();
        }
    }
}
