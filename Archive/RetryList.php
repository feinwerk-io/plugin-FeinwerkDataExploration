<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Archive;

use Piwik\Option;

/**
 * Days an exploration's archive could not be built (a failed or refused day gets no marker, Matomo would never build
 * it again): the hourly task invalidates them again, at most MAX_TRIES times per day, until they are built. One option per
 * exploration (`fw_dataexploration.archive_retry.<idSaved>`, JSON day => tries) and, where it is known which of a day's
 * archives are missing (it has one per segment), a second one that names them (`fw_dataexploration.archive_retry_of.<idSaved>`,
 * JSON day => list): the day leaves the list with the last of them. A day without an entry there gets all its tries.
 */
final class RetryList
{
    public const MAX_TRIES = 3;

    private const PREFIX = 'fw_dataexploration.archive_retry.';

    private const ARCHIVES = 'fw_dataexploration.archive_retry_of.';

    /** An archive of a day, for add(), leave() and done(): the record it holds and its segment ('': none). */
    public static function archive(string $recordName, string $segment): string
    {
        return substr(md5($recordName . '|' . $segment), 0, 10);
    }

    /** @param string|null $archive which one is missing (archive()); null: not known, or all of them */
    public function add(int $idSaved, string $day, ?string $archive = null): void
    {
        $days = self::read(self::PREFIX, $idSaved);
        $this->note($idSaved, $day, $archive, isset($days[$day]));
        self::write(self::PREFIX, $idSaved, $days + [$day => 0]);
    }

    /** A day that did not fail: a viewer's request left it for core:archive. It gets all its tries. */
    public function leave(int $idSaved, string $day, ?string $archive = null): void
    {
        $days = self::read(self::PREFIX, $idSaved);
        $this->note($idSaved, $day, $archive, isset($days[$day]));
        self::write(self::PREFIX, $idSaved, [$day => 0] + $days);
    }

    /** An archive of the day was built: once none of those that were missing is left, the day needs no further try. */
    public function done(int $idSaved, string $day, string $archive): void
    {
        // most days were never listed, and every one built is reported here: those are not worth a query
        if (!isset(self::known(self::PREFIX, $idSaved)[$day])) {
            return;
        }
        $days = self::read(self::PREFIX, $idSaved);
        if (!isset($days[$day])) {
            return;
        }
        $archives = self::read(self::ARCHIVES, $idSaved);
        $missing = $archives[$day] ?? [];
        $left = array_values(array_diff($missing, [$archive]));
        if (count($left) === count($missing)) {
            return;
        }
        if ($left !== []) {
            $archives[$day] = $left;
        } else {
            unset($archives[$day], $days[$day]);
            self::write(self::PREFIX, $idSaved, $days);
        }
        self::write(self::ARCHIVES, $idSaved, $archives);
    }

    /** counts one more try of each day */
    public function tried(int $idSaved, array $days): void
    {
        $all = self::read(self::PREFIX, $idSaved);
        foreach ($days as $day) {
            $all[$day] = ($all[$day] ?? 0) + 1;
        }
        self::write(self::PREFIX, $idSaved, $all);
    }

    /** @return array<int, list<string>> per exploration the days with fewer than MAX_TRIES tries (one option read) */
    public function due(): array
    {
        $due = [];
        foreach (Option::getLike(self::PREFIX . '%') as $name => $value) {
            $days = json_decode((string) $value, true);
            if (!is_array($days)) {
                continue;
            }
            $open = array_keys(array_filter($days, static fn ($tries): bool => (int) $tries < self::MAX_TRIES));
            if ($open !== []) {
                sort($open);
                $due[(int) substr((string) $name, strlen(self::PREFIX))] = array_map('strval', $open);
            }
        }
        ksort($due);
        return $due;
    }

    public function forget(int $idSaved): void
    {
        Option::delete(self::PREFIX . $idSaved);
        Option::delete(self::ARCHIVES . $idSaved);
    }

    /** Notes which archive of a day is missing, as long as that is known of every one of them. */
    private function note(int $idSaved, string $day, ?string $archive, bool $isListed): void
    {
        $archives = self::read(self::ARCHIVES, $idSaved);
        // another process that has just noted a missing archive lists the day right after: its note counts already
        $missing = $archives[$day] ?? ($isListed ? null : []);
        if ($archive !== null && $missing !== null) {
            $archives[$day] = array_values(array_unique([...$missing, $archive]));
        } else {
            unset($archives[$day]);
        }
        self::write(self::ARCHIVES, $idSaved, $archives);
    }

    /** @return array<string, mixed> by day, as the database has it now */
    private static function read(string $option, int $idSaved): array
    {
        // Matomo keeps an option for the whole process: another one may have listed a day since, which would be lost
        Option::clearCachedOption($option . $idSaved);
        return self::known($option, $idSaved);
    }

    /** @return array<string, mixed> by day, as this process read it last */
    private static function known(string $option, int $idSaved): array
    {
        $days = json_decode((string) Option::get($option . $idSaved), true);
        return is_array($days) ? $days : [];
    }

    private static function write(string $option, int $idSaved, array $days): void
    {
        if ($days === []) {
            Option::delete($option . $idSaved);
        } else {
            Option::set($option . $idSaved, (string) json_encode($days));
        }
    }
}
