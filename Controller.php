<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration;

use Piwik\Site;
use Piwik\Common;
use Piwik\Period;
use Piwik\Period\Factory as PeriodFactory;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\KeptDays;
use Piwik\Plugins\FeinwerkDataExploration\Engine\CostGuard;
use Piwik\Plugins\FeinwerkDataExploration\Engine\ExplorationWindow;
use Piwik\Plugins\FeinwerkDataExploration\Engine\Limits;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastPath;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastSources;
use Piwik\Plugins\FeinwerkDataExploration\Query\QueryRunner;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedReportTable;
use Piwik\Plugins\FeinwerkDataExploration\SavedReport\ArchivedResult;
use Piwik\Container\StaticContainer;
use Piwik\Nonce;
use Piwik\Piwik;
use Piwik\Plugin\Manager as PluginManager;
use Piwik\Plugins\FeinwerkDataExploration\ConnectorInstaller\ConnectorInstaller;
use Piwik\Plugins\FeinwerkDataExploration\Engine\AccessPolicy;
use Piwik\Plugins\FeinwerkDataExploration\Feedback\PluginFeedback;
use Piwik\Plugins\FeinwerkDataExploration\Saved\ReportVisibility;
use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationStore;
use Piwik\Plugins\FeinwerkDataExploration\Promo\PromoLine;
use Piwik\Plugins\FeinwerkDataExploration\Widgets\WidgetProps;
use Piwik\Translation\Translator;
use Piwik\Url;
use Piwik\View;

/**
 * The plugin's admin pages: only the Feinwerk Connector installer (promotion kit; every Feinwerk plugin offers it; the
 * explorations themselves are Vue widgets). Extends Plugin\Controller, so the installer page sets up
 * the admin variables itself (renderConnectorInstaller()).
 */
class Controller extends \Piwik\Plugin\Controller
{
    /**
     * The footer under a saved exploration's report (saved reports): "Open in exploration" (the free-form
     * table with the saved exploration, same website and period) and the feedback line. Empty when the user may not see
     * the exploration and in an embed (WidgetProps::isEmbedded()).
     */
    public function reportFooter()
    {
        $idSite = Common::getRequestVar('idSite', 0, 'int');
        $idSaved = Common::getRequestVar('idSaved', 0, 'int');
        if ($idSite < 1 || !AccessPolicy::canUse($idSite)) {
            return '';
        }
        if (!self::canFetchSaved($idSite, $idSaved)) {
            return '';
        }
        if (WidgetProps::isEmbedded()) {
            // the website's own viewers see an embed: no feedback line, no link into Matomo
            return '';
        }
        [$period, $date, $shortened] = self::explorablePeriod($idSite, $idSaved, Common::getRequestVar('period', 'day', 'string'),
            Common::getRequestVar('date', 'yesterday', 'string'));
        $params = ['idSite' => $idSite, 'period' => $period, 'date' => $date];
        $hash = $params + ['category' => 'FeinwerkDataExploration_Explorations', 'subcategory' => 'FeinwerkDataExploration_FreeFormTable',
            'fwdeSaved' => $idSaved] + ($shortened ? ['fwdeShortened' => $date] : [])
            + (self::opensWithArchive($idSite, $idSaved, $period, $date) ? ['fwdeArchived' => $idSaved . ',' . $period . ',' . $date] : []);
        $view = new View('@FeinwerkDataExploration/reportFooter');
        $view->idSite = $idSite;
        $view->exploreUrl = 'index.php?' . Url::getQueryStringFromParameters(['module' => 'CoreHome', 'action' => 'index'] + $params)
            . '#?' . Url::getQueryStringFromParameters($hash);
        // the tip line for admins and super users (null for others and with promotions off); the page leaves it out
        // in a dashboard widget (SavedReportFooter.vue)
        $view->promo = WidgetProps::promotions(false, static function (): ?array {
            return null;
        }, static function () use ($idSite): ?array {
            return PromoLine::current($idSite);
        })['promo'];
        // the page drops the support link in a dashboard widget only (it would crowd the small widget), the report's
        // menu page keeps it (SavedReportFooter.vue)
        $view->feedback = PluginFeedback::clientProps(
            StaticContainer::get(PluginFeedback::class)->isEnabled(),
            (string) StaticContainer::get(Translator::class)->getCurrentLanguage(),
            (string) PluginManager::getInstance()->getLoadedPlugin(PluginFeedback::PLUGIN)->getVersion()
        );
        return $view->render();
    }

