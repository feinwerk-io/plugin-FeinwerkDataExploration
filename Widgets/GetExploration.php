<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkDataExploration\Widgets;

use Piwik\Plugins\FeinwerkDataExploration\Saved\SavedExplorationRules;
use Piwik\Piwik;
use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Plugin\Manager;
use Piwik\Plugins\FeinwerkDataExploration\Archive\ArchiveSettings;
use Piwik\Plugins\FeinwerkDataExploration\Archive\HistoryQueue;
use Piwik\Plugins\FeinwerkDataExploration\Archive\SegmentChoice;
use Piwik\Plugins\FeinwerkDataExploration\Definition\ComparisonList;
use Piwik\Plugins\FeinwerkDataExploration\Engine\AccessPolicy;
use Piwik\Plugins\FeinwerkDataExploration\Engine\LimitsProvider;
use Piwik\Plugins\FeinwerkDataExploration\Engine\TrendExplorer;
use Piwik\Plugins\FeinwerkDataExploration\Engine\VisitsLog;
use Piwik\Plugins\FeinwerkDataExploration\Fast\FastSources;
use Piwik\Plugins\VisitTime\Columns\LocalTime;
use Piwik\Site;
use Piwik\Widget\Widget;
use Piwik\Widget\WidgetConfig;

/**
 * The exploration page: a client-rendered Vue app inside Matomo's reporting page, so the period selector and the
 * segment editor drive it. configure() runs whenever the widget list is built, so it stays cheap; the app loads the
 * dimension, metric and goal lists itself.
 */
class GetExploration extends Widget
{
    private const MENU_NAMES = ['General_Actions' => 'Actions_Behaviour', 'Referrers_Referrers' => 'Referrers_Acquisition'];

    /**
     * Matomo's sections a saved exploration can show in as a report (saved reports), by Matomo's names;
     * Ecommerce only on an e-commerce website.
     *
     * @return list<array{id: string, name: string}>
     */
    public static function menuSections(int $idSite): array
    {
        $sections = [];
        foreach (SavedExplorationRules::MENU_SECTIONS as $id) {
            if ($id === SavedExplorationRules::MENU_ECOMMERCE && !Site::isEcommerceEnabledFor($idSite)) {
                continue;
            }
            // Matomo's menu names two sections differently from their ids (ActionsCategory, ReferrersCategory)
            $sections[] = ['id' => $id, 'name' => Piwik::translate(self::MENU_NAMES[$id] ?? $id)];
        }
        return $sections;
    }

    public static function configure(WidgetConfig $config)
    {
        $config->setCategoryId('FeinwerkDataExploration_Explorations');
        $config->setSubcategoryId('FeinwerkDataExploration_FreeFormTable');
        $config->setName('FeinwerkDataExploration_FreeFormTable');
        $config->setOrder(1);
        $config->setIsWide();
        $config->setIsNotWidgetizable();
        $config->setClientSideComponent('FeinwerkDataExploration', 'ExplorationPage');

        $idSite = Common::getRequestVar('idSite', 0, 'int');
        if ($idSite < 1 || !AccessPolicy::canUse($idSite)) {
            $config->disable();
            return;
        }

        $limits = (new LimitsProvider())->get();
        $config->setClientSideProps(WidgetProps::common($idSite) + [
            'maxRows' => $limits->maxRows,
            'maxCompareColumns' => ComparisonList::maxColumns($limits),
            'maxTrendLines' => TrendExplorer::maxLines($limits),
            'defaultRows' => $limits->defaultRows,
            'currencySymbol' => Site::getCurrencySymbolFor($idSite),
            'hourLabels' => self::hourLabels(),
            'menuSections' => self::menuSections($idSite),
            'archiveHistoryFrom' => self::archiveHistoryFrom($idSite),
            // the website's segments come when the page opens (getSegmentChoice): this runs for every menu
            'segmentChoice' => SegmentChoice::offeredTo($idSite),
            'visitsLogTakesRow' => VisitsLog::takesRowSegment(),
            // only whether this Matomo can have fast data: the page asks for the website's (getFastData)
            'fastData' => StaticContainer::get(FastSources::class)->exist(),
        ]);
    }

    /**
     * The first day a changed archived exploration's history reaches again: the save panel
     * names it before a change starts the history again; null while archiving is off or when nothing is lost.
     */
    private static function archiveHistoryFrom(int $idSite): ?string
    {
        $settings = ArchiveSettings::fromConfig();
        return $settings->reports
            ? (new HistoryQueue())->lostBefore($idSite, $settings->historyMonths, HistoryQueue::websiteToday($idSite))
            : null;
    }

    /**
     * The 24 hour labels as the exploration API writes them (VisitTime, the user's 12- or 24-hour clock); the chart
     * orders the hours by them. Empty without VisitTime (then there is no hour dimension).
     *
     * @return string[]
     */
    private static function hourLabels(): array
    {
        // VisitTime loads its functions only with the classes that use them, which this request may never touch
        if (!Manager::getInstance()->isPluginActivated('VisitTime') || !class_exists(LocalTime::class)
            || !function_exists('Piwik\Plugins\VisitTime\getTimeLabel')) {
            return [];
        }
        return array_map(static fn (int $hour): string => \Piwik\Plugins\VisitTime\getTimeLabel($hour), range(0, 23));
    }
}
