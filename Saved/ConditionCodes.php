<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Date;
use Piwik\Option;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExploration;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchivedExplorations;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\RecordRename;
use Piwik\Plugins\FeinwerkDataExploration\Archive\RetryList;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\CodedDomain;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionCatalog;
use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\FilterLanguage;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LabelFilterResolver;
use Piwik\Translation\Translator;

/**
 * Saved conditions on translated values as the codes they mean: a text condition ("Weekday is Freitag") on a dimension
 * whose every code is known (Catalog\CodedDomain) is stored as "is one of" / "is none of" the codes whose label matched
 * in the language it was written in. It then means the same rows for every viewer, live and in the archive. A condition
 * that matches no code, or one whose text also means "no value" ("Unknown"), and conditions on other dimensions, stay
 * as written.
 */
final class ConditionCodes
{
    /** set once every exploration saved before is converted */
    public const DONE_OPTION = 'fw_dataexploration.conditions_coded';

    /** explorations whose conversion failed, with their tries: after MAX_TRIES they stay as written */
    private const FAILED_OPTION = 'fw_dataexploration.conditions_failed';
    private const MAX_TRIES = 3;

    /** the languages an owner without a language of their own may have written in, with Matomo's default */
    private const PLUGIN_LANGUAGES = ['en', 'de', 'fr', 'es', 'it'];

    /** the operators whose matches are kept out ("is not", "does not contain" ...) */
    private const NEGATED = ['notContains', 'notEquals', 'notStartsWith', 'notEndsWith'];

    /** as the saved state's grammar takes them (SavedStateDefinition) */
    private const MAX_FILTER_TEXT = 1000;
    private const MAX_PATTERN = 200;

    /**
     * The state with its text conditions on coded dimensions as codes. One language: matched in it (a save, an owner's
     * known language). Several: converted only when every language that matches gives the same codes (an owner who
     * never chose a language may have written in any of them).
     *
     * @param array<string, mixed> $state a saved state (fwdeDims, fwdeFilters ...)
     * @param string|list<string> $languages
     * @param bool $knownClock false where the labels of the hour may differ from the writer's (12 or 24 hour clock per
     *                         user): then only "is" and "is not" on the hour are converted
     * @return array<string, mixed>
     */
    public static function toCodes(array $state, int $idSite, $languages, ?DimensionCatalog $dimensions = null, bool $knownClock = true): array
    {
        $raw = (string) ($state['fwdeFilters'] ?? '');
        $languages = array_values(array_filter(is_array($languages) ? $languages : [$languages], static fn ($l): bool => is_string($l) && $l !== ''));
        if ($raw === '' || $languages === []) {
            return $state;
        }
        $dimensions ??= new DimensionCatalog();
        $ids = array_slice(array_values(array_unique(array_filter(explode(',', (string) ($state['fwdeDims'] ?? '')), static fn (string $id): bool => $id !== ''))),
            0, ExplorationDefinition::MAX_DIMENSIONS);
        $named = $ids === [] ? [] : array_combine(ExplorationDefinition::labelColumns(count($ids)), $ids);
        // a condition names a dimension that is not shown by its id
        preg_match_all('/(?<![^|;:])([A-Za-z0-9]+)~/', $raw, $targets);
        foreach ($targets[1] as $id) {
            $named[$id] ??= $id;
        }
        $byTarget = [];
        foreach ($named as $target => $id) {
            $dimension = $dimensions->get($idSite, $id);
            $domain = $dimension !== null ? CodedDomain::of($dimension) : null;
            if ($domain !== null) {
                $byTarget[$target] = [$dimension, $domain];
            }
        }
        if ($byTarget === []) {
            return $state;
        }
        $groups = [];
        foreach (explode('|', $raw) as $group) {
            $prefix = preg_match('/^(all|any):/', $group, $m) === 1 ? $m[0] : '';
            $conditions = [];
            foreach (explode(';', substr($group, strlen($prefix))) as $condition) {
                $conditions[] = self::condition($condition, $byTarget, $idSite, $languages, $knownClock);
            }
            $groups[] = $prefix . implode(';', $conditions);
        }
        $state['fwdeFilters'] = implode('|', $groups);
        return $state;
    }

