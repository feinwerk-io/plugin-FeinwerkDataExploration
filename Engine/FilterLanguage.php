<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Container\StaticContainer;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ConditionLanguage;
use Piwik\Translation\Translator;

/**
 * The language in which text conditions on translated values (weekday, country, channel type ...) are read: the
 * condition "Country is Deutschland" compares the labels of one language. By default the asking user's; a saved
 * exploration's report reads them in its owner's language, as its archive does, so every viewer gets what the owner
 * saved. Results with such conditions are cached per language (Explorer).
 */
final class FilterLanguage
{
    private static ?string $language = null;

    /**
     * Runs $fn with text conditions read in the language of user $login (the current user's when that user has none).
     *
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public static function ofUser(string $login, callable $fn): mixed
    {
        return self::in(ConditionLanguage::ofUser($login), $fn);
    }

    /**
     * Runs $fn with text conditions read in $language (the current user's when '').
     *
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public static function in(string $language, callable $fn): mixed
    {
        $before = self::$language;
        self::$language = $language === '' ? null : $language;
        try {
            return $fn();
        } finally {
            self::$language = $before;
        }
    }

    /** The language text conditions are read in now. */
    public static function current(): string
    {
        return self::$language ?? (string) StaticContainer::get(Translator::class)->getCurrentLanguage();
    }

    /**
     * Runs $fn with Matomo's translator in that language: the labels the conditions are compared with.
     *
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public static function translating(callable $fn): mixed
    {
        $translator = StaticContainer::get(Translator::class);
        $before = (string) $translator->getCurrentLanguage();
        if (self::$language === null || self::$language === $before) {
            return $fn();
        }
        $translator->setCurrentLanguage(self::$language);
        try {
            return $fn();
        } finally {
            $translator->setCurrentLanguage($before);
        }
    }
}
