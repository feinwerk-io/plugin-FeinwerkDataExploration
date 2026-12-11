<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

/**
 * The limits that protect the instance. The defaults are those of the free version.
 */
final class Limits
{
    public function __construct(
        public readonly int $maxDays = 31,
        public readonly int $defaultRows = 100,
        public readonly int $maxRows = 1000,
        public readonly int $timeoutSeconds = 30,
        public readonly int $maxVisits = 2000000,
        public readonly int $maxConcurrent = 2,
        public readonly bool $useReader = true,
        /** steps of a funnel; the free version has 3, FunnelDefinition::maxSteps() clamps it to 2..10 */
        public readonly int $maxFunnelSteps = 3,
        /** columns per metric when comparing, the own one included; ComparisonList::maxColumns() clamps it to 1..10 */
        public readonly int $maxCompareColumns = 4,
        /** lines of a line chart (trend and time dimensions); TrendExplorer::maxLines() clamps it to 1..10 */
        public readonly int $maxTrendLines = 5,
        /**
         * Seconds a call waits for a free slot (ConcurrencyGate) before it answers "busy": 0 for the page, which shows
         * the message at once; saved reports wait (a dashboard loads its widgets in parallel, Matomo's
         * e-mail drops a report that fails).
         */
        public readonly int $slotWait = 0,
        /**
         * Longer periods: over maxDays and up to longPeriodDays an exploration runs when the period has at
         * most this many visits (never more than maxVisits); 0 keeps every exploration within maxDays.
         */
        public readonly int $longPeriodVisits = 200000,
        public readonly int $longPeriodDays = 366,
        /**
         * When one call's statements must have finished (Unix time), 0 for no budget: set by startingAt() where a call
         * begins, so archiving and other callers keep the time limit per statement only.
         */
        public readonly float $deadline = 0.0,
        /**
         * Saved explorations shown as reports read Matomo's archive for a period of up to maxDays days when it has more
         * visits than this (never more than maxVisits) and the archive holds a day of it; 0: only when a live run is
         * refused. Explorations of visits alone stay live up to maxVisits.
         */
        public readonly int $archiveVisits = 200000
    ) {
    }

    /**
     * The same limits without longer periods: KPI cards stay within maxDays (a card is a saved
     * exploration answered live, and it keeps the limits it had before).
     */
    public function withoutLongPeriods(): self
    {
        $values = get_object_vars($this);
        $values['longPeriodVisits'] = 0;
        return new self(...$values);
    }

    /** The most days an exploration may cover: maxDays, or longPeriodDays while longer periods are on. */
    public function allowedDays(): int
    {
        return $this->longPeriodVisits > 0 ? max($this->maxDays, $this->longPeriodDays) : $this->maxDays;
    }

    /**
     * The most visits a period may have: maxVisits, and for a period over maxDays (long) longPeriodVisits, never more
     * than maxVisits.
     */
    public function visitThreshold(bool $long): int
    {
        return $long ? min($this->longPeriodVisits, $this->maxVisits) : $this->maxVisits;
    }

    /**
     * The visits above which a saved report of up to maxDays days reads the archive: archiveVisits, never more than
     * maxVisits; maxVisits for an exploration of visits alone; 0 for none.
     */
    public function archiveThreshold(bool $onlyVisits): int
    {
        if ($onlyVisits) {
            return $this->maxVisits;
        }
        return $this->archiveVisits > 0 ? min($this->archiveVisits, $this->maxVisits) : 0;
    }

    /** The same limits with another statement time limit (archived reports: archive_query_seconds). */
    public function withTimeoutSeconds(int $seconds): self
    {
        $values = get_object_vars($this);
        $values['timeoutSeconds'] = max(1, $seconds);
        return new self(...$values);
    }

    /**
     * Seconds one call may take for its statements and its wait for a slot: twice the time limit (a table and its
     * totals, or a cost check and the table), so a web request ends near that (proxies often give up after 60
     * seconds). 0 without a time limit.
     */
    public function requestSeconds(): int
    {
        return $this->timeoutSeconds > 0 ? 2 * $this->timeoutSeconds : 0;
    }

    /**
     * The same limits with the call's budget started at $now (Unix time); none without a time limit.
     *
     * @param int $extraSeconds seconds on top, for a run without a proxy in front (Matomo's scheduled e-mails wait long
     *                          for a slot)
     */
    public function startingAt(float $now, int $extraSeconds = 0): self
    {
        $values = get_object_vars($this);
        $values['deadline'] = $this->requestSeconds() > 0 ? $now + $this->requestSeconds() + max(0, $extraSeconds) : 0.0;
        return new self(...$values);
    }

    /** The same limits with another wait for a slot. */
    public function withSlotWait(int $seconds): self
    {
        $values = get_object_vars($this);
        $values['slotWait'] = max(0, $seconds);
        return new self(...$values);
    }
}
