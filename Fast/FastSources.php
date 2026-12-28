<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

use Piwik\Plugin\Manager;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;

/**
 * Finds the fast copy of a website and period. One view asks several questions of the same period, so an answer is
 * kept, for a minute at most: a long run (e-mails) then sees what has been copied since.
 */
class FastSources
{
    private const ENGINE = 'Piwik\Plugins\FeinwerkDataEngine\DataEngine';
    private const OF_CONVERSIONS = ['log_conversion', 'log_conversion_item'];
    private const KEEP_SECONDS = 60;
    private const RETRY_MICROSECONDS = 250000;

    /** @var (callable(int, string, string): FastData)|null null: the engine's */
    private $find;
    /** @var (callable(int): ?FastReach)|null null: the engine's */
    private $reach;
    /** @var callable fn(): float the current Unix time */
    private $clock;
    /** @var callable fn(): void a pause before a question is asked again */
    private $sleep;
    /** @var array<string, array{0: float, 1: FastData|NotFast}> */
    private array $found = [];
    /** one line in the log tells it: every page asks several times */
    private bool $logged = false;

    public function __construct(?callable $find = null, ?callable $clock = null, ?callable $sleep = null, ?callable $reach = null)
    {
        $this->find = $find;
        $this->reach = $reach;
        $this->clock = $clock ?? static fn (): float => microtime(true);
        $this->sleep = $sleep ?? static function (): void {
            usleep(self::RETRY_MICROSECONDS);
        };
    }

    /** Whether this Matomo has a fast copy at all. */
    public function exist(): bool
    {
        if ($this->find !== null) {
            return true;
        }
        try {
            return Manager::getInstance()->isPluginActivated('FeinwerkDataEngine') && class_exists(self::ENGINE);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * @param string $startUtc first and last second of the period, YYYY-MM-DD HH:MM:SS in UTC
     * @throws NotFast when there is none
     */
    public function for(int $idSite, string $startUtc, string $endUtc): FastData
    {
        $key = $idSite . ' ' . $startUtc . ' ' . $endUtc;
        $now = ($this->clock)();
        if (!isset($this->found[$key]) || $now - $this->found[$key][0] > self::KEEP_SECONDS) {
            try {
                $result = $this->find !== null ? ($this->find)($idSite, $startUtc, $endUtc) : $this->ofTheEngine($idSite, $startUtc, $endUtc);
            } catch (NotFast $e) {
                $result = $e;
            } catch (\Throwable $e) {
                $this->log($e);
                $result = new NotFast(NotFast::REFUSED, '', $e);
            }
            $this->found[$key] = [$now, $result];
        }
        $result = $this->found[$key][1];
        if ($result instanceof NotFast) {
            throw $result;
        }
        return $result;
    }

    /** How far back the copy of a website reaches, null while it cannot be asked: looks up only, copies nothing. */
    public function reach(int $idSite): ?FastReach
    {
        try {
            if ($this->reach !== null || $this->find !== null) {
                return $this->reach === null ? null : ($this->reach)($idSite);
            }
            if (!$this->exist()) {
                return null;
            }
            $engine = self::ENGINE;
            $reach = $engine::reach($idSite);
            return $reach === null ? null : new FastReach($reach->firstDay, $reach->complete, $reach->asOf);
        } catch (\Throwable $e) {
            $this->log($e);
            return null;
        }
    }

    /**
     * Asks again while every place for questions is taken, for $seconds at most.
     *
     * @param callable(): array $ask
     */
    public function patiently(callable $ask, int $seconds): array
    {
        $until = ($this->clock)() + $seconds;
        while (true) {
            try {
                return $ask();
            } catch (ExplorationException $e) {
                if ($e->getTranslationKey() !== 'FeinwerkDataExploration_ErrorBusy' || ($this->clock)() >= $until) {
                    throw $e;
                }
            }
            ($this->sleep)();
        }
    }

    private function log(\Throwable $e): void
    {
        if (!$this->logged) {
            $this->logged = true;
            FastPath::log('the fast data cannot be asked', $e);
        }
    }

    /** The copy of the plugin Feinwerk Data Engine, which this plugin works without. */
    private function ofTheEngine(int $idSite, string $startUtc, string $endUtc): FastData
    {
        if (!$this->exist()) {
            throw new NotFast(NotFast::MISSING);
        }
        $engine = self::ENGINE;
        // the tables any question can name. Those of the conversions are left to the question that reads them: while older
        // days are still being copied, the engine refuses them alone, and would refuse everything if they were named here
        $tables = array_values(array_diff($engine::TABLES, self::OF_CONVERSIONS));
        $source = $engine::source($idSite, $startUtc, $endUtc, $tables);
        if ($source === null) {
            throw new NotFast(NotFast::REFUSED, EngineData::sentence($engine::refusal()));
        }
        return new EngineData($source);
    }
}
