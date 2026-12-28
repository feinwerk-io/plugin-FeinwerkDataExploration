<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Query;

use Piwik\Db;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationException;
use Piwik\Plugins\FeinwerkDataExploration\Engine\RoleText;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;

/**
 * Runs exploration SQL on the read replica when one is configured (and allowed), with the statement time limit.
 */
class QueryRunner
{
    /** @var callable fn(): float the current Unix time */
    private $clock;

    public function __construct(private readonly Limits $limits, ?callable $clock = null)
    {
        $this->clock = $clock ?? static fn (): float => microtime(true);
    }

    /**
     * The time limit of the next statement: the limit per statement, or what is left of the call's budget when less.
     *
     * @return int seconds, 0 for no limit
     * @throws ExplorationException when the call's budget is used up (the time limit's message, 503)
     */
    public static function statementSeconds(Limits $limits, float $now): int
    {
        if ($limits->deadline <= 0.0) {
            return $limits->timeoutSeconds;
        }
        $left = (int) floor($limits->deadline - $now);
        if ($left < 1 && $limits->fast !== null) {
            // the fast copy has a time of its own: neither the setting nor a read replica gives it more
            throw new ExplorationException('FeinwerkDataExploration_ErrorFastTimeout', [$limits->timeoutSeconds], 503);
        }
        if ($left < 1) {
            throw new ExplorationException(RoleText::key('FeinwerkDataExploration_ErrorTimeout'), [$limits->timeoutSeconds], 503);
        }
        return min($limits->timeoutSeconds, $left);
    }

    /**
     * The version string of the database the explorations run on (read replica or main database).
     */
    public function serverVersion(): string
    {
        return self::versionOf($this->limits->useReader ? Db::getReader() : Db::get());
    }

    /** @var array<int, string> the version per database connection: Matomo asks the server on every call */
    private static array $versions = [];

    /** The version string of a connection, asked once per connection and process. */
    private static function versionOf(object $db): string
    {
        return self::$versions[spl_object_id($db)] ??= (string) $db->getServerVersion();
    }

    /**
     * @param array{sql: string, bind: array} $query
     * @throws ExplorationException when the statement hits the time limit, or the call's budget is used up
     */
    public function fetchAll(array $query): array
    {
        $seconds = self::statementSeconds($this->limits, ($this->clock)());
        $db = $this->limits->useReader ? Db::getReader() : Db::get();
        $sql = StatementTimeLimit::apply(StatementTimeLimit::tag($query['sql']), $seconds, self::versionOf($db));

        try {
            return $db->fetchAll($sql, $query['bind']);
        } catch (\Exception $e) {
            if (StatementTimeLimit::isTimeoutError($e, $db)) {
                // the time limit of the instance: a server condition (503, not 400); a shorter period may fit
                throw new ExplorationException(RoleText::key('FeinwerkDataExploration_ErrorTimeout'), [$this->limits->timeoutSeconds], 503);
            }
            if (RegexpError::is($e, $db)) {
                // a "matches" filter in a syntax this database does not know (the check before the query is PHP's)
                throw new ExplorationException('FeinwerkDataExploration_ErrorFilterPatternDatabase', [], 400);
            }
            throw $e;
        }
    }
}
