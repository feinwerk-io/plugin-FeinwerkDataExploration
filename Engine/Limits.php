<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Plugins\FeinwerkDataExploration\Fast\FastView;

/**
 * The limits that protect the instance, with their defaults.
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
        /** steps of a funnel, 3; FunnelDefinition::maxSteps() clamps it to 2..10 */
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
        public readonly int $archiveVisits = 200000,
        /** page views, events and other actions of a website and period that one question to the fast copy may read */
        public readonly int $maxHits = 100000000,
        /** the view that is answered from the fast copy of the raw data (fast()); null: from Matomo's tables */
        public readonly ?FastView $fast = null,
        /** whether this Matomo has a fast copy at all, so a definition may ask what only the copy answers */
        public readonly bool $fastData = false,
        /** in a view answered from the fast copy: the most days that Matomo's own tables would answer instead */
        public readonly int $tableDays = 0
    ) {
    }

    /** The longest period asked of the fast copy, longer than any raw data. */
    private const FAST_DAYS = 36525;
    private const FAST_SECONDS = 60;

    /**
     * The limits of a view answered from the fast copy: any period, bounded by maxHits. The database's own guards
     * (visits, slots) are not needed, no figure comes from Matomo's tables.
     */
    public function fast(FastView $view): self
    {
        $values = get_object_vars($this);
        $values['fast'] = $view;
        $values['fastData'] = true;
        $values['tableDays'] = $this->maxDays;
        $values['maxDays'] = self::FAST_DAYS;
        $values['longPeriodVisits'] = 0;
        $values['timeoutSeconds'] = self::FAST_SECONDS;
        $limits = new self(...$values);
        if ($this->deadline <= 0.0) {
            return $limits;
        }
        // a scheduler run waits for its turn outside the time for its questions
        $now = microtime(true);
        return $limits->startingAt($now, max(0, (int) ceil($this->deadline - $now - $this->requestSeconds())));
    }

    /** Seconds a call may wait for its turn: slotWait, never past its budget, leaving a second for a statement. */
    public function waitSeconds(float $now): int
    {
        return $this->deadline > 0.0 ? min($this->slotWait, max(0, (int) floor($this->deadline - $now) - 1)) : $this->slotWait;
    }

    /** The same limits on a Matomo with (or without) a fast copy. */
    public function withFastData(bool $fastData): self
    {
        $values = get_object_vars($this);
        $values['fastData'] = $fastData;
        return new self(...$values);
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
     * seconds). 0 without a time limit. A view from the fast copy has its one time limit for all its questions.
     */
    public function requestSeconds(): int
    {
        if ($this->fast !== null) {
            return $this->timeoutSeconds;
        }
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
