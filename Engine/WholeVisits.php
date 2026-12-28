<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Config;
use Piwik\Context;
use Piwik\Segment\SegmentExpression;
use Piwik\Segment\SegmentsList;

/**
 * What a segment on pages, events or other actions counts. As in Matomo's own reports it picks visits, and every action
 * of these visits counts. `[FeinwerkDataExploration] segments_count_whole_visits = 0` counts the matching actions alone,
 * as versions before did. Segments on the visit or its conversions pick whole visits either way.
 */
final class WholeVisits
{
    private const PLUGIN = 'FeinwerkDataExploration';
    private const SETTING = 'segments_count_whole_visits';
    private const OF_VISITS = 'log_visit.';
    /** the actions, and their names (the segment "Action type"), which Matomo reaches through the actions */
    private const OF_ACTIONS = ['log_link_visit_action.', 'log_action.'];

    public static function enabled(): bool
    {
        try {
            $section = Config::getInstance()->{self::PLUGIN};
        } catch (\Throwable $e) {
            return true;
        }
        return self::enabledBy(is_array($section) ? $section : []);
    }

    /**
     * Only an explicit off counts: 0, off, no, false and empty in any case (Matomo's INI reader may hand over PHP false).
     *
     * @param array<string, mixed> $section the plugin's config.ini section
     */
    public static function enabledBy(array $section): bool
    {
        $value = $section[self::SETTING] ?? true;
        return is_bool($value) ? $value : !in_array(strtolower(trim((string) $value)), ['', '0', 'off', 'no', 'false'], true);
    }

    /** Whether the segment picks actions and all actions of their visits count. */
    public static function applies(string $segment, int $idSite): bool
    {
        return trim($segment) !== '' && self::enabled() && self::picksActions($segment, $idSite);
    }

    /** Whether the segment picks actions on this website; false for one Matomo cannot read. Asks no log table. */
    public static function picksActions(string $segment, int $idSite): bool
    {
        if (trim($segment) === '') {
            return false;
        }
        try {
            // Matomo keeps the list per website for the request
            $list = Context::changeIdSite($idSite, static fn (): SegmentsList => SegmentsList::get());
            return self::picks($segment, static function (string $name) use ($list): ?array {
                $columns = [];
                foreach ($list->getSegment($name)?->getUnionOfSegments() ?: [$name] as $part) {
                    $columns[] = (string) $list->getSegment($part)?->getSqlSegment();
                }
                return in_array('', $columns, true) ? null : $columns;
            });
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * @param callable(string): ?list<string> $columnsOf the SQL a segment's name stands for (several where it unites
     *                                                   other ones), null for an unknown name
     */
    public static function picks(string $segment, callable $columnsOf): bool
    {
        // Matomo reads a segment as given and decoded once, and takes the reading with more conditions, else the decoded
        [$conditions, $picks] = self::read(trim($segment), $columnsOf);
        [$decodedConditions, $decodedPicks] = self::read(urldecode(trim($segment)), $columnsOf);
        return $conditions > $decodedConditions ? $picks : $decodedPicks;
    }

    /** @return array{0: int, 1: bool} the number of conditions (0: not readable) and whether one of them is on actions */
    private static function read(string $segment, callable $columnsOf): array
    {
        $count = 0;
        $picks = false;
        try {
            foreach ((new SegmentExpression($segment))->parseSubExpressions() as $alternatives) {
                foreach ($alternatives as $condition) {
                    $columns = $columnsOf((string) $condition[SegmentExpression::INDEX_OPERAND_NAME]);
                    if ($columns === null) {
                        return [0, false];
                    }
                    $count++;
                    if (self::leavesOutVisits((string) $condition[SegmentExpression::INDEX_OPERAND_OPERATOR], $columns)) {
                        continue;
                    }
                    foreach ($columns as $column) {
                        $picks = $picks || self::isOfActions($column);
                    }
                }
            }
        } catch (\Throwable $e) {
            return [0, false];
        }
        return [$count, $picks];
    }

    private static function isOfActions(string $column): bool
    {
        foreach (self::OF_ACTIONS as $table) {
            if (str_contains($column, $table)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Matomo asks "is not" and "does not contain" of anything but the visit as a list of the visits to leave out
     * (Segment::doesSegmentNeedSubquery), which picks whole visits already.
     *
     * @param list<string> $columns
     */
    private static function leavesOutVisits(string $operator, array $columns): bool
    {
        if (!in_array($operator, [SegmentExpression::MATCH_NOT_EQUAL, SegmentExpression::MATCH_DOES_NOT_CONTAIN], true)) {
            return false;
        }
        foreach ($columns as $column) {
            if (str_starts_with($column, self::OF_VISITS)) {
                return false;
            }
        }
        return true;
    }
}
