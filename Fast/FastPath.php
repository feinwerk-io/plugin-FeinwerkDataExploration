<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Fast;

use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\DataTable;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ExplorationDefinition;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationWindow;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Psr\Log\LoggerInterface;

/**
 * Runs a whole view from the fast copy of the raw data, and the whole view again from Matomo's tables when the copy
 * cannot answer one of its questions: figures of both never stand beside each other.
 */
final class FastPath
{
    /** the value of the API parameter dataSource that leaves the fast copy out */
    public const LIVE = 'live';
    /** metadata of a table's first row: the time (UTC) up to which the copy had everything */
    public const AS_OF = 'fwde_as_of';

    /** refusals of Matomo's tables a view would not have met in the copy */
    private const REFUSED_PERIOD = [
        'FeinwerkDataExploration_ErrorPeriodTooLong', 'FeinwerkDataExploration_ErrorTooManyVisits',
        'FeinwerkDataExploration_ErrorLongPeriodTooManyVisits', 'FeinwerkDataExploration_ErrorTimeout',
        'FeinwerkDataExploration_ArchiveNotArchived', 'FeinwerkDataExploration_ArchiveNotForSegment',
    ];

    /**
     * @param string $dataSource the API parameter: empty, or LIVE for Matomo's tables only
     * @param string $place the API parameter: where the answer is shown
     * @param callable(Limits): mixed $view the whole view under the limits it gets
     * @param ExplorationDefinition|null $definition what the view asks: a question only the copy answers is refused where
     *                                               the copy cannot, never cut to what Matomo's tables answer
     */
    public static function first(Limits $limits, string $dataSource, string $place, callable $view, ?ExplorationDefinition $definition = null): mixed
    {
        if (!in_array($dataSource, ['', self::LIVE], true)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorKpiSetting', ['dataSource', '"", "' . self::LIVE . '"']);
        }
        if (preg_match('/^[a-z0-9-]{0,60}$/D', $place) !== 1) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorPlace', ['place', '60']);
        }
        $sources = StaticContainer::get(FastSources::class);
        $needsFastData = $definition !== null && $definition->needsFastData();
        if ($dataSource === self::LIVE || !$sources->exist()) {
            if ($needsFastData) {
                throw $definition->refusedWithoutFastData();
            }
            return $view($limits);
        }

        try {
            return $view($limits->fast(new FastView($sources, $place)));
        } catch (NotFast $e) {
            $reason = $e->getMessage();
            // the copy had the answer, but no longer the row asked for: more to the point than a period Matomo's tables refuse
            $cause = $e->getPrevious();
            $gone = $cause instanceof ExplorationException && $cause->getTranslationKey() === 'FeinwerkDataExploration_ErrorRowGone' ? $cause : null;
        }
        if ($needsFastData) {
            throw $definition->refusedWithoutFastData($reason);
        }
        try {
            return $view($limits);
        } catch (ExplorationException $e) {
            // the refusal of a compared column names its cause
            $cause = $e->getPrevious() instanceof ExplorationException ? $e->getPrevious() : $e;
            $key = (string) preg_replace('/SuperUser$/', '', $cause->getTranslationKey());
            if (!in_array($key, self::REFUSED_PERIOD, true)) {
                throw $e;
            }
            throw $gone ?? ($reason !== '' ? $e->followedBy($reason) : $e);
        }
    }

    /**
     * Whether the copy has the period, looked up only: covers() asks the copy itself, which may first fetch what is
     * new. The question can still be refused, for example with too many page views.
     */
    public static function reaches(Limits $limits, int $idSite, string $period, string $date): bool
    {
        $sources = StaticContainer::get(FastSources::class);
        $reach = $sources->exist() ? $sources->reach($idSite) : null;
        if ($reach === null) {
            return false;
        }
        try {
            return $reach->covers(ExplorationWindow::for($idSite, $period, $date, $limits->fast(new FastView($sources)))->startUtc);
        } catch (ExplorationException $e) {
            return false;
        }
    }

    /** Whether the page explores the period in the copy. */
    public static function covers(Limits $limits, int $idSite, string $period, string $date): bool
    {
        $sources = StaticContainer::get(FastSources::class);
        if (!$sources->exist()) {
            return false;
        }
        try {
            $view = new FastView($sources);
            $window = ExplorationWindow::for($idSite, $period, $date, $limits->fast($view));
            $view->data($idSite, $window->startUtc, $window->endUtc, $limits->maxHits);
            return true;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Whether the copy answers for the period and has a visit of it, whatever became of them in Matomo's tables. Asked where
     * these have none: the copy counts its visits by whole days in UTC, and the first or last of them may hold visits of the
     * day before or after the period.
     */
    public static function hasVisits(Limits $limits, int $idSite, string $period, string $date): bool
    {
        $sources = StaticContainer::get(FastSources::class);
        if (!$sources->exist()) {
            return false;
        }
        try {
            $limits = $limits->fast(new FastView($sources));
            $window = ExplorationWindow::for($idSite, $period, $date, $limits);
            $data = $limits->fast->data($idSite, $window->startUtc, $window->endUtc, $limits->maxHits);
            return $data->visits() > 0 && (int) ($limits->fast->rows($data, [
                'sql' => 'SELECT COUNT(*) AS visits FROM ' . Common::prefixTable('log_visit')
                    . ' WHERE idsite = ? AND visit_last_action_time >= ? AND visit_last_action_time <= ?',
                'bind' => [$idSite, $window->startUtc, $window->endUtc],
            ], $limits)[0]['visits'] ?? 0) > 0;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** A defect that costs only speed: someone should learn why the fast copy does not answer. */
    public static function log(string $what, \Throwable $e): void
    {
        try {
            StaticContainer::get(LoggerInterface::class)->warning('Feinwerk Data Exploration: ' . $what . ': {message}', [
                'message' => $e->getMessage(),
                // Matomo shows a warning on the next page by default: only super users can do something about it
                'ignoreInScreenWriter' => !Piwik::hasUserSuperUserAccess(),
            ]);
        } catch (\Throwable $ignored) {
            // without a log the answer still comes from elsewhere
        }
    }

    /** The time up to which the view's answers have everything (UTC, ISO 8601), null from Matomo's tables. */
    public static function asOf(Limits $limits): ?string
    {
        $time = $limits->fast?->asOf();
        return $time === null ? null : gmdate('Y-m-d\TH:i:s\Z', $time);
    }

    /** Puts that time on the table's first row. */
    public static function marked(DataTable $table, Limits $limits): DataTable
    {
        $asOf = self::asOf($limits);
        $first = $table->getFirstRow();
        if ($asOf !== null && $first) {
            $first->setMetadata(self::AS_OF, $asOf);
        }
        return $table;
    }
}