    /** The language a request writes conditions in: the user's own, as the page shows labels. */
    public static function saverLanguage(): string
    {
        try {
            return (string) StaticContainer::get(Translator::class)->getCurrentLanguage();
        } catch (\Throwable $e) {
            return '';
        }
    }

    /**
     * Once: every saved exploration's text conditions on coded dimensions as codes, each in the language its conditions
     * were written in (ConditionLanguage; for an owner who never chose one only where every likely language agrees).
     * Its last change stays, and an archived exploration's records follow to its new version (nothing is built again),
     * unless the archive had read the conditions in another language: then its history is queued as after a change.
     * Stops at $until (the rest in the next run); done only once every exploration went through.
     */
    public static function convertStored(?SavedExplorationStore $store = null, ?float $until = null): void
    {
        if ((string) Option::get(self::DONE_OPTION) === '1') {
            return;
        }
        $store ??= new SavedExplorationStore();
        $dimensions = new DimensionCatalog();
        $definitionOf = ArchivedExplorations::definitions();
        $queue = new HistoryQueue();
        $records = new RecordRename();
        $fallback = self::fallbackLanguages();
        $failed = json_decode((string) Option::get(self::FAILED_OPTION), true);
        $failed = is_array($failed) ? $failed : [];
        $complete = true;
        foreach ($store->listEverySite() as $row) {
            if ($until !== null && microtime(true) >= $until) {
                $complete = false;
                break;
            }
            $id = (int) $row['idsaved'];
            if ((int) ($failed[$id] ?? 0) >= self::MAX_TRIES) {
                continue;
            }
            $state = is_array($row['state'] ?? null) ? $row['state'] : [];
            // record names, from => to: those of every way of counting (ArchivedExploration::versions)
            $renaming = [];
            try {
                $language = ConditionLanguage::ofRow($row);
                $coded = self::toCodes($state, (int) $row['idsite'], $language !== '' ? $language : $fallback, $dimensions, false);
                if (($coded['fwdeFilters'] ?? '') === ($state['fwdeFilters'] ?? '')) {
                    continue;
                }
                $before = ArchivedExploration::fromSavedRow($row, $definitionOf);
                $after = ArchivedExploration::fromSavedRow(['state' => $coded] + $row, $definitionOf);
                // the codes select what the text selected: archived days stay valid under the new name (also of an
                // exploration not archived now, over the cap or with archiving off: it keeps them for later)
                $carry = $before !== null && $after !== null && $before->version !== $after->version
                    && ($language !== '' || self::archivedAlike($state, $coded, (int) $row['idsite'], $dimensions));
                if ($carry && ($queue->isPending($id) || $queue->hasOpenDays($before))) {
                    // days still to be built under the old name would be lost: a later run
                    $complete = false;
                    continue;
                }
                if ($carry) {
                    foreach ($before->versions() as $i => $version) {
                        $renaming[ArchivedExploration::recordNameOf($id, $version)] = ArchivedExploration::recordNameOf($id, $after->versions()[$i]);
                    }
                    $records->rename((int) $row['idsite'], $renaming);
                }
                if (!$store->replaceState($id, $coded, $row)) {
                    // saved again meanwhile: that save keeps its version, so the records go back
                    $records->rename((int) $row['idsite'], array_flip($renaming));
                    continue;
                }
                // written: the records belong to the new version now, nothing below renames them back
                $renaming = [];
                if ($carry) {
                    $queue->followVersion($before, $after);
                    // a regular core:archive run may write yesterday under the old name meanwhile, for any segment: built
                    // again, without saying which archive is missing
                    (new RetryList())->add($id, Date::factory(HistoryQueue::websiteToday($after->idSite))->subDay(1)->toString());
                }
                // a language kept for a moved exploration still holds for what stayed text (region, city)
                ConditionLanguage::follow($id, $state, $coded);
            } catch (\Throwable $e) {
                // records half renamed go back, best effort; tried again in the next runs, its conditions are read in its
                // owner's language meanwhile
                try {
                    $records->rename((int) $row['idsite'], array_flip($renaming));
                } catch (\Throwable $ignored) {
                    // the next try renames what is left
                }
                $failed[$id] = (int) ($failed[$id] ?? 0) + 1;
                $complete = false;
            }
        }
        if ($failed !== []) {
            Option::set(self::FAILED_OPTION, (string) json_encode($failed));
        }
        // explorations given up (MAX_TRIES) are skipped above and do not hold the rest back
        if ($complete) {
            Option::set(self::DONE_OPTION, '1');
            Option::delete(self::FAILED_OPTION);
        }
    }

