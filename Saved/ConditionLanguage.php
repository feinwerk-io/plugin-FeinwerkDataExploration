<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Container\StaticContainer;
use Piwik\Option;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\LanguagesManager\Model as LanguagesModel;
use Piwik\Translation\Translator;

/**
 * The language a saved exploration's conditions on translated values ("Weekday is Freitag") are read in: its owner's.
 * An exploration that went to another user when its owner was deleted keeps the language its conditions were written
 * in, as long as they stay as written; once its new owner changes them they are in the new owner's words.
 */
final class ConditionLanguage
{
    /** one map for every kept language: {idsaved: {language, conditions}}, read once per request */
    private const OPTION = 'fw_dataexploration.condition_languages';

    /** @param array<string, mixed> $row a saved exploration as SavedExplorationStore lists it (state decoded) */
    public static function ofRow(array $row): string
    {
        $state = is_array($row['state'] ?? null) ? $row['state'] : [];
        return self::of((int) ($row['idsaved'] ?? 0), self::conditionsKey($state), (string) ($row['login'] ?? ''));
    }

    public static function ofExploration(ArchivedExploration $exploration): string
    {
        return self::of($exploration->idSaved, $exploration->conditionsKey, $exploration->owner);
    }

    /** The language kept for these conditions as they are written, else the owner's ('' when unknown). */
    public static function of(int $idSaved, string $conditionsKey, string $owner): string
    {
        $kept = self::kept()[(string) $idSaved] ?? null;
        if (is_array($kept) && ($kept['conditions'] ?? null) === $conditionsKey && is_string($kept['language'] ?? null) && $kept['language'] !== '') {
            return $kept['language'];
        }
        return self::ofUser($owner);
    }

    /** A user's language ('' when unknown or when Matomo cannot say). */
    public static function ofUser(string $login): string
    {
        try {
            return (string) ((new LanguagesModel())->getLanguageForUser($login) ?: '');
        } catch (\Throwable $e) {
            return '';
        }
    }

    /** A user's language, or Matomo's default language for a user who never chose one. */
    public static function ofUserOrDefault(string $login): string
    {
        $language = self::ofUser($login);
        if ($language !== '') {
            return $language;
        }
        try {
            return (string) StaticContainer::get(Translator::class)->getDefaultLanguage();
        } catch (\Throwable $e) {
            return '';
        }
    }

    /** The key of a saved state's conditions: a kept language belongs to them as written. */
    public static function conditionsKey(array $state): string
    {
        return md5((string) json_encode([(string) ($state['fwdeFilters'] ?? ''), (string) ($state['fwdeMatch'] ?? '')]));
    }

    /**
     * Keeps $language for the conditions of these saved explorations as they are written now ('' keeps nothing).
     *
     * @param array<int, array<string, mixed>> $states idsaved => decoded saved state
     */
    public static function keep(array $states, string $language): void
    {
        if ($language === '' || $states === []) {
            return;
        }
        $kept = self::kept();
        foreach ($states as $idSaved => $state) {
            $kept[(string) $idSaved] = ['language' => $language, 'conditions' => self::conditionsKey($state)];
        }
        Option::set(self::OPTION, (string) json_encode($kept));
    }

    /**
     * The plugin rewrote an exploration's conditions (ConditionCodes): a language kept for them as written before goes
     * on with them as written now.
     */
    public static function follow(int $idSaved, array $before, array $after): void
    {
        $kept = self::kept();
        $entry = $kept[(string) $idSaved] ?? null;
        if (!is_array($entry) || ($entry['conditions'] ?? null) !== self::conditionsKey($before)) {
            return;
        }
        $kept[(string) $idSaved]['conditions'] = self::conditionsKey($after);
        Option::set(self::OPTION, (string) json_encode($kept));
    }

    /** Forgets what was kept for deleted explorations. @param list<int> $ids */
    public static function forget(array $ids): void
    {
        $kept = self::kept();
        $left = array_diff_key($kept, array_flip(array_map('strval', $ids)));
        if (count($left) === count($kept)) {
            return;
        }
        if ($left === []) {
            Option::delete(self::OPTION);
            return;
        }
        Option::set(self::OPTION, (string) json_encode($left));
    }

    /** on uninstall */
    public static function deleteOptions(): void
    {
        Option::delete(self::OPTION);
    }

    /** @return array<string, mixed> */
    private static function kept(): array
    {
        try {
            $kept = json_decode((string) Option::get(self::OPTION), true);
        } catch (\Throwable $e) {
            return [];
        }
        return is_array($kept) ? $kept : [];
    }
}