    /** Whether the current user may see saved exploration $idSaved of website $idSite as a report: its row alone. */
    private static function canFetchSaved(int $idSite, int $idSaved): bool
    {
        $row = (new SavedExplorationStore())->get($idSaved);
        return $row !== null && (int) $row['idsite'] === $idSite && (new ReportVisibility())->canFetch($row, $idSite);
    }

    /**
     * A KPI card's dashboard widget: the card for the dashboard's period and segment, asked by the page
     * through getKpiCard, with the footer (Open in exploration, the feedback thumbs; no support link in a dashboard
     * widget; neither in an embed, WidgetProps::isEmbedded()). Empty for a card the user may not see.
     */
    public function kpiCard()
    {
        $idSite = Common::getRequestVar('idSite', 0, 'int');
        $idSaved = Common::getRequestVar('idSaved', 0, 'int');
        if ($idSite < 1 || !AccessPolicy::canUse($idSite)) {
            return '';
        }
        if (!self::canFetchSaved($idSite, $idSaved)) {
            return '';
        }
        // a card is never archived: no lookup of the website's archived explorations
        [$period, $date, $shortened] = self::explorablePeriod($idSite, $idSaved, Common::getRequestVar('period', 'day', 'string'),
            Common::getRequestVar('date', 'yesterday', 'string'), false);
        $params = ['idSite' => $idSite, 'period' => $period, 'date' => $date];
        $hash = $params + ['category' => 'FeinwerkDataExploration_Explorations', 'subcategory' => 'FeinwerkDataExploration_FreeFormTable',
            'fwdeSaved' => $idSaved] + ($shortened ? ['fwdeShortened' => $date] : []);
        $feedback = PluginFeedback::clientProps(
            StaticContainer::get(PluginFeedback::class)->isEnabled(),
            (string) StaticContainer::get(Translator::class)->getCurrentLanguage(),
            (string) PluginManager::getInstance()->getLoadedPlugin(PluginFeedback::PLUGIN)->getVersion()
        );
        $view = new View('@FeinwerkDataExploration/kpiCard');
        $view->idSite = $idSite;
        $view->idSaved = $idSaved;
        $embedded = WidgetProps::isEmbedded();
        // in an embed the website's own viewers see the card: no link into Matomo, no feedback
        $view->exploreUrl = $embedded ? '' : 'index.php?' . Url::getQueryStringFromParameters(['module' => 'CoreHome', 'action' => 'index'] + $params)
            . '#?' . Url::getQueryStringFromParameters($hash);
        $view->currencySymbol = Site::getCurrencySymbolFor($idSite);
        $view->feedback = ['supportUrl' => ''] + ($embedded ? ['enabled' => false] : []) + $feedback;
        return $view->render();
    }

    /**
     * The period "Open in exploration" opens: a report's period, or for one longer than an
     * exploration covers (archived reports answer any period) its last days as a range, ending with the period or today;
     * several periods (a KPI card's line) and anything Matomo cannot read stay as they are. A period over maxDays that an
     * exploration covers as a longer period (up to longPeriodDays and within its visit threshold) or from the fast copy
     * stays too, and so does
     * a period of an archived saved table without a pivot that ends within the archive's reach: the page shows its
     * archived result for it.
     *
     * @param bool $mayBeArchived false for a KPI card, which is never archived
     * @return array{0: string, 1: string, 2: bool} period, date and whether the period was shortened (the page then says
     *         so while it shows that range: hash key fwdeShortened)
     */
    private static function explorablePeriod(int $idSite, int $idSaved, string $period, string $date, bool $mayBeArchived = true): array
    {
        try {
            if (Period::isMultiplePeriod($date, $period)) {
                return [$period, $date, false];
            }
            $limits = (new LimitsProvider())->get();
            $maxDays = $limits->maxDays;
            $days = SavedReportTable::periodDays($idSite, $period, $date);
            if ($days <= $maxDays || ($days <= $limits->allowedDays() && self::fitsAsLongPeriod($idSite, $period, $date, $limits))
                || FastPath::covers($limits, $idSite, $period, $date)) {
                return [$period, $date, false];
            }
            if ($mayBeArchived && self::showsArchivedResult($idSite, $idSaved, $period, $date)) {
                return [$period, $date, false];
            }
            return ['range', ExplorationWindow::lastDays($idSite, $period, $date, $maxDays), true];
        } catch (\Throwable $e) {
            return [$period, $date, false];
        }
    }

