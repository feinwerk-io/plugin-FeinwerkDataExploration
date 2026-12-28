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
 * What a saved exploration may hold: a name of 1 to 100 characters and the page's state parameters
 * as strings. The state is checked like a link when the exploration is opened (parseState), so here only its shape.
 */
final class SavedExplorationRules
{
    public const MAX_PER_USER_AND_SITE = 100;
    public const MAX_NAME = 100;
    /** The longest description of a saved exploration, in characters. */
    public const MAX_DESCRIPTION = 500;
    public const STATE_KEYS = [
        'fwdeDims', 'fwdeMetrics', 'fwdeGoal', 'fwdeSort', 'fwdeOrder', 'fwdeLimit', 'fwdeFilters', 'fwdeView', 'fwdeChart',
        // the chart type
        'fwdeChartType',
        // how the filter groups combine, "all" or "any" (before filter groups: how the filters combined)
        'fwdeMatch',
        // a funnel: its kind and steps; a state without fwdeKind is a free-form table
        'fwdeKind', 'fwdeSteps',
        // the menu place of a saved exploration as a report (saved reports); never part of the page's link
        'fwdeMenu',
        // the pivot dimension and how many of its values become columns (rows and pivot)
        'fwdePivot', 'fwdePivotLimit',
        // a KPI card (fwdeKind kpi): its metric, comparison, line and change (KpiCardSettings)
        'fwdeKpiMetric', 'fwdeKpiCompare', 'fwdeKpiLine', 'fwdeKpiChange',
        // long values shown in full on the exploration page: "1", absent means off
        'fwdeFull',
        // what the exploration is for, plain text of at most MAX_DESCRIPTION characters; never part of the page's link
        'fwdeDescription',
        // archived for the website's pre-processed segments too: "1", absent means no; never part of the page's link
        'fwdeArchiveSegments',
    ];
    /**
     * Matomo's reporting sections a saved exploration can have its own menu entry in:
     * Visitors, Behaviour, Acquisition, Ecommerce (only on e-commerce websites), Goals, Explorations. No key or an
     * empty value: not in the menu.
     */
    public const MENU_SECTIONS = [
        'General_Visitors', 'General_Actions', 'Referrers_Referrers', 'Goals_Ecommerce', 'Goals_Goals',
        'FeinwerkDataExploration_Explorations',
    ];
    public const MENU_EXPLORATIONS = 'FeinwerkDataExploration_Explorations';
    public const MENU_ECOMMERCE = 'Goals_Ecommerce';
    public const KIND_FUNNEL = 'funnel';
    /** a KPI card: a copy of an exploration's state plus the card's settings */
    public const KIND_KPI = 'kpi';
    /**
     * As much of the TEXT column as one value may take: ten conditions of 1,000 Latin characters fit easily; the same
     * in a non-Latin script (URL-encoded by the page at up to 9 bytes per character) may not, and is refused as too
     * large (filter groups; no schema change).
     */
    private const MAX_STATE_VALUE = 60000;
    /** The whole state fits the TEXT column (65,535 bytes). */
    private const MAX_STATE_JSON = 65000;

    public static function name(string $name): string
    {
        $name = trim($name);
        if ($name === '' || mb_strlen($name) > self::MAX_NAME) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorSavedName', [self::MAX_NAME]);
        }
        return $name;
    }

    /**
     * @return array<string, string>
     */
    public static function state(string $json): array
    {
        if (strlen($json) > self::MAX_STATE_JSON) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorSavedTooLarge');
        }
        $state = json_decode($json, true);
        if (!is_array($state) || $state === [] || array_is_list($state)) {
            throw self::invalidState('state');
        }
        foreach ($state as $key => $value) {
            if (!in_array($key, self::STATE_KEYS, true) || !is_string($value)) {
                throw self::invalidState(mb_substr((string) $key, 0, 50));
            }
            if (strlen($value) > self::MAX_STATE_VALUE) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorSavedTooLarge');
            }
            $allowed = match ($key) {
                'fwdeKind' => [self::KIND_KPI, self::KIND_FUNNEL],
                'fwdeFull', 'fwdeArchiveSegments' => ['1'],
                default => KpiCardSettings::allowed($key),
            };
            if ($allowed !== null && !in_array($value, $allowed, true)) {
                // the funnel is not offered in this version, so the message does not suggest it
                $offered = array_diff($allowed, [self::KIND_FUNNEL]);
                throw new ExplorationException('FeinwerkDataExploration_ErrorKpiSetting', [$key, implode(', ', $offered)]);
            }
            if ($key === 'fwdeMenu') {
                self::checkMenu($value, 'fwdeMenu');
            }
            if ($key === 'fwdeDescription' && mb_strlen($value, 'UTF-8') > self::MAX_DESCRIPTION) {
                throw new ExplorationException('FeinwerkDataExploration_ErrorSavedDescription', ['fwdeDescription', self::MAX_DESCRIPTION]);
            }
        }
        return $state;
    }

    /** @param string $field "state", or the key of it that is unknown or holds no text */
    private static function invalidState(string $field): ExplorationException
    {
        return new ExplorationException('FeinwerkDataExploration_ErrorSavedState', [$field, implode(', ', self::STATE_KEYS)]);
    }

    /** A menu place as sent: empty (not in the menu) or one of MENU_SECTIONS; the error names the field. */
    public static function checkMenu(string $menu, string $field): void
    {
        if ($menu !== '' && !in_array($menu, self::MENU_SECTIONS, true)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorSavedMenu', [$field, implode(', ', self::MENU_SECTIONS)]);
        }
    }

    /**
     * Whether a saved state chooses the archive for the website's pre-processed segments.
     *
     * @param array<string, string> $state
     */
    public static function archivesSegments(array $state): bool
    {
        return ($state['fwdeArchiveSegments'] ?? '') === '1';
    }

    /**
     * The description of a saved state (plain text, trimmed), '' without one.
     *
     * @param array<string, string> $state
     */
    public static function descriptionOf(array $state): string
    {
        $text = $state['fwdeDescription'] ?? '';
        return is_string($text) ? trim($text) : '';
    }

    /**
     * The menu section of a saved state, null when it is not in the menu (no key, empty, or a value no longer offered).
     *
     * @param array<string, string> $state
     */
    public static function menuOf(array $state): ?string
    {
        $menu = $state['fwdeMenu'] ?? '';
        return in_array($menu, self::MENU_SECTIONS, true) ? $menu : null;
    }
}
