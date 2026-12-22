<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

/**
 * The labels of a condition stored as codes, as the rows read from the archive carry them (one language per request):
 * named once per condition and read, not once per row (ReadFilter).
 */
final class CodeLabels
{
    /** @var callable(string, string): string */
    private $labelOf;

    /** @var array<string, array<string, true>> */
    private array $sets = [];

    /** @param callable(string, string): string $labelOf a code's label in a label column */
    public function __construct(callable $labelOf)
    {
        $this->labelOf = $labelOf;
    }

    /** @return array<string, true> the lower-case labels of the codes (joined by ",") of a label column */
    public function of(string $target, string $codes): array
    {
        $key = $target . "\x1f" . $codes;
        if (!isset($this->sets[$key])) {
            $set = [];
            foreach (explode(',', $codes) as $code) {
                $set[mb_strtolower(($this->labelOf)($target, $code))] = true;
            }
            $this->sets[$key] = $set;
        }
        return $this->sets[$key];
    }
}
