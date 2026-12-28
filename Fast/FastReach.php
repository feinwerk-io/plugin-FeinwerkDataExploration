<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

/**
 * How far the fast copy of a website reaches, known without asking the copy itself.
 */
final class FastReach
{
    /**
     * @param string $firstDay the oldest day (UTC, YYYY-MM-DD) from which on every day is there
     * @param bool $complete whether that is all raw data Matomo has of the website
     * @param \DateTimeImmutable $asOf everything Matomo had recorded at this time is there
     */
    public function __construct(
        public readonly string $firstDay,
        public readonly bool $complete,
        public readonly \DateTimeImmutable $asOf
    ) {
    }

    /** @param string $startUtc first second of a period, YYYY-MM-DD HH:MM:SS in UTC */
    public function covers(string $startUtc): bool
    {
        return $this->complete || $startUtc >= $this->firstDay . ' 00:00:00';
    }
}
