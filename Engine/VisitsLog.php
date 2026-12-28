<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Plugins\FeinwerkDataExploration\Catalog\DimensionDefinition;

/**
 * The visits behind a row in Matomo's visits log. Under a segment that picks visits by their actions (WholeVisits) a
 * table lists other actions of these visits too: "segment;row" would ask one action for both and find nothing. Matomo 6
 * takes the row's segment beside the other one and keeps the visits that match each of them.
 */
final class VisitsLog
{
    /** row metadata: the visits behind the row match the table's segment and the row's own, each by an action of its own */
    public const MARK = 'fwde_whole_visits';

    private static ?bool $takesRowSegment = null;

    /** Whether this Matomo's visits log takes the row's segment beside the other one (parameter intersectSegment). */
    public static function takesRowSegment(): bool
    {
        if (self::$takesRowSegment === null) {
            try {
                $names = array_map(
                    static fn (\ReflectionParameter $parameter): string => $parameter->getName(),
                    (new \ReflectionMethod(\Piwik\Plugins\Live\API::class, 'getLastVisitsDetails'))->getParameters()
                );
            } catch (\Throwable $e) {
                $names = [];
            }
            self::$takesRowSegment = in_array('intersectSegment', $names, true);
        }
        return self::$takesRowSegment;
    }

    /**
     * Whether the rows of a table with these dimensions need their segment beside the table's.
     *
     * @param string $segment the segment the table was calculated with
     * @param iterable<DimensionDefinition|null> $dimensions the dimensions of the rows
     */
    public static function needsBoth(string $segment, int $idSite, iterable $dimensions): bool
    {
        foreach ($dimensions as $dimension) {
            if ($dimension !== null && $dimension->scope === 'action') {
                return WholeVisits::applies($segment, $idSite);
            }
        }
        return false;
    }
}
