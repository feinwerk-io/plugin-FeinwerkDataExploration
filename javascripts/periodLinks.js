/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
/**
 * The links in the notes above a saved exploration's report (SavedReport/SavedReportNotes.php): each shows the page for the
 * days it names, as if they had been chosen in the calendar.
 */
(function ($) {
    'use strict';

    /**
     * Matomo draws the report anew, and the link that had the focus goes with the old one: the focus goes on to the first
     * link of the new report's notes, or to its title. A focus that the user has moved meanwhile stays. A report that is
     * added up first can take more than a minute.
     */
    function focusNewReport(link) {
        var until = Date.now() + 180000;
        var timer = window.setInterval(function () {
            if (Date.now() < until && link.isConnected) {
                return;
            }
            var focused = document.activeElement;
            var report = document.querySelector('.dataTable[data-report="FeinwerkDataExploration.getSavedReport"]');
            var isDone = Date.now() >= until || (focused && focused !== document.body);
            if (!isDone && !report) {
                return;
            }
            window.clearInterval(timer);
            if (isDone) {
                return;
            }
            var target = report.querySelector('.fwde-period-link');
            if (!target) {
                // Matomo's card around the report has its title
                target = (report.closest('.card') || report).querySelector('h2') || report;
                target.setAttribute('tabindex', '-1');
            }
            target.focus({ preventScroll: true });
        }, 250);
    }

    $(document).on('click', '.fwde-period-link', function (event) {
        var days = String(this.getAttribute('data-fwde-days') || '').split(',');
        var MatomoUrl = window.CoreHome && window.CoreHome.MatomoUrl;
        if (days.length !== 2 || !MatomoUrl) {
            return;
        }
        event.preventDefault();
        focusNewReport(this);
        MatomoUrl.updateHash($.extend({}, MatomoUrl.hashParsed.value, {
            period: days[0] === days[1] ? 'day' : 'range',
            date: days[0] === days[1] ? days[0] : days.join(',')
        }));
    });
}(jQuery));
