<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Saved;

use Piwik\Common;
use Piwik\Date;
use Piwik\Db;
use Piwik\Plugins\UsersManager\Model as UsersModel;
use Piwik\DbHelper;

/**
 * Saved explorations: one row per exploration of a site, private to its owner or shared with
 * everyone who may use explorations on that site. Access rules live in the API; this class only stores.
 */
final class SavedExplorationStore
{
    public const TABLE = 'fw_dataexploration_saved';

    /**
     * A login compared exactly: this table's collation may be looser than Matomo's user table (case, accents), where
     * "bob" and "Bob" or "jurgen" and "jürgen" are different users. The first comparison keeps the index in use.
     */
    private const SAME_LOGIN = '(login = ? AND CAST(login AS BINARY) = CAST(? AS BINARY))';

    public function install(): void
    {
        DbHelper::createTable(self::TABLE, "
            `idsaved` INT(10) UNSIGNED NOT NULL AUTO_INCREMENT,
            `idsite` INT(10) UNSIGNED NOT NULL,
            `login` VARCHAR(100) NOT NULL,
            `name` VARCHAR(100) NOT NULL,
            `state` TEXT NOT NULL,
            `segment` TEXT NOT NULL,
            `shared` TINYINT(1) UNSIGNED NOT NULL DEFAULT 0,
            `ts_created` DATETIME NOT NULL,
            `ts_updated` DATETIME NOT NULL,
            PRIMARY KEY (`idsaved`),
            KEY `site_login` (`idsite`, `login`)");
    }

    public function uninstall(): void
    {
        Db::dropTables([$this->table()]);
    }

    /**
     * @return list<array<string, mixed>> the user's own explorations of the site and those shared by others, by name
     */
    public function listVisible(int $idSite, string $login): array
    {
        $rows = Db::fetchAll(
            'SELECT * FROM `' . $this->table() . '` WHERE idsite = ? AND (' . self::SAME_LOGIN . ' OR shared = 1) ORDER BY name ASC, idsaved ASC',
            [$idSite, $login, $login]
        );
        return array_map([self::class, 'row'], $rows);
    }

    /**
     * Every saved exploration of the website, whoever owns it (saved reports: ReportVisibility decides who
     * may see which).
     *
     * @return list<array<string, mixed>>
     */
    public function listAll(int $idSite): array
    {
        $rows = Db::fetchAll('SELECT * FROM `' . $this->table() . '` WHERE idsite = ? ORDER BY name ASC, idsaved ASC', [$idSite]);
        return array_map([self::class, 'row'], $rows);
    }

    /**
     * Every website's saved explorations (archived reports: one query for the hourly history task).
     *
     * @return array<int, array<string, mixed>>
     */
    public function listEverySite(): array
    {
        $rows = Db::fetchAll('SELECT * FROM `' . $this->table() . '` ORDER BY idsite ASC, idsaved ASC');
        return array_map([self::class, 'row'], $rows);
    }

    /** @return array<string, mixed>|null */
    public function get(int $id): ?array
    {
        $row = Db::fetchRow('SELECT * FROM `' . $this->table() . '` WHERE idsaved = ?', [$id]);
        return $row ? self::row($row) : null;
    }

    public function add(int $idSite, string $login, string $name, array $state, string $segment, bool $shared): int
    {
        $now = Date::now()->getDatetime();
        Db::query(
            'INSERT INTO `' . $this->table() . '` (idsite, login, name, state, segment, shared, ts_created, ts_updated) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [$idSite, $login, $name, json_encode($state), $segment, $shared ? 1 : 0, $now, $now]
        );
        return (int) Db::get()->lastInsertId();
    }

    public function update(int $id, string $name, array $state, string $segment, bool $shared): void
    {
        Db::query(
            'UPDATE `' . $this->table() . '` SET name = ?, state = ?, segment = ?, shared = ?, ts_updated = ? WHERE idsaved = ?',
            [$name, json_encode($state), $segment, $shared ? 1 : 0, Date::now()->getDatetime(), $id]
        );
    }

    /**
     * A new state that is no change of the exploration: its last change stays as it was. Only while the row is unchanged
     * since $read: a save in between wins, and so does another new state, which the time of the last change does not show.
     *
     * @param array<string, mixed> $read the row as it was read (its ts_updated and stored_state)
     * @return bool whether it was written
     */
    public function replaceState(int $id, array $state, array $read): bool
    {
        return Db::query('UPDATE `' . $this->table() . '` SET state = ? WHERE idsaved = ? AND ts_updated = ? AND CAST(state AS BINARY) = CAST(? AS BINARY)',
            [json_encode($state), $id, (string) ($read['ts_updated'] ?? ''), (string) ($read['stored_state'] ?? '')])->rowCount() > 0;
    }

    public function delete(int $id): void
    {
        Db::query('DELETE FROM `' . $this->table() . '` WHERE idsaved = ?', [$id]);
        ConditionLanguage::forget([$id]);
    }

    /**
     * The explorations of a deleted user (UsersManager.deleteUser, after the user row is gone). Matomo hands the login
     * over as the caller spelled it, so the rows the table's collation matches are checked one exact login at a time:
     * a login goes when it is exactly the deleted one or when no Matomo user has it any more; it stays when it is
     * another existing user's or when the lookup fails. Its shared explorations go to a super user (menu places,
     * widgets, e-mails and history stay, as Matomo hands a deleted user's segments over) and keep the language their
     * conditions were written in (ConditionLanguage); its private ones are deleted. Without another super user
     * everything is deleted; when the lookup of that super user fails, the shared ones stay without an owner anyone
     * could sign in as (super users manage them; a later user with the same login does not get them).
     *
     * @param callable(string): bool|null $userExists whether a Matomo user has this login (default: Matomo's lookup)
     * @param callable(string): ?string|null $heir the super user who takes the shared explorations of the deleted login,
     *                                             null for none (default: the first super user other than the deleted one)
     * @param callable(string): string|null $languageOf the deleted login's language, '' when unknown (default: Matomo's,
     *                                                 read before Matomo deletes it: the plugin's handler runs first;
     *                                                 Matomo's default language for a user who never chose one)
     */
    public function deleteForUser(string $login, ?callable $userExists = null, ?callable $heir = null, ?callable $languageOf = null): void
    {
        $languageOf ??= [ConditionLanguage::class, 'ofUserOrDefault'];
        $userExists = $userExists ?? static function (string $candidate): bool {
            return !empty((new UsersModel())->getUser($candidate));
        };
        $heir = $heir ?? static function (string $deleted): ?string {
            foreach ((new UsersModel())->getUsersHavingSuperUserAccess() as $user) {
                if ((string) $user['login'] !== $deleted) {
                    return (string) $user['login'];
                }
            }
            return null;
        };
        $heirFailed = false;
        try {
            $heirLogin = $heir($login);
        } catch (\Throwable $e) {
            $heirLogin = null;
            $heirFailed = true;
        }
        $candidates = Db::fetchAll('SELECT login FROM `' . $this->table() . '` WHERE login = ?', [$login]);
        // exact, in PHP: DISTINCT would fold the spellings together under the table's collation
        $logins = array_values(array_unique(array_map(static fn (array $row): string => (string) $row['login'], $candidates), SORT_STRING));
        foreach ($logins as $candidate) {
            if ($candidate !== $login) {
                try {
                    if ($userExists($candidate)) {
                        continue;
                    }
                } catch (\Throwable $e) {
                    continue;
                }
            }
            if (($heirLogin !== null && $heirLogin !== '') || $heirFailed) {
                // the shared ones go on (to the new owner, or without one): their conditions keep their language
                $moved = [];
                foreach (Db::fetchAll('SELECT * FROM `' . $this->table() . '` WHERE shared = 1 AND ' . self::SAME_LOGIN, [$candidate, $candidate]) as $row) {
                    $row = self::row($row);
                    $moved[(int) $row['idsaved']] = is_array($row['state'] ?? null) ? $row['state'] : [];
                }
                try {
                    ConditionLanguage::keep($moved, (string) $languageOf($candidate));
                } catch (\Throwable $e) {
                    // without it the conditions are read in the new owner's language
                }
            }
            if ($heirLogin !== null && $heirLogin !== '') {
                // the last change stays, so the exploration keeps its place among the archived ones of its website
                Db::query('UPDATE `' . $this->table() . '` SET login = ? WHERE shared = 1 AND ' . self::SAME_LOGIN, [$heirLogin, $candidate, $candidate]);
            }
            if ($heirFailed) {
                // the shared ones stay (deleting them could not be undone), owned by no login a user could have
                Db::query('UPDATE `' . $this->table() . '` SET login = \'\' WHERE shared = 1 AND ' . self::SAME_LOGIN, [$candidate, $candidate]);
            }
            $gone = array_map(static fn (array $row): int => (int) $row['idsaved'], Db::fetchAll('SELECT idsaved FROM `' . $this->table() . '` WHERE ' . self::SAME_LOGIN, [$candidate, $candidate]));
            Db::query('DELETE FROM `' . $this->table() . '` WHERE ' . self::SAME_LOGIN, [$candidate, $candidate]);
            ConditionLanguage::forget($gone);
        }
    }

    public function deleteForSite(int $idSite): void
    {
        $gone = array_map(static fn (array $row): int => (int) $row['idsaved'], Db::fetchAll('SELECT idsaved FROM `' . $this->table() . '` WHERE idsite = ?', [$idSite]));
        Db::query('DELETE FROM `' . $this->table() . '` WHERE idsite = ?', [$idSite]);
        ConditionLanguage::forget($gone);
    }

    public function countFor(int $idSite, string $login): int
    {
        return (int) Db::fetchOne('SELECT COUNT(*) FROM `' . $this->table() . '` WHERE idsite = ? AND ' . self::SAME_LOGIN, [$idSite, $login, $login]);
    }

    public function table(): string
    {
        return Common::prefixTable(self::TABLE);
    }

    /** @return array<string, mixed> */
    private static function row(array $row): array
    {
        $state = json_decode((string) $row['state'], true);
        return [
            'idsaved' => (int) $row['idsaved'],
            'idsite' => (int) $row['idsite'],
            'login' => (string) $row['login'],
            'name' => (string) $row['name'],
            'state' => is_array($state) ? $state : [],
            // the text as it is stored (replaceState)
            'stored_state' => (string) $row['state'],
            'segment' => (string) $row['segment'],
            'shared' => (int) $row['shared'] === 1,
            'ts_created' => (string) $row['ts_created'],
            'ts_updated' => (string) $row['ts_updated'],
        ];
    }
}
