<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Engine;

use Piwik\Piwik;
use Piwik\Plugins\UsersManager\Model as UsersModel;
use Piwik\Site;
use Piwik\Plugins\FeinwerkDataExploration\SystemSettings;

/**
 * Who may run explorations: never anonymous users, and only users with at least the role chosen in the
 * settings (default: view) on the site.
 */
final class AccessPolicy
{
    public static function canUse(int $idSite): bool
    {
        try {
            self::check($idSite);
            return true;
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Who may share an exploration with the website's users: at least write access. Users with
     * view access save explorations for themselves only.
     */
    /**
     * Matomo's copy dialog lists only websites with write access: without write access anywhere, the page shows no copy
     * action.
     */
    public static function canCopy(): bool
    {
        try {
            return Piwik::isUserHasSomeWriteAccess();
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** Archiving an exploration for every pre-processed segment multiplies the work of each run: the website's admins. */
    public static function canArchiveSegments(int $idSite): bool
    {
        try {
            return Piwik::isUserHasAdminAccess($idSite);
        } catch (\Throwable $e) {
            return false;
        }
    }

    public static function canShare(int $idSite): bool
    {
        try {
            return Piwik::isUserHasWriteAccess($idSite);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Whether another user may use explorations on the website by the plugin's minimum role (saved reports:
     * the owner of a scheduled report or of an Email Reports Pro run). Reads the user's roles without an access check;
     * never anonymous.
     */
    public static function canUseAs(string $login, int $idSite): bool
    {
        if ($login === '' || $login === 'anonymous') {
            return false;
        }
        try {
            $model = new UsersModel();
            $user = $model->getUser($login);
            if (empty($user)) {
                return false;
            }
            if (!empty($user['superuser_access'])) {
                return true;
            }
            $role = self::minimumRole();
            if ($role === 'superuser') {
                return false;
            }
            $needed = ['view' => 1, 'write' => 2, 'admin' => 3][$role] ?? 1;
            foreach ($model->getSitesAccessFromUser($login) as $access) {
                if ((int) $access['site'] === $idSite && (['view' => 1, 'write' => 2, 'admin' => 3][$access['access']] ?? 0) >= $needed) {
                    return true;
                }
            }
            return false;
        } catch (\Throwable $e) {
            return false;
        }
    }

    public static function check(int $idSite): void
    {
        Piwik::checkUserIsNotAnonymous();

        switch (self::minimumRole()) {
            case 'superuser':
                Piwik::checkUserHasSuperUserAccess();
                break;
            case 'admin':
                Piwik::checkUserHasAdminAccess($idSite);
                break;
            case 'write':
                Piwik::checkUserHasWriteAccess($idSite);
                break;
            default:
                Piwik::checkUserHasViewAccess($idSite);
        }

        // a roll-up site (RollUpReporting) has no raw data of its own
        if (self::isRollUp($idSite)) {
            throw new ExplorationException('FeinwerkDataExploration_ErrorRollUp');
        }
    }

    private static function isRollUp(int $idSite): bool
    {
        try {
            return Site::getTypeFor($idSite) === 'rollup';
        } catch (\Throwable $e) {
            return false;
        }
    }

    private static function minimumRole(): string
    {
        try {
            $role = (string) (new SystemSettings())->minimumRole->getValue();
        } catch (\Throwable $e) {
            $role = 'view';
        }
        return in_array($role, SystemSettings::ROLES, true) ? $role : 'view';
    }
}
