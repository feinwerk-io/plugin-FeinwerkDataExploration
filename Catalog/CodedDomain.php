<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Catalog;

use DeviceDetector\Parser\Device\AbstractDeviceParser;
use Piwik\Container\StaticContainer;
use Piwik\Intl\Data\Provider\RegionDataProvider;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LabelFilterResolver;

/**
 * Every code of a dimension whose labels Matomo translates and whose codes are all known: weekday, hour, visitor type,
 * "converted", channel type (the plugin's fixed lists), continent, country (Matomo's lists, with its extra codes such as
 * "eu") and device type (DeviceDetector's). A condition on such a dimension can be stored as codes ("in", "notIn") and
 * means the same rows in every language. Language (any language tag can arrive, Matomo lists some), region and city
 * have no full list, browser, operating system and device names are not translated: their conditions stay text.
 */
final class CodedDomain
{
    /** label kinds whose every code Matomo lists */
    private const LISTED = ['continent', 'country', 'deviceType'];

    /** @var array<string, list<string>> by label kind, once per request */
    private static array $listed = [];

    /** @return list<string>|null the dimension's codes, null when its conditions stay text */
    public static function of(DimensionDefinition $dimension): ?array
    {
        if (isset(LabelFilterResolver::STATIC_DOMAINS[$dimension->id])) {
            return array_map('strval', LabelFilterResolver::STATIC_DOMAINS[$dimension->id]);
        }
        if (!in_array($dimension->labelKind, self::LISTED, true)) {
            return null;
        }
        try {
            return self::$listed[$dimension->labelKind] ??= self::listed($dimension->labelKind);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * The codes of $value (a list, or codes joined by ","), in their order, without duplicates and without codes the
     * dimension does not have; '' when none is left.
     *
     * @param string|list<string> $value
     * @param list<string> $domain
     */
    public static function pick($value, array $domain): string
    {
        $codes = is_array($value) ? $value : explode(',', (string) $value);
        $known = array_flip($domain);
        $picked = [];
        foreach ($codes as $code) {
            if (!is_scalar($code)) {
                continue;
            }
            $code = trim((string) $code);
            if ($code !== '' && isset($known[$code]) && !in_array($code, $picked, true)) {
                $picked[] = $code;
            }
        }
        return implode(',', $picked);
    }

    /** @return list<string> */
    private static function listed(string $kind): array
    {
        switch ($kind) {
            case 'country':
                // with Matomo's extra codes ("eu", "uk" ...); the dimension reads "xx" as no value and "ti" as China
                $countries = array_keys(StaticContainer::get(RegionDataProvider::class)->getCountryList(true));
                return array_values(array_diff(array_map('strval', $countries), ['xx', 'ti']));
            case 'continent':
                $continents = array_unique(array_values(StaticContainer::get(RegionDataProvider::class)->getCountryList(true)));
                return array_values(array_diff(array_map('strval', $continents), ['unk']));
            case 'deviceType':
                return array_map('strval', array_values(AbstractDeviceParser::getAvailableDeviceTypes()));
        }
        return [];
    }
}