    /**
     * Whether the page shall open the period with the exploration's archived result, as the report shows it, although a
     * fast copy may have the period: days of it have lost their raw data, so the copy lacks them too and has fewer days than
     * the archive. Hash key
     * fwdeArchived with the exploration and the period, valid while the page shows both. A period of up to maxDays days opens from the raw data
     * with the page's warning, whose link leads to the same result.
     */
    private static function opensWithArchive(int $idSite, int $idSaved, string $period, string $date): bool
    {
        try {
            $limits = (new LimitsProvider())->get();
            if (!StaticContainer::get(FastSources::class)->exist() || Period::isMultiplePeriod($date, $period)
                || SavedReportTable::periodDays($idSite, $period, $date) <= $limits->maxDays) {
                return false;
            }
            $archived = ArchivedResult::tableOf($idSite, $idSaved);
            return $archived !== null && SavedReportTable::reportHasMore($archived, $period, $date, $limits);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Whether the page shows the saved exploration's archived result for the period: an archived table without a pivot,
     * and a period that ends within the archive's reach (before it, the archive holds none of its days, unless they are
     * kept in the earlier way of counting).
     */
    private static function showsArchivedResult(int $idSite, int $idSaved, string $period, string $date): bool
    {
        try {
            $archived = ArchivedResult::tableOf($idSite, $idSaved);
            if ($archived === null) {
                return false;
            }
            $end = PeriodFactory::makePeriodFromQueryParams(Site::getTimezoneFor($idSite), $period, $date)->getDateEnd()->toString();
            return $end >= HistoryQueue::reachOf($archived, ArchiveSettings::fromConfig())
                || StaticContainer::get(KeptDays::class)->find($archived->under(''), $period, $date, '') !== null;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** Whether an exploration covers the period as a longer one: its visits within the threshold of longer periods. */
    private static function fitsAsLongPeriod(int $idSite, string $period, string $date, Limits $limits): bool
    {
        try {
            $window = ExplorationWindow::for($idSite, $period, $date, $limits);
            $threshold = $limits->visitThreshold($window->long);
            return (new CostGuard(new QueryRunner($limits)))->visits($idSite, $window->startUtc, $window->endUtc, $limits, $window->cacheTtl(), $threshold) <= $threshold;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Kit: the Feinwerk Connector installer page (ConnectorInstaller/ConnectorInstaller.php). Super users only.
     */
    public function connectorInstaller()
    {
        Piwik::checkUserHasSuperUserAccess();
        $env = ConnectorInstaller::environment();
        $redirect = ConnectorInstaller::redirectFor($env);
        if ($redirect !== null) {
            Url::redirectToUrl($redirect);

            return '';
        }

        return $this->renderConnectorInstaller($env, null);
    }

    /**
     * Kit: the click. Matomo's password check first (it comes back here by GET with these parameters), then the nonce
     * (verified and discarded, as Matomo's own install action does), then install when the files are missing, and
     * activate. Success: on to the connector; any failure: back on the page with Matomo's reason.
     */
    public function connectorInstallerRun()
    {
        Piwik::checkUserHasSuperUserAccess();
        $env = ConnectorInstaller::environment();
        $redirect = ConnectorInstaller::redirectFor($env);
        if ($redirect !== null) {
            // active: the connector; switched off: admin home (never the page's "open the connector" fallback)
            Url::redirectToUrl($redirect);

            return '';
        }
        $state = ConnectorInstaller::decide($env);
        if ($state !== ConnectorInstaller::INSTALL && $state !== ConnectorInstaller::ACTIVATE) {
            return $this->renderConnectorInstaller($env, null);
        }

        $nonce = Common::getRequestVar('nonce', '', 'string');
        $retry = Common::getRequestVar('retry', 0, 'int') === 1;
        $verified = StaticContainer::get(\Piwik\Plugins\Login\PasswordVerifier::class)->requirePasswordVerifiedRecently([
            'module' => ConnectorInstaller::PLUGIN,
            'action' => 'connectorInstallerRun',
            'nonce' => $nonce,
            'retry' => $retry ? 1 : 0,
        ]);
        if (!$verified) {
            // Matomo is sending the user to its password page (it returns only when its redirect is off)
            return '';
        }

        $nonceError = Nonce::verifyNonceWithErrorMessage(ConnectorInstaller::NONCE, $nonce);
        if ($nonceError !== '') {
            // An expired nonce or Matomo's referrer check (seen right after its password step, e.g. after an SSO login):
            // nothing is installed, the page comes back with a fresh button and a short note. A second failure in a row
            // has a lasting cause (proxy, trusted host, origin): then Matomo's own reason, which may hold its FAQ link.
            return $retry
                ? $this->renderConnectorInstaller($env, ['ok' => false, 'message' => $nonceError, 'html' => true])
                : $this->renderConnectorInstaller($env, null, true);
        }
        $turn = ConnectorInstaller::claimTurn();
        if ($turn === ConnectorInstaller::BUSY) {
            // the other installation takes longer than a click may wait: nothing is done, the button stays
            return $this->renderConnectorInstaller($env, null, false, true);
        }
        try {
            Nonce::discardNonce(ConnectorInstaller::NONCE);
            if ($turn === ConnectorInstaller::DONE) {
                ConnectorInstaller::endTurn();
                Url::redirectToUrl(ConnectorInstaller::CONNECTOR_URL);

                return '';
            }

            return $this->installConnector();
        } finally {
            ConnectorInstaller::endTurn();
        }
    }

    /**
     * Kit: the click's work, while no other click installs.
     */
    private function installConnector(): string
    {
        // another click may have installed the connector, or removed half of one, while this one waited for its turn
        ConnectorInstaller::forgetEnvironment();
        $env = ConnectorInstaller::environment();
        $state = ConnectorInstaller::decide($env);
        if ($state !== ConnectorInstaller::INSTALL && $state !== ConnectorInstaller::ACTIVATE) {
            return $this->renderConnectorInstaller($env, null);
        }
        $result = ConnectorInstaller::run(
            $state === ConnectorInstaller::ACTIVATE,
            static function (): void {
                ConnectorInstaller::install();
            },
            static function (): void {
                PluginManager::getInstance()->activatePlugin(ConnectorInstaller::CONNECTOR);
            }
        );
        if ($result['ok']) {
            ConnectorInstaller::forgetInterruption();
            // the redirect ends the request
            ConnectorInstaller::endTurn();
            Url::redirectToUrl(ConnectorInstaller::CONNECTOR_URL);
        }

        ConnectorInstaller::removeLeftovers($result);
        // the snapshot is from before the click: read the situation the attempt left (downloaded but not activated)
        ConnectorInstaller::forgetEnvironment();

        return $this->renderConnectorInstaller(ConnectorInstaller::environment($result['failed'] === 'activate'), $result);
    }

    /**
     * @param array<string, bool> $env
     * @param array{ok: bool, message: string, html: bool, failed?: string}|null $result
     * @param bool $clickAgain the nonce no longer matched: a fresh button and a short note
     * @param bool $busy another click's installation still runs
     */
    private function renderConnectorInstaller(array $env, ?array $result, bool $clickAgain = false, bool $busy = false): string
    {
        $view = new View('@FeinwerkDataExploration/connectorInstaller');
        // an admin page without a website: setGeneralVariablesView() needs idSite (the menu entry is reached from
        // admin pages without one); the admin variables also send X-Frame-Options as enable_framed_settings says
        $this->setBasicVariablesView($view);
        \Piwik\Plugin\ControllerAdmin::setBasicVariablesAdminView($view);
        $state = ConnectorInstaller::decide($env);
        $view->installerState = $state;
        $view->installerError = $result !== null && !$result['ok'] ? $result : null;
        $view->installerNonce = $state === ConnectorInstaller::INSTALL || $state === ConnectorInstaller::ACTIVATE
            ? Nonce::getNonce(ConnectorInstaller::NONCE)
            : '';
        $view->installerLinks = ConnectorInstaller::manualLinks();
        $view->installerWordPressUrl = ConnectorInstaller::wordpressUrl();
        $view->installerConnectorUrl = ConnectorInstaller::CONNECTOR_URL;
        $view->installerPhpFloor = ConnectorInstaller::PHP_FLOOR;
        $view->installerPluginsAdmin = $env['pluginsAdmin'];
        // unzipping into it would write over the files it comes from, so no steps by hand either
        $view->installerLinkedFolder = $env['checkout'] ?? false;
        $view->installerConsoleCommand = ConnectorInstaller::CONSOLE_COMMAND;
        $view->installerClickAgain = $clickAgain;
        $view->installerBusy = $busy;
        $view->installerInterrupted = ConnectorInstaller::interrupted();
        // <html lang> and piwik.language: setBasicVariablesView() does not set them on this page
        $view->language = ConnectorInstaller::pageLanguage();

        return $view->render();
    }
}
