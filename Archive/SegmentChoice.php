<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\ArchiveProcessor\Rules;
use Piwik\Plugins\FeinwerkDataExploration\Engine\AccessPolicy;
use Piwik\Plugins\SegmentEditor\API as SegmentEditorApi;

/**
 * What the save panel says about archiving an exploration for the website's pre-processed segments: whether there is
 * a choice, whether the user may make it, and the segments that multiply the work.
 */
final class SegmentChoice
{
    /** the panel names at most this many segments */
    private const MAX_NAMES = 3;

    /**
     * offered: the instance leaves it to the explorations (archiving on, archive_segments = chosen); canChoose: the user
     * is an admin of the website; count: its pre-processed segments; names: the first of them the user can see (a
     * private segment of another user is only counted).
     *
     * @return array{offered: bool, canChoose: bool, count: int, names: list<string>}
     */
    public static function forWebsite(int $idSite, ?ArchiveSettings $settings = null): array
    {
        $settings ??= ArchiveSettings::fromConfig();
        $offered = $settings->reports && $settings->segments === ArchiveSettings::SEGMENTS_CHOSEN;
        $canChoose = AccessPolicy::canArchiveSegments($idSite);
        $choice = ['offered' => $offered, 'canChoose' => $canChoose, 'count' => 0, 'names' => []];
        if (!$offered || !$canChoose) {
            return $choice;
        }
        try {
            $definitions = array_values(Rules::getSegmentsToProcess([$idSite]));
            $choice['count'] = count($definitions);
            $choice['names'] = $definitions === [] ? [] : array_slice(self::names($idSite, $definitions), 0, self::MAX_NAMES);
        } catch (\Throwable $e) {
            // without Matomo's segment editor: what is known so far
        }
        return $choice;
    }

    /**
     * @param list<string> $definitions
     * @return list<string>
     */
    private static function names(int $idSite, array $definitions): array
    {
        $wanted = array_flip(array_map('urldecode', $definitions));
        $names = [];
        foreach (SegmentEditorApi::getInstance()->getAll($idSite) as $segment) {
            if (isset($wanted[urldecode((string) ($segment['definition'] ?? ''))])) {
                // Matomo stores names as entered through its sanitised form
                $names[] = html_entity_decode((string) ($segment['name'] ?? ''), ENT_QUOTES | ENT_HTML5, 'UTF-8');
            }
        }
        return array_values(array_unique(array_filter($names, static fn (string $name): bool => $name !== '')));
    }
}
