<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;

/**
 * The fast copy of the plugin Feinwerk Data Engine (its Asking\Source, known here by its methods only: this plugin
 * runs without that class).
 */
final class EngineData implements FastData
{
    private const MAX_SECONDS = 60;

    public function __construct(private readonly object $source)
    {
    }

    public function rows(string $sql, array $bind, int $seconds, string $place): array
    {
        return self::asked(fn (): array => $this->source->fetchAll($this->source->sql($sql), $bind, max(1, min(self::MAX_SECONDS, $seconds)), $place));
    }

    public function asOf(): \DateTimeImmutable
    {
        return self::asked(fn (): \DateTimeImmutable => $this->source->asOf());
    }

    public function hits(): int
    {
        return self::asked(fn (): int => $this->source->hits());
    }

    public function visits(): int
    {
        return self::asked(fn (): int => $this->source->visits());
    }

    private static function asked(callable $question): mixed
    {
        try {
            return $question();
        } catch (\Throwable $e) {
            throw self::translated($e);
        }
    }

    /** The engine's reason for the user; not the name of a table or column, which says nothing to them. */
    public static function sentence(?object $refusal): string
    {
        if ($refusal === null) {
            return '';
        }
        return in_array($refusal->reason->value, ['table_not_copied', 'column_not_copied'], true)
            ? Piwik::translate('FeinwerkDataExploration_ErrorFastDataIncomplete')
            : (string) $refusal->text();
    }

    private static function translated(\Throwable $e): \Exception
    {
        // the engine's exception has its refusal, any other error none
        $refusal = get_object_vars($e)['refusal'] ?? null;
        $reason = $refusal?->reason;
        if ($reason === null) {
            // no refusal but a defect: Matomo's tables answer, and someone should learn why everything is slow
            FastPath::log('the fast data did not answer', $e);
            return new NotFast(NotFast::REFUSED, '', $e);
        }
        if ($reason->value === 'time_limit') {
            // the questions of a view share this time
            return new ExplorationException('FeinwerkDataExploration_ErrorFastTimeout', [self::MAX_SECONDS], 503);
        }
        if ($reason->value === 'memory') {
            return new ExplorationException('FeinwerkDataExploration_ErrorFastMemory', [], 503);
        }
        // where Matomo's tables would take far longer still, the user asks again
        return $reason->leavesTodaysPath() ? new NotFast(NotFast::REFUSED, self::sentence($refusal), $e)
            : new ExplorationException('FeinwerkDataExploration_ErrorBusy', [], 503);
    }
}