    /** on uninstall */
    public static function deleteOptions(): void
    {
        Option::delete(self::DONE_OPTION);
        Option::delete(self::FAILED_OPTION);
    }

    /**
     * Whether the archive read the converted conditions as their codes select. For an owner without a language it read
     * them in the language the archiving process ran in: Matomo's default, or on the command line that of the server's
     * environment. A text that means nothing there left the days empty (or, negated, unfiltered).
     *
     * @param array<string, mixed> $state as written
     * @param array<string, mixed> $coded as converted
     */
    private static function archivedAlike(array $state, array $coded, int $idSite, DimensionCatalog $dimensions): bool
    {
        // values are URL encoded, so both separators stand only between conditions
        $conditions = static fn (array $of): array => preg_split('/[|;]/', (string) ($of['fwdeFilters'] ?? '')) ?: [];
        $written = $conditions($state);
        $codes = $conditions($coded);
        $languages = [ConditionLanguage::ofUserOrDefault('')];
        if (Common::isPhpCliMode()) {
            $languages[] = self::saverLanguage();
        }
        foreach (array_unique(array_filter($languages, static fn (string $language): bool => $language !== '')) as $language) {
            $read = $conditions(self::toCodes($state, $idSite, $language, $dimensions, false));
            foreach ($codes as $i => $condition) {
                if ($condition !== $written[$i] && $condition !== $read[$i]) {
                    return false;
                }
            }
        }
        return true;
    }

    /** @return list<string> the plugin's languages and Matomo's default */
    private static function fallbackLanguages(): array
    {
        $languages = self::PLUGIN_LANGUAGES;
        $default = ConditionLanguage::ofUserOrDefault('');
        if ($default !== '' && !in_array($default, $languages, true)) {
            $languages[] = $default;
        }
        return $languages;
    }

    /**
     * @param array<string, array{0: DimensionDefinition, 1: list<string>}> $byTarget by label column, or by the id of a
     *        dimension that is not shown
     * @param list<string> $languages
     */
    private static function condition(string $condition, array $byTarget, int $idSite, array $languages, bool $knownClock): string
    {
        $parts = explode('~', $condition, 3);
        if (count($parts) < 3 || !isset($byTarget[$parts[0]])) {
            return $condition;
        }
        [$target, $operator, $encoded] = $parts;
        if (!in_array($operator, ExplorationDefinition::TEXT_OPERATORS, true) || in_array($operator, ExplorationDefinition::VALUELESS_OPERATORS, true)
            || preg_match('/%(?![0-9A-Fa-f]{2})/', $encoded) === 1) {
            return $condition;
        }
        $value = trim(rawurldecode($encoded));
        $max = $operator === 'matches' ? self::MAX_PATTERN : self::MAX_FILTER_TEXT;
        if ($value === '' || mb_strlen($value) > $max || ($operator === 'matches' && !ExplorationDefinition::isPattern($value))) {
            return $condition;
        }
        [$dimension, $domain] = $byTarget[$target];
        if (!$knownClock && $dimension->labelKind === 'hour' && !in_array($operator, ['equals', 'notEquals'], true)) {
            return $condition;
        }
        // no value is among the candidates: a text that also means "Unknown" cannot be codes
        $resolver = new LabelFilterResolver(static fn (): array => [...$domain, null]);
        $agreed = null;
        foreach ($languages as $language) {
            $resolved = FilterLanguage::in($language, static fn () => FilterLanguage::translating(
                static fn () => $resolver->resolve($dimension, $operator, $value, $idSite)
            ));
            if ($resolved['includeNull']) {
                return $condition;
            }
            $codes = array_values(array_filter(array_map('strval', $resolved['values']), static fn (string $code): bool => $code !== ''));
            if ($codes === []) {
                continue;
            }
            if ($agreed !== null && $agreed !== $codes) {
                return $condition;
            }
            $agreed = $codes;
        }
        if ($agreed === null) {
            return $condition;
        }
        return $target . '~' . (in_array($operator, self::NEGATED, true) ? 'notIn' : 'in') . '~' . rawurlencode(implode(',', $agreed));
    }
}
