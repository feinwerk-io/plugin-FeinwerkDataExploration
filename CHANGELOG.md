# Changelog

## 5.19.0

- **A table by date or hour alone starts with the oldest day or hour** and reads like a calendar. Before, it started with the most
  visited one. A click on a metric sorts as before. Explorations saved before, and links, keep the order they had: to change one, open it,
  click the heading Date or Hour and save it.
- **A table by date alone shows every day with visits**, also in exports, and a saved report of it has them all too, in Matomo's
  scheduled e-mails as well, which show 23 rows of other reports. Before, it ended at the row limit: with the usual 100 rows a year ended in
  April. The choice of rows is gone there. That also holds for explorations saved with fewer rows, such as the ten days with the most
  visits: their reports now list every day, in the saved order. A filter on the metric keeps such a list short. In the API every day is the
  default without `limit`.
- **In a wide table the row menu (⋮) stays at the right edge** while you scroll sideways, as the dimensions stay on the left. On a phone
  it does so where it covers no numbers.
- The trend of more than 31 days calculated from the raw data begins with the day of the website's first data instead of a flat line at 0.
- The title of a table with columns (pivot) names them ("Country, columns: Device type"), also as the suggested name when you save it.
  The choice of 3, 5 or 10 columns has a visible name.
- **Manage explorations** says which explorations are archived for the website's pre-processed segments too, and administrators of the
  website switch it there, also for shared explorations of colleagues. A sentence says how much work that adds and for which segments. In the
  save panel "More options" names what it holds. New in the API: `setSavedExplorationSegments`.
- A long name of a missing value ("Campaign name not defined") was cut in its middle. The table and the chart's axis now say "not defined"; the
  whole text shows on hover and with "Show full values", and stays in exports.
- Days in the table are written as in the chart ("Tue, Dec 8, 2026"). Exports, the API and reports keep 2026-12-08.
- Compared saved reports show the change in percent for every count and sum, also for pageviews,
  which had none until now.
- A link with a filter that is not valid says that it was left out. Before, the table showed more rows without a word.
- The question before a shared exploration is deleted says "for everyone" in the save panel too.
- The sentence "The history of this report is being prepared" also shows when only the compared period or segment lacks days, and no
  longer beside a comparison that is complete.
- The chart by date and the trend no longer draw days as 0 whose figures are missing (raw data deleted, or not archived yet), also for a
  compared period. They leave them out and say so.
- A saved report with the dimension "Date" that is compared with another period compares the days by their place, as the page does: the first
  day with the first day of the other period. Before, every compared day said 0, because Matomo looks for the same date in both periods. A
  day that the other period does not have, or that is still to come, shows a dash.
- A saved report with several dimensions or a pivot that is calculated from the raw data needs far less memory in Matomo's scheduled e-mails
  and with one row per combination.
- The note on the days a saved report lacks also counts those that are archived but not added up for the period yet.
- In Matomo's scheduled e-mails the row "Others" shows a dash for a metric that cannot be added up over the rows, such as the visits of
  several pages or a rate. Before, it said 0.
- While a table is scrolled sideways, small dark marks no longer show in the columns that stay in view.
- Going through the headings of a wide table with the keyboard, the focused one is always in view, never behind a column that stays.
- Hours and weekdays sorted by their own column run in the order of time, on the page, in its charts and in saved reports. With a
  12-hour clock 1 PM stood before 2 AM, and Friday before Monday. A chart by hour also has the hours without visits.
- On a phone a compared table shows by which dimension it is sorted, whichever it is.
- An exploration by date, hour or weekday that was saved as a donut opens its report as bars, as the page shows it, and its report offers
  no pie any more. The picture of a report by date in Matomo's scheduled e-mails has upright bars, one for each day.

## 5.18.0

**Figures that change**

- **Segments on pages, events or other actions now count like Matomo's own reports.** Such a segment picks visits, and a table counts
  every page view and event of these visits. Before, it counted only the matching ones: with a segment on the page /shop, a table of pages
  showed that page alone. Figures under such segments therefore rise, and further pages and events appear. To see only the matching pages
  or events, make the page or the event one of the table's dimensions and filter by it. Segments on visits (country, device, channel,
  goals and so on) count as before.
- Saved explorations as reports, widgets, KPI cards and emails count the same way. For an exploration with such a segment, and for reports
  shown with one, the days in the archive are calculated again in the background, as far back as the history setting and your raw data
  reach. Until then a short period is calculated from the raw data, and a longer one names the days it has. KPI cards are always
  calculated from the raw data: they show the new figures at once, for the compared period too.
- Days whose raw data is gone cannot be calculated again. They stay visible as they were counted, and the report says so: "Counted the
  earlier way", which means only the actions that match the segment. The two ways are never added up in one figure. A report shows the way
  that has more of the period's days, says in one sentence which days its figures cover, and leads to the other days with one click.
  A trend marks the change with a line and its date. Where two compared periods or segments are counted in two ways, "not comparable: counted
  in two ways" stands in place of the change in percent, and a page or event of which the earlier days hold nothing shows a dash, not 0.
  Matomo's own scheduled emails and exported files have no place for these sentences.
- After the update Matomo's archiving has more to do for a while: for each saved exploration with such a segment it calculates the last
  six months again (`archive_history_months`), which is about 215 small archives. For explorations that are archived for the website's
  pre-processed segments too, it does so again for each of the segments concerned. It takes up five explorations per hour, all websites
  together (`archive_history_batch`). If that is too much for your server, lower one of the two settings before the update. An
  exploration you save meanwhile does not wait for the others.
- On the Explorations page, a month under a segment on a very popular page can take longer than before and reach the time limit on a large
  website, because all pages of these visits are read. A shorter period helps, or saving the exploration: Matomo then archives it day by day.
- The sum and the average of event values are now right with a segment that combines a goal and an action with OR.

**Saved reports, widgets and KPI cards**

- **A saved report keeps its figures when you open it as an exploration.** Where Matomo has deleted raw data of the period, the
  exploration page calculated lower figures than the report showed. Its warning now offers "Show the report's figures": the page
  shows them from Matomo's archive, and "Calculate from the raw data" leads back. Where the figures cannot be read, the page says why
  and shows those it can calculate.
- A saved report over a period that the archive does not hold completely no longer loses its first days one by one while Matomo deletes old
  raw data: the archive answers when it holds a day whose raw data is gone and more of the period's days than the raw data still has.
- A saved report that covers only a part of its period names the days it lacks and those it leads to. It no longer says that its days fill in
  with the next archiving runs when none of them can still come, because their raw data is gone or the history setting does not reach
  back to them.
- The sentence "The history of this report is being prepared" stands only above a report that lacks days, no longer above complete figures.
  While you compare it stays, because the other period or segment can lack them.
- A saved report names its segment above the table ("Segment of this report: Mobile visitors"), as the Explorations page does.
- Saved reports of page, entry page, exit page, download and outlink URLs show the paths and name the website's host once in the
  heading while all URLs share it, as the Explorations page does, which now also does so for downloads and outlinks. The whole URL
  shows on hover and stays in exports and emails.
- The report of a saved exploration for a date range shows the new figures soon after Matomo has calculated one of its past days again,
  for example because of a late visit. The same goes for a range that ends today. Until now it could keep the old ones until the next day.
- The report of a saved exploration for a date range that needs more memory than PHP allows says so at once instead of trying to add the
  range up on every view. Figures the range already had stay, unless one of its days was calculated again since. It is tried again as
  soon as PHP may use more memory or more of its days are archived, and otherwise after some minutes.
- A KPI card's line shows which days its number covers: these days are drawn strong, the days before them pale, and a tooltip,
  on a phone or tablet a line of text, names them ("The number covers: Tue, Dec 15 to Mon, Dec 21"). It says when the line covers only
  the last days of a longer period.
- KPI cards compare a date range too: with as many days directly before it, whichever comparison the card has ("vs. the 30 days
  before"). A range that is not over yet is compared up to the same point.
- A KPI card whose period lacks raw data for some days says so below its number, and that a count or a sum is too low because of it.
- On phones, saved reports and their dashboard widgets show their numbers whole: the last digit could be cut off. In a comparison the change
  stands below its number, and the names of the periods are no longer cut off.
- Compared rows of a saved report no longer say "0%" beside a value that has no share, such as the visits of a page, and a period compared
  after one without any visit shows its own shares and totals. The flat view of a very large archived report (more than 10,000 combinations) shows
  no shares any more: it leaves the smallest combinations out, so they were slightly too high.
- An exploration saved through the API without a sort is sorted by its first metric as a report and widget too, and an older one saved
  with one goal chosen by that goal's conversions, conversion rate or revenue, as on the Explorations page.

**Explorations page**

- The dimensions are one ordered list: move, replace or remove each one with a click, "Add dimension" appends the next. Removing the
  second one no longer takes the third one away with it.
- Tables of pages and page titles are calculated faster on MySQL 8 and on MariaDB 10.2 or newer, most of all over a week or longer on large
  websites.
- While comparing, one box names every column that could not be calculated, with the reason. "Try again" asks for that column alone, "Try
  all again" for all of them, one after another. The trend of a comparison that lacks a line says so and offers "Try again" too.
- A trend by week or month draws the way to or from a week or month that is not complete with dots, and a line below it says so. A period
  that ends in the middle of a week no longer looks like a fall at the end. A trend over many months names the months below its lines.
- The headings of metrics, compared segments and pivot values take several lines once a wide table has to scroll sideways, so more columns
  fit on the screen. Labels above their bars, as on phones, stand closer to their own bar.
- Filters: the list of countries starts with the ones that had the most visits in the period. A value stays when a condition changes from
  "is" to "is one of" and back, and a condition without a value is asked for one instead of being left out without a word.
- "Show visits" in the row menu is off for a page or an event under a segment on pages or events, and the menu says why: the visits log
  of Matomo 5 cannot combine the two. On Matomo 6 it shows them.
- Tooltips show segments, filters, goals and page addresses with "&" as they are. Until now a part such as "&region" could appear as a sign.
- A request that fails without a message says so and offers "Try again".
- Ticking a saved segment in the **Compare** block no longer moves the list away under the mouse while the result loads. Of two saved
  segments with the same definition, the list and an export use the same name as Matomo's own comparison.
- Keyboard and screen readers: the focus no longer falls back to the top of the page after opening a saved exploration with another
  segment, after "Try again" or when a compared column fails.
- The choices of a KPI card in the save panel fit on one line on phones, the question before an exploration is deleted stands on one line,
  the footer of a table reads "15 rows, show 100", and the plugin's own sentences write dates in one way: "Dec 10, 2026".
- The thumbs and links of the feedback row are easier to hit with a finger and show a clear focus ring, and a double click on a thumb no
  longer opens the support page. The hint on further Feinwerk plugins no longer cuts its sentence.

**Installing the Feinwerk Connector from the plugin**

- Where the installation fails, for example because of a firewall, the page now says so in your language, shows Matomo's message, offers "Try
  again" and lists the steps by hand, with a link to the plugins page and a note on the connection the connector needs.
- Matomo remembers an installation that was interrupted, for example by a time limit or a full disk. The page then offers the installation
  again and does not offer to activate incomplete files. Only one installation runs at a time, also on servers whose database ends idle
  connections early. When the connector's folder is a link or a git checkout, the page says so and how to update the connector there.
- The command to activate the connector has Matomo's copy button and wraps on phones, and the menu entry stays marked after the click.

**API**

- `getRawDataCoverage` answers for a saved exploration (new parameter `idSaved`) whether its report has more days (`reportHasMore`), and
  `getKpiCard` answers a comparison for a range and says when days of its period lack raw data (`valueNote`).
- Reports with days counted the earlier way carry the note `earlier_counting` in `fwdeNotes`; it and the notes `archive_coverage` and
  `raw_data` name the days the figures cover (`covers`), a date range that shows the days counted the other way (`otherDays`) and how
  many days are left out (`newDays`, `earlierDays`). `getArchivedExploration` adds `links` and `parts` to its notes.
- `getArchivedTrend` answers `changed`, the first day counted like Matomo's own reports, and marks points with `fwde_earlier` and
  `fwde_partial`. Rows carry `fwde_not_comparable`, `fwde_counted_earlier` and `fwde_whole_visits` where they apply.
- An exploration sent with more dimensions, metrics or conditions than possible, or with a condition on a dimension it does not show, is
  refused, and so is the report of one that was saved through the API that way; before, it was cut. A date range that ends before it
  starts is refused, on saved reports too. Refusals name the parameter and the values it takes.
- In `getSavedReport`, where the segment and one of the report's dimensions are both about pages, events or other actions, the `segment` of
  a row no longer includes the exploration's own segment, because the two together would pick other visits. On Matomo 5 a row about a
  page or an event then has none, and the other rows keep both.
- A row of a report with days counted the earlier way that was calculated again since answers with HTTP 404 instead of another row's
  values. The ids of such rows can be larger than 32 bits.

## 5.17.2

- Installing the Feinwerk Connector from the plugin: when the download brings no file, the installation stops with a message.

## 5.17.1

- "Open in exploration" of a saved report with a segment, and a period or segment changed while the page was still loading, could leave
  the page at "Loading data..." until the browser page was reloaded (since 5.16.0). The exploration comes up now.

## 5.17.0

- A filter on the date with a text that is no date ("Date is yesterday") ended in a database error on MySQL 8. It now
  finds no row, as on other databases. "Visit number is 1x" no longer finds the rows with 1.
  A date or number written another way ("20260321", "01") no longer matches either: write them as the table does.
- The thanks after a thumbs down is short enough for a phone, and its last words are the link to write to us. In dashboard
  widgets it no longer asks for that. Whoever votes by keyboard or screen reader on the Explorations page or a saved
  report's page goes on at that link instead of the top of the page.
- The small texts in the recommendation below the result and the frame around the control in use are easier to see in dark
  mode, as are the links below a saved report in light mode.
- Filters on weekday, hour, visitor type, goal reached (yes or no), channel type, continent, country and device type
  offer **is one of** and **is none of**: you tick the values in a list, with a search where the list is long. A new
  filter on such a column starts with it. Until now these two showed only in saved explorations and could not be changed.
- In the **Compare** block, "Period" opens the calendar with "Compare to" already ticked, so only the choice and "Apply"
  are left, and "Segment" lists your saved segments right there: a tick compares one, another tick takes it out again.
- The line that explains grey values ends with a link that adds the number of visits as a column, where the table lacks
  it. On phones and tablets, which cannot point at a value, that shows how many visits are behind it.
- On phones and tablets, opening a saved exploration closes the setup and shows its result.
- Saved explorations with two or more dimensions as reports: where the database takes two spellings for one value, such
  as "Fußball" and "FUSSBALL" or an event name with and without a space at its end, the report listed the second one again
  with 0 visits, and the archived report left out what belongs to it. Days archived before the update keep their figures.
- While Matomo adds up the current week, month and year of saved explorations, the current day is no longer archived a
  second time. On large websites, where this takes longer than a quarter of an hour, reports of other plugins could lack
  the current day until the next archiving run.

## 5.16.0

- Every table calculated on the Explorations page has a total row above its rows, also for rates and averages: the exact
  figure of all visits the table covers, rows cut off or hidden by a number filter included, with a visit in several
  rows counted once. The table does not wait for it. After a table that took over ten seconds the row offers "Calculate"
  instead. API clients get it with `getTotals`.
- The Explorations page starts with channel type and device type together, and until the first exploration is saved it
  offers example questions as links: channels by device, entry pages by channel, events per page and campaigns by goals
  (those your website has the dimensions and goals for). Links and saved explorations open as before.
- The setup has a **Compare** block: two buttons open Matomo's own segment list and calendar, and what you compare is
  listed there, each with a × to take it out again. When you compare more than fits, the note above the table names the
  columns left out.
- Rates and percent changes with fewer than 30 visits behind them show in grey in the tables of the Explorations page;
  pointing at one names its visits. A bounce rate of 100 % from two visits no longer looks as solid as one from two
  thousand. A fall from thousands of visits to a handful is no chance and stays in the normal text colour, as shares and
  changes now do in comparisons. API clients get the number of visits behind the rows, comparison columns and pivot values.
- The recommendation below the result first names the Feinwerk plugins that carry an analysis on, such as Email Reports
  Pro and Channel Grouping, and shows nothing when the store has none for this Matomo.
- Recommendations of paid Feinwerk plugins and the tip on one now say when you can try the plugin free of charge, for how
  many days and that no payment details are needed, with the price beside it. This needs Feinwerk Marketplace Connector
  5.16.0 or later.
- Saved explorations store a condition on a translated value (weekday, hour, visitor type, converted, channel type,
  continent, country, device type) as the values it means: "Wochentag ist Freitag" saved in German reads "Weekday is
  Friday" for an English colleague, on the page as in reports, and gives both the same rows. The explorations saved
  before are converted once within the first hour after the update, each in the language of the user who saved it
  (where that user never chose a language, only what reads the same in every language); archived ones keep their
  history. Where the archive had read such a user's text in another language and stored wrong rows, the history is built
  again instead.
- A saved exploration opened for a long period while its history was still being prepared shows the days as soon as they
  are archived. Before, it could go on saying that the report holds 0 days. Where the sum of a period is still behind, the
  report now says so.
- Pointing at a value in a saved report shows its share of the total for every metric whose rows add up, also next to
  unique visitors. A report that leaves rows out, by its row limit or a condition on a metric, shows no share: it would be
  one of the listed rows only. Before, reports said 0 % for every value or a share that was too high. In e-mails the
  "Others" row holds every metric that adds up.
- The tooltip of a line chart over dates, hours or weekdays names the metric instead of its internal name.
- In a narrow dashboard column the feedback question of a KPI card and of a saved exploration takes a second line. Before,
  the thumbs ran out of the card.
- The donut chart draws "All other rows" in a neutral grey, and on phones the last date below a trend chart is no longer
  cut.
- A condition on a translated value, such as "Weekday is Friday" or a device type, gives the same rows in every
  language. A saved exploration's conditions are read in the language of the user who saved it, also in its report,
  dashboard widget, KPI card and e-mails. Before, a user with another language could get the result cached for the
  first language, or an empty report.
- Changing the dimensions on the page keeps each condition with its dimension. Before, a condition could end up on the
  dimension that took its place.
- A link that opens a saved exploration shows it at once, without first calculating the default setup, and an answer
  for a setup you have just changed is never shown any more.
- The row limit offers the highest number of rows the settings allow, and a table with exactly as many rows as its limit
  no longer offers a remaining "Others" row.
- The save panel's note that the archive history is built again appears only when the archived setup really changes.
  Older links of an exploration no longer trigger it.
- "Manage explorations" shows the day of the last change in your own time zone, and a click on an exploration's name
  opens it.
- While comparing, the hint about a slow exploration measures the longest single request, not all columns together.
- Building the history of a saved exploration no longer makes Matomo forget that a past day has to be calculated again,
  after a late visit or a deleted visitor. Before, Matomo's own reports of that day could stay without the visit.
- A saved exploration's history survives deactivating the plugin: once it is active again, the days in between and older
  ones Matomo has built again meanwhile are built, and a history that was not finished starts again. Before, these days
  stayed missing.
- The donut chart is available for a metric whose rows add up, also when other metrics of the table do not (for example
  visits next to unique visitors), as long as the table shows all its rows.
- Switching archiving off (`archive_reports = 0`) and on again, or an exploration that was out of the list for a while,
  no longer builds its whole history again: only the days since are archived. The weekly cleanup removes every outdated
  archive record in one run, and a pre-processed segment Matomo can no longer read no longer stops the history of other
  explorations. A private exploration whose owner can no longer use explorations is not archived any more.
- A period longer than allowed tells a super user which two settings decide it. The help texts of the settings for the
  archive threshold, the minimum role and the read database say more exactly what they do, and the help of the
  Explorations page describes today's plugin (three dimensions, a pivot, archived reports).
- German, French, Spanish and Italian texts use the quotation marks of their language („…“, « … », «…»), also around
  the values in the summary of the filters.
- The recommendation of a paid Feinwerk plugin and the connector installer follow the current Feinwerk kit: they watch
  the page more lightly, the installer shows the real state after a failed activation, and the list of recommended
  plugins includes Uptime Monitor Pro and Tracking Advisor Pro.
- Where Matomo archives in the browser, one viewer's request builds the other saved explorations for at most the time
  limit of one exploration (30 seconds by default) instead of making that viewer wait for all of them; the exploration
  being opened is always built. Where core:archive runs it builds the rest; without it, past days are built in the
  request as before.
- The history of saved explorations is also queued where Matomo runs its scheduled tasks outside the command line and
  core:archive runs (web cron, Matomo for WordPress), with a time budget of ten seconds per task, so their reports no
  longer say "being prepared" for good there. Without core:archive no history is queued, and no report says it is being
  prepared.
- Archived saved reports keep the same rows as the exploration page and flat reports when a group of conditions with
  "any" mixes a condition on an upper dimension with a number condition: every level reads the labels above it.
- A new KPI card shows a line of the last 7 days by default (before: 30), which large websites can calculate; so does a
  card saved through the API without a line setting. When a line cannot be calculated, the card names its setting
  "Line" and what to choose there.
- The save panel is narrower and shows four fields: name, save as, menu place and who sees it. The description and the
  choice to archive for segments sit under "More options", which is open when one of them is set; the segment choice
  is left out on websites without pre-processed segments.
- The metric list shows the chosen metrics first, as chips in the order of the table's columns, each with a button
  that removes it. At ten metrics the limit is said once above the list instead of under every other metric.
- "Open in exploration" under the report of an archived saved exploration keeps the report's period, also a long one:
  the page shows the archived result. The page also falls back to the archived result when a live calculation stops at
  the time limit or the server is busy, as the report does.
- When a user is deleted, the explorations that user shared go to a super user instead of being deleted, as Matomo does
  with shared segments: their menu entries, dashboard widgets, e-mails and history stay, and conditions on translated
  values (such as a weekday) are still read in the language they were written in. Private ones are deleted as before.
- The System Check shows whether saved explorations are archived, with their history and segments, and warns about
  websites that have more explorations than are archived per website (the five with the most by number, the others
  counted).
- Clearer names: the setting "Longest period in days" is now "Period every website gets, in days" (longer periods have
  their own setting), the KPI card's comparisons say what they mean for weeks and months, and the donut calls its rest
  "All other rows", so it is never confused with the table's "Others" row. The plugin's description names today's
  features.
- Less load on busy Matomo instances: every Matomo page carries only the translations the plugin's screens use (about
  30 KB less per page and language); menus and dashboards no longer ask for the website's segments for each saved
  exploration (new API method `getSegmentChoice` for the save panel); sorting a complete table or changing its row limit
  needs no new query; totals, pivot values and trend totals are reused across sort and row limit; the exploration page
  asks for its dimensions and metrics once per website and language; archiving a day reads the visit count and the
  values of conditions once for all levels; a daily task deletes the plugin's expired files from Matomo's file cache.

## 5.15.0

- The trend chart also shows long periods of a saved exploration read from the archive, for example the first five pages
  over a whole year: a point per day (up to 92 days), per week (up to two years) or per month. Weeks or months that are
  not fully archived are gaps in the line, and the chart says how many. New API method `getArchivedTrend`.
- On small laptops and tablets in landscape (961 to 1,250 pixels wide) the choices on the left start folded, so the
  result gets the whole width and keeps a column per dimension instead of the phone layout. **Setup** shows them, and
  the page then remembers your choice as before.
- A table with columns (pivot) that is wider than the page shows the Total right after the dimensions, so the numbers
  its rows are sorted by stay in view. A table that fits keeps the Total at its end.
- A saved exploration's report whose history is still being built says so in one box, with the days it holds so far. An
  empty report shows what is missing in place of Matomo's "There is no data for this report."
- Saving an exploration has a new choice for the website's admins: "Also archive for this website's pre-processed
  segments". Its reports then read Matomo's archive for those segments too, with their history, instead of calculating
  them live. The panel names the segments, because each of them adds work to every archiving run. Off by default, also
  for explorations saved before. The settings `archive_segments` and `archive_history_segments` are the upper limit now:
  `chosen` (the new default), `1` for every exploration as before, or `0` for none. In the API it is the state key
  `fwdeArchiveSegments` ("1"; HTTP 403 without admin access to the website), and `getSavedExplorations` returns
  `archiveSegments`.
- The trend no longer stays on "Loading the trend…" when a change of the setup is taken back while it loads, and Export
  of an archived result saved as a KPI card gives the table on the page.
- The exploration page shows the archived result of every saved table now, however many combinations it has: they are
  read in one go. Before, an exploration with very many combinations (such as three dimensions on a large website) could
  only open its report. With a longer row limit chosen on the page it also shows rows beyond the limit the exploration
  was saved with.
- A flat saved report (Matomo's flat view, flat exports and scheduled e-mails) with several dimensions is read from the
  archive in one go too, instead of once per row: wide reports on large websites could run out of memory there. It holds
  at most the first 10,000 combinations in its sort, and the visits of a flat row are now those of all its dimensions,
  not only of the first one. New parameter `flat` of the API method `getSavedReport`.
- Phones: long titles are shortened at their end, so pages whose titles all end with the website's name can be told
  apart; comparing periods with one dimension shows both columns side by side; a tooltip no longer covers the ⋮ menus.
- The ⋮ menu of the lowest rows opens above its button instead of below the window's edge, sorting a wide table no
  longer widens its first column, and buttons keep their colours after a click.
- The **Save** button has no empty gap before its text any more.
- A saved report with a number condition and several dimensions needs far less memory on large websites: it looks for the
  matching combinations one stored table at a time.
- On phones **Export** (CSV, TSV) is in the ⋮ menu at the end of the result's header, which needs one line less.
- The result of a long period read from the archive says so with a small mark next to the period and the segment, with
  the way to a shorter period, instead of a box above the result.

## 5.14.0

- French: a colon, semicolon, exclamation or question mark always stays on the line of the word before it.
- The calculation of an exploration or a saved report from the raw data stops after twice the time limit (60 seconds
  by default), waiting for a free slot included, so a dashboard widget no longer runs on after the browser has given
  up. A widget waits about 20 seconds for a free slot (before: up to 65). Matomo's scheduled e-mails keep their longer
  wait.
- A saved report for a week, month or year the archive does not hold completely no longer adds the same days up a
  second time while the page waits; only Matomo's scheduled e-mails still try that.
- Saved reports follow the exploration page for longer periods: a report that is not archived, has a segment the
  archive does not hold, or whose period the archive does not hold completely yet (its history is still being built)
  is calculated live for up to 12 months while the period has at most 200,000 visits, with every day and its unique
  visitors. Before, such a report was refused beyond 31 days or showed only the days already archived.
- A saved exploration shown as bars or a donut shows the metric chosen for its chart on the exploration page, not
  always the first one.
- KPI cards name their comparison in words: "vs. average of the last 4 Sundays" instead of "vs. ⌀ Sunday, last 4
  weeks".
- A setting of its own decides above how many visits saved reports of up to 31 days read Matomo's archive ("Saved
  reports from the archive above this many visits", 200,000 by default; 0: only when a live calculation stops). Before,
  the setting for longer periods decided both, so switching longer periods off also brought back slow live months for
  large saved reports. If you had changed the visits for longer periods to tune saved reports, set the new one too.
- A number filter picks rows, while the total row and the shares count every row: a line under the table now says so
  while comparing or with a pivot, and below a saved report of more than one level, whose upper rows count all their
  rows (also in the notes for e-mails and the API).
- Saved explorations get an optional description of up to 500 characters (what the report shows, which campaign it
  belongs to): set in the save panel, shown under the result's title, in Manage explorations and as the help text of
  its report (the info icon next to the report's title). Copies to other websites keep it.
- A calmer result header: the number of rows is chosen at the foot of the table next to the row count (under the chart
  when it stands alone), and "Copy link" moved into a ⋮ menu at the end of the result header.
- On wide screens, **Setup** at the start of the result's header folds the choices on the left away, so a wide table
  or comparison gets the whole width. The page remembers it in your browser; a second click shows them again.
- A period longer or larger than an exploration covers is no longer shown as a red error: one calm box says why and
  offers the most recent days that fit.
- Above a saved report, what its figures lack (days not archived, missing raw data, combinations left out) now stands
  in Matomo's yellow warning box instead of light grey text.
- "Open in exploration" below a report of a longer period than an exploration covers opens its last days, as
  before, and the page now says so while it shows them.
- KPI cards leave a day whose raw data is gone (imported reports, deleted raw data) out of the average, as they do
  with days before the website's data, instead of counting it as 0; a compared week or month with such a day is left
  out whole, and the card's line has no point there.
- A saved report opened with a segment that Matomo does not pre-process is calculated live from the raw data, as the
  exploration page calculates it (up to 31 days, or up to 12 months while the period has at most 200,000 visits; a
  longer period asks for a shorter one or for the report without the segment). Before, Matomo built every
  archived saved exploration of the website for that segment while the page loaded, which could take minutes on a
  large website. The archive holds a segment only with `archive_segments = 1` and a segment Matomo pre-processes; with
  the default setting every segment is calculated live, pre-processed ones too (before, Matomo built those when
  someone opened them).
- A saved report with a segment no longer counts days on which only other visitors came as missing days.
- The main button of the filter and save panels (Apply, Save) is easier to read: a darker shade of Matomo's colour with
  white text in light mode, Matomo's colour with dark text in dark mode. Matomo's own buttons elsewhere stay as they are.
  The chosen option of the switches (such as Table | Chart, all | any, Exploration | KPI card) is framed in that colour
  instead of filled with a blue of its own, so only the main button of a panel stands out.
- The FAQ explains that campaign names, sources and media that differ only in upper and lower case (or in accents) are
  one row in an exploration, while Marketing Campaigns Reporting can list them separately. The description of saved
  explorations no longer says that nothing is archived, and the KPI card's FAQ says that conditions on numbers do not
  change its total.
- Saved reports of visits alone (visit dimensions, visit and goal metrics, no segment on pages, events or other
  actions) on large websites are calculated live again up to the largest number of visits (2 million), as before
  version 6.9.0, and keep their unique visitors. Only explorations that read actions (a dimension, metric or segment
  about pageviews, events, downloads and other actions) use Matomo's archive above the visits setting for longer
  periods.
- The button under the warning for missing raw data now says what it does: "Show from" with the new first day, or
  while comparing periods how many days it leaves out of each period (the new periods show when you point at it).
- The mark on a compared column with missing raw data takes the header's text colour, so it no longer looks like
  part of an orange comparison series.
- A click or tap on a long value in the table shows it in full in its row, a second one shortens it again (phones
  show no hover text). "Show full values" at the foot of the table still opens all of them.
- On narrow screens (up to 960 pixels wide, phones and tablets) the result comes first. The choices of dimensions,
  metrics, filters and saved explorations open with the **Setup** button above it; "Break down" in a row's menu opens
  them too. A filtered table shows a chip such as "2 filters" next to the period and segment, which opens the filters.
  While the setup is open, a **Show result** bar at the bottom of the screen closes it and goes back to the result.
- While a wide table scrolls sideways, its first dimension columns stay in view, as long as a whole number column
  still fits beside them.
- In dark mode the chart shows Matomo's dark magenta, purple and dark blue in lighter shades, so they stand out on the
  dark background. Comparison lines keep Matomo's colours, so they still match their columns.
- Below a saved exploration's report on its own menu page, admins and super users see the same one-line Feinwerk tip
  as below the table (never in dashboard widgets or embeds; `promotions = 0` switches it off).
- Bar charts on phones and tablets (up to 960 pixels wide): each label has a line of its own above its bar, so long
  values and two or three dimensions show far more of their text. Where a label of several dimensions must still be shortened, each dimension keeps its start
  and end, so rows such as Smartphone and Tablet with the same browser are told apart.
- Bar charts on wider screens give the labels beside the bars the room of the longest one (up to almost half the
  chart), so labels of three dimensions show whole from tablets on. Where they must be shortened, a value reads the
  same in every row and loses at least three characters.
- With three dimensions and few metrics, the dimension columns stay together on the left: the first two are only as
  wide as their values, so the third no longer sits far right next to the metrics. Tables with a pivot do the same
  for dimensions with short values.
- On phones a table with two or three dimensions shows them in one column, so at least one whole metric shows beside
  them: the first dimension on a line of its own, the others below it in a lighter colour, joined with dots (such as
  "Search Engines" above "Smartphone · Mobile Safari"), the heading alike. Long metric names (such as "Unique visitors
  (daily sum)") wrap in their heading, and the dates of a compared period stay whole. The heading sorts by the first
  dimension, or turns round a sort by another dimension; a tap on a row's dimensions opens its long values. In a table
  with a pivot the Total comes right after the dimensions, before the pivot's values.
- Page URLs, entry and exit page URLs, download and outlink URLs that all start with the same host show only their
  paths (such as "/hiking/tents/"), and the host is named once below the column's name, as in Matomo's Pages report.
  The bar chart names its bars by these paths too, with the host once above the bars. Pointing at a value or a bar,
  filters, segments, the row's menu and exports keep the whole URL.
- A flat saved report (Matomo's scheduled e-mails and flat exports ask for one) whose live calculation was refused and
  answered from the archive now takes every row's next level from the archive too. Before, a date inside the period
  (such as a monthly e-mail's) tried the live calculation again for those rows and the report could fail.
- On servers that switch off PHP's function `gc_mem_caches`, saved explorations are archived again: before, every day
  was refused there.
- Right after saving or changing an archived exploration, its report says that its history is being prepared and
  that the days fill in with Matomo's next archiving runs (before, it only said that it held none of the days yet).
- A saved exploration that Matomo archives (a table without a pivot) shows its result on the exploration page for
  periods longer than the page calculates itself: read from its archive, in the page's own table and chart, with the
  report's notes as warnings and a line that says where the figures come from. Sort and row limit can be changed as
  usual; a change of what it shows (dimensions, metrics, filters, segment) needs a shorter period, which the page
  offers. Comparisons, the trend chart, the donut and "Others" are not available for such a result, and Export gives
  the report's figures. An exploration with very many combinations for the period (such as three dimensions on a
  large website) opens its report from the same box instead, which shows them level by level. New API method
  `getArchivedExploration`.
  - The choices on the left start folded there on wide screens (each change of them would end this view); **Setup**
    shows them, and the page's remembered choice stays as it was.
  - While the archive holds none of the period's days yet, one box says that its history is being prepared, with the
    shorter period, instead of four messages. Several notes stand in one box as a list.
  - After a change of what it shows, **Back to the saved setup** returns to the archived result for the same period.
  - Where unique visitors are left out of the period, the note offers to add "Unique visitors (daily sum)" to the
    saved exploration: the save panel opens with the metric added, to save it there or as a new exploration (the
    change starts the report's history again). The metric list marks the metric that is left out.
- When the archive cannot answer such a period yet, the page shows no error either: one click opens the exploration's
  report for that period (after placing it under Explorations in the menu, when it has no place yet), and the shorter
  period is offered in the same box.
- The notes of a saved report (days the archive does not hold yet, days without raw data, metrics left out of long
  periods) now also reach Feinwerk Email Reports Pro and API clients: `API.getProcessedReport` lists them in the
  report's `metadata` as `fwdeNotes` and says in `fwdeSource` whether the archive or the raw data answered.
- When an exploration with unique visitors gets a place in the menu, the save panel says that its report leaves them
  out of long periods and adds "Unique visitors (daily sum)" with one click, right after unique visitors.
- **Manage explorations** lists each exploration as a block with one line about it: its kind, who shared it, how
  far back its report reaches (the first day of its history, or that it is being prepared) or why its report covers
  only short periods (over the limit of archived explorations per website, metrics that cannot be added up across
  days, archiving switched off), and its last change as a date in words. The link no longer opens an empty panel for
  administrators when there is nothing to manage.
- Saved reports say above the table, not below it, what their figures lack: how many of the period's days with visits
  the archive holds and which days are missing, that the history is being prepared, or which days lack raw data. An
  opened row no longer repeats these notes.
- Saved reports read from Matomo's archive now also warn about missing raw data: when Matomo archives a day for a saved
  exploration before or at the start of the raw data and finds fewer visits there than Matomo counted for that day
  (raw data deleted, or imported data without raw data), the day is marked, and the report names it with the same
  sentence as the live reports ("Raw data is missing for ..., so the figures are too low"). This covers days archived
  from this version on; days archived before are not checked again. Reports for a segment show no such note.
- The note about missing raw data names at most three days or runs of days; with more it gives their number.
- Archiving a week, month or year of saved explorations needs far less memory: the days, weeks or months are added up
  one stored table at a time, as Matomo does for its own reports, instead of all of them at once. On a large website a
  wide exploration (such as three dimensions and a pivot) could need several gigabytes for a month or a year, and a
  period that ran out of memory was archived for no plugin.
- Adding up a week, month or year of a saved exploration stops before PHP runs out of memory (at 70 % of what PHP's
  `memory_limit` leaves). That exploration's report then lacks the period, or that part of a longer period, and a note
  above it says why; the period's other reports are archived as usual.

## 5.13.0

- New warning for missing raw data: the free-form table checks the period you look at and every compared period for
  days whose raw data was deleted (or never imported) while Matomo's reports still count visits on them. It names those
  days above the result, marks the affected comparison column and offers to show only the complete days of all periods
  alike. Saved explorations calculated from the raw data say the same under their table.
- Saved explorations on websites with many visits no longer stop at the time limit for a week or a month: above 200,000
  visits in the period they read Matomo's archive as soon as it holds a day of the period, and a calculation stopped for
  its size falls back to the archive too. The note under the table says how many days the archive holds and that unique
  visitors are left out ("Unique visitors (daily sum)" adds up the days). The note that the history is being prepared
  now stays until Matomo's archiving has built it.
- "Show these visits" of a page URL row now lists every visit the row counts, also visits with only an event on the page
  (they count under "Visits with this action", not as unique pageviews).

## 5.12.0

- New metric "Unique visitors (daily sum)": the unique visitors of each day, added up, the same as Matomo's own column
  of that name. A visitor who comes back on another day counts again. Unlike unique visitors, it is also shown in
  saved explorations over more than 31 days, which come from Matomo's archive.

## 5.11.0

- Saved explorations now show unique pageviews also for complete weeks and months and for periods longer than 31 days:
  they are the sum of the period's days, as in Matomo's own page reports. Explorations with only unique pageviews, or
  with a condition on them, are now archived too. Saved explorations with unique pageviews build their archived history
  again after the update, through Matomo's core:archive and as far back as Matomo still keeps the raw data; until then
  a period longer than 31 days shows how many of its days the report holds.
- The "None" choice in the dimension and column pickers is a clearly recognisable button now.

## 5.10.0

- Tables with two or three dimensions no longer leave out actions without a value of the second or third dimension:
  pageviews without a value of a custom dimension, events without a name and pages without events now show under their
  first dimension as not defined (for example "Event Category not defined"); KPI cards made from such tables count them
  too. Saved explorations with such a dimension build their archived history again once after the update.
- Long values such as URLs can be shown in full: "Show full values" at the foot of the table shows every dimension value
  whole instead of shortened in the middle, "Shorten long values" goes back. The choice is kept in the link and in saved
  explorations.

## 5.9.0

- Longer periods for smaller websites: a period of up to 12 months, also a whole year, is explored when it has at most
  200,000 visits (new setting "Longer periods up to this many visits", 0 turns them off). Larger websites keep the 31
  days and are offered the most recent days that fit. "Open in exploration" from a yearly report opens the whole year
  when it fits. KPI cards keep the longest period in days. If you lowered "Longest period in days" to keep explorations
  short, set the new setting to 0 as well.
- Choosing a metric or dimension further down in its list no longer makes the page jump to its end.

## 5.8.0

- Two AI dimensions: "AI assistant", the assistant a visit came from (ChatGPT, Claude, Gemini and others, Matomo's
  channel "AI Assistant"), and "AI agent", the AI agent that made the visit (as Matomo's AI Agents plugin detects it).
  "Open in exploration" on Matomo's AI Assistants report now opens the AI assistant dimension.
- A saved report shown as a bar chart, a donut or an evolution graph no longer causes a PHP deprecation notice
  ("Creation of dynamic property ... disable_row_evolution") on PHP 8.2 and newer.

## 5.7.2

- Saved reports in languages that group thousands with a point (German, Spanish, Italian and others) show counts and
  plain numbers as the exploration does: 14.459 visits appeared as "14,46" and 2.097 conversions as "2,1", because the
  table read the formatted number a second time.
- An expanded row of a saved report names its own dimension in its header; every level was headed with the first
  dimension before.

## 5.7.1

- Saved reports on websites outside UTC: a day without visits next to a busy one no longer counts as missing ("holds 175
  of the period's 176 days" on a complete report), and a day Matomo has not archived yet, with its visits close to
  midnight, is answered live again instead of empty.
- Archiving a saved exploration stays within a memory budget: an exploration with many dimensions, metrics or a pivot
  reads fewer rows per day so that it fits, and a day that still does not fit is skipped for that exploration (tried
  again in the next hours) instead of risking the archive of that day for every plugin. New setting `archive_memory_mb`
  (512).
- Today and yesterday are the website's own days, also west and east of UTC: a saved report of today, "Open in
  exploration" from a long period, the shorter period the exploration page offers, and the history of a new or changed
  exploration (it no longer misses the website's yesterday).

## 5.7.0

- "Manage explorations" (before: "Manage shared explorations") lists your own explorations too, private ones
  included, each with Delete and its menu place, for every user who has saved one; administrators still see the
  explorations others shared.
- Saved explorations with two or more dimensions as Matomo reports: in the flat view each dimension column carries its
  dimension's name (before, the titles were empty or alike).
- Saved explorations are archived by Matomo like its own reports: their reports, dashboard widgets and scheduled emails
  cover any period, also weeks, months, years and date ranges. A new or changed exploration's last 6 months are built
  in the background; while days are missing, periods of up to 31 days are answered live and longer ones show how many
  of their days the report holds. Settings in `config.ini.php`, section `[FeinwerkDataExploration]` (see the README).
- The exploration page links to an exploration's report for periods longer than 31 days, and the save panel says when a
  change cannot keep a report's history (with "Save as new" as the default then).
- "Open in exploration" under a saved report for a period longer than 31 days opens the last 31 days of that period.

## 5.6.0

- Filters: new conditions "is empty" and "is not empty" for every dimension, for example to keep only rows with a
  campaign name. Empty is what the table shows as "not defined" or "Unknown". For the API: the operators empty and
  notEmpty, without a value.
- On a row without a value ("not defined" or "Unknown"), "Filter to this value" now selects it with "is empty".
- The filter panel uses its whole width.
- Filters suggest values while you type: from Matomo's reports of the period, the most visited first; weekday, hour,
  visitor type and channel type list all their values at once. For the API: getFilterSuggestions.
- KPI cards on the dashboard: the widget's header names the card, the card shows its metric, the change as a tinted
  label, the compared days and the last value as dots on the line, dates in words in the tooltips, and it lines up with
  Matomo's widgets.
- Saved explorations on the dashboard and in the menu show their name once, and their footer without the support link.
- Fixed: a saved exploration with a rate (such as the conversion rate) next to revenue shows its table on its menu
  page and as a dashboard widget; before, Matomo showed an error message there instead.
- Tips from Feinwerk: without Feinwerk Campaign Manager, the campaigns tip below the result offers this free plugin;
  with it installed, the tip opens its campaign overview; once it is connected, or switched off, that tip no longer
  shows.
- Tips from Feinwerk: on a narrow screen the tip on the Feinwerk Connector shows a short link text, so the line stays
  within the screen; the full text appears when you point at the link.

## 5.5.0

- KPI cards: save an exploration as a KPI card and put one number on your dashboard. Choose its metric, what it is
  compared with (the average of the same weekday in the last four weeks, the same weekday a week before, the day, week
  or month before, or nothing), a line of the last 7 or 30 days and the change in percent or as a number. Today counts
  up to the current time, also on the days it is compared with. In e-mails the card is a report with its number.
- A KPI card names the metric it counts unless its name already does. When saving, a new card takes the metric's
  name until you type a name of your own.
- Embedded with Widgetize, KPI cards and saved explorations show no feedback question and no link into Matomo.
- For the API: getKpiCard returns a card's number, comparison and line; the card's settings are part of the saved
  state (fwdeKind kpi, fwdeKpiMetric, fwdeKpiCompare, fwdeKpiLine, fwdeKpiChange).
- Up to three dimensions: a third dimension next to the first two, also in filters, sorting, comparisons, the trend,
  exports, links, saved explorations and reports. Break down offers the next dimension until three are chosen.
- Columns (pivot): the top 3, 5 or 10 values of one more dimension become column groups, each with every metric,
  followed by "Others" (where the rest adds up) and "Total". Weekday shows its seven days. The columns pause while
  segments or periods are compared. The chart shows one bar per value, or one line per value over a single date, hour
  or weekday dimension.
- Saved explorations with three dimensions or with columns (pivot) are reports with up to four levels: each row opens
  into the next dimension, the pivot's values last.
- For the API: getExploration takes up to three dimensions and a pivot ({"dimension": id, "limit": 3, 5 or 10}); rows
  then carry tertiary_label and the pivot columns {metric}__p{n} and {metric}__p_others, and a total row lists the
  pivot's values.
- Saved explorations are Matomo reports: as dashboard widgets, in Matomo's scheduled email reports and in Feinwerk
  Email Reports Pro, and in the API. A private exploration is a report for you only, a shared one for everyone who
  may use explorations on the website.
- Show in menu: when saving, choose where an exploration gets its own menu entry (Visitors, Behaviour, Acquisition,
  Ecommerce, Goals or Explorations). Administrators can change the place of shared explorations. Explorations saved
  before are not in the menu until a place is chosen.
- Matomo's menu shows a new, moved or deleted exploration at once. Deleting one says that it also disappears from the
  menu, dashboards and email reports. KPI cards have no menu place.
- A report with two dimensions shows the first one and opens each row into the second; under each report a link opens
  it in the exploration.
- For the API: getSavedReport returns a saved exploration's table; setSavedExplorationMenu changes its menu place.
- Up to 10 metrics per exploration.
- Each goal has its own metrics: conversions, conversion rate and revenue, side by side for as many goals as you
  choose. The goal selector is gone: links and saved explorations with a goal chosen open with that goal's metrics.
- On ecommerce websites: orders, order revenue, products sold, average order value, ecommerce conversion rate,
  abandoned carts and their value.
- New visit metrics: visits with a conversion, revenue per visit and total time on website.
- The metric list shows each goal under its own heading and finds a goal's metrics by the goal's name.
- Copying a saved exploration to another website takes each goal's metrics to the goal of the same name; ecommerce
  metrics need a website with ecommerce.
- For the API: getAvailableMetrics returns each metric's unit, aggregation, group and goal. idGoal now narrows only
  the all-goals metrics (conversions, conversion rate, revenue).
- Filters in groups: the conditions of a group match all or any of them, and the rows match all or any of the groups,
  for example (A and B) or C. Up to 10 conditions in up to 5 groups. Links and saved explorations keep their filters.
- New filter conditions: "does not start with", "does not end with", "matches regular expression", "at least" and
  "at most".
- For the API: the filters as filterGroups, documented in full; a filter error names the field and the allowed values.
- Charts over days, hours or weekdays no longer break off where the table stops at its row limit: the chart takes every
  row of the period, the table keeps its limit. Where a line has no value (a number filter, or a rate or an average
  without visits), a short note says so.
- Wide tables show a shadow on the side where more columns follow, so a number at the edge never looks complete. On
  phones long values take less room, so the first metric shows next to two short dimensions.
- Today's trend by the hour now ends at the website's current hour, also in timezones other than UTC.
- The "Others" row keeps both dimensions side by side.
- With two dimensions and few metrics, the second dimension sits right next to the first one again, also when the first
  one has long values such as page URLs.
- Filters: "Apply" no longer drops a filter that has no value yet. The panel stays open and says what is missing.
- On phones, a filter's condition and value each take a full row, so the value field keeps its width in every
  language.
- "Copy link": where the browser does not allow copying, the link shows in a field to copy by hand.
- Feinwerk recommendation below the result: "×" now hides the banner for 30 days. After that the next paid plugin
  shows; the one you closed stays away for 90 days.
- Feinwerk tips: on a narrow screen the tip line shows its sentence only when it fits whole, otherwise only the logo,
  the link and "×". The button that hides a tip is larger, and the buttons that hide a tip or a recommendation keep
  the keyboard focus on the page. Where the Feinwerk Connector installer is offered, the tip on the connector leads
  super users there.
- Feinwerk Connector installer: the button shows that Matomo is working, takes no second click and fits on phones. An
  older connector that does not fit this Matomo is updated instead of activated. If Matomo asks for your password
  first, the page asks for one more click instead of showing an error. The "Feinwerk Plugins" menu shows its icon.

## 5.4.0

- The plugin now also speaks French, Spanish and Italian, besides English and German.
- New: while the free Feinwerk Connector is not active, super users find "Feinwerk Plugins" > "Install Feinwerk
  Connector" in Matomo's Administration. One click installs it from the Matomo Marketplace and activates it, after
  Matomo's password check; where Matomo cannot install from its Marketplace, the page explains the manual way. Hidden
  with `connector_installer = 0`.
- The tip about the Feinwerk Connector no longer shows where Matomo's Marketplace offers only a download (automatic
  updates switched off or several servers).
- Filters open in a panel at the side and run once with "Apply"; the left column shows the applied filters in short.
- A result that the filters emptied says so and offers "Edit filters"; the empty list of shared explorations says how
  one gets there.
- Saving and managing shared explorations open in the same panel, with more room and the buttons always in view.
- The switches for the view, the chart type and "Match all / any" look and work alike: one Tab stop, the arrow keys
  choose.
- The result's title is followed by the period and the segment the numbers cover.
- The funnel page is no longer included; saved funnels are kept.
- Row filters "is not", "starts with" and "ends with", and a switch whether a row must meet all filters or any of them.
- Below a table whose rows were cut, "Others" calculates the exact rest of every metric on request, rates included.
- Where one visit can count in several rows, for example visits per page URL, a hint below the table says why the rows
  can add up to more than the total.
- A donut chart for counts and sums: the largest rows and "Others" as shares of the whole, with the total and the
  metric in the middle.
- The lists of dimensions and metrics work with the keyboard (arrow keys, Enter, Escape), and the dimensions show how
  many of two are chosen.
- Administrators of a website manage its shared explorations and can delete them; private explorations stay private.
- Long values such as page URLs, shortened in the middle in a narrow table, no longer show a gap before their kept end.

## 5.3.0

- Below the result of the free-form table and of the funnel, administrators see one paid Feinwerk plugin at a time
  that this Matomo does not have yet, in a borderless banner with a different plugin first each day. "×" hides it for
  30 days and the next one shows; while the banner shows, the tip line under the result gives way to it.
  `promotions = 0` switches both off.
- Super users whose Matomo cannot install plugins from its Marketplace no longer get the tip on the Feinwerk
  Marketplace Connector (it offered a download instead).

## 5.2.0

- Comparisons show up to 4 columns per metric (was 3), so one segment and one period fit together.
- The table keeps both dimensions together on the left (a first dimension of short values is only as wide as they
  are), a light line separates the metric columns and their bars, and numbers keep a small distance to the next
  column.
- While comparing segments or periods, the bar chart shows one bar per comparison column for each row, in the colours of
  Matomo's comparison, with a legend, the value on each bar and a compared period's change in its tooltip.
- A value just over 20 characters, such as "Referrer Name not defined", no longer shows a gap in the middle of its table
  cell.

## 5.1.0

- The table is easier to read: both dimensions side by side on the left and a line before the metrics, long values on
  one line shortened in the middle (the full text on hover), a bar behind every count and sum, and header rows that
  stand apart, in light and dark mode. While comparing, each column shows the colour of its comparison with its
  segment and period on two lines.
- Saved explorations compare logins exactly: two users whose logins differ only in upper and lower case or in accents
  never see each other's private explorations, and deleting one of them keeps the other's explorations.
- The chart has a trend: "Bars | Trend" turns the first 5 rows of the table into lines over the days of the period
  (the hours of a single day); while comparing, one line per comparison column, a compared period dashed and lined up
  day by day. A table with a time dimension in second place (for example "Browser × Date") is now drawn as lines too.
- The free-form table compares segments and periods with Matomo's own comparison: one column per comparison for every
  metric, a total row, shares, and the change against your period; up to 3 columns per metric.
- New page **Explorations → Funnel**: up to three steps (page, event, site search, download, outlink, goal or any goal),
  counted per visit and in order from the raw data of the period, with bars, a table, export, saving and sharing.
- Saved explorations can be copied to other websites (Matomo 5.14 and newer): a goal is matched by its name, and a
  copy is shared only where you may share.
- Below the result, administrators see a one-line tip on another Feinwerk offer, starting with the Feinwerk Plugins
  logo (on narrow screens only its round mark); `promotions = 0` in the `[FeinwerkDataExploration]` section of
  `config/config.ini.php` switches it off.
- The feedback row below the result follows the compact footer of all Feinwerk plugins, with "Support" at its right end.
- API requests that fail answer with an HTTP status: 400 for a request the plugin cannot answer (for example a period
  longer than 31 days), 403 or 404 for a saved exploration you may not change or that does not exist, and 503 while
  other explorations take all places or a query reached the time limit. The plugin's own page shows its messages as
  before.
- A copy of a saved exploration on another website uses that website's custom dimension or goal of the same name in
  its segment too; without one, the website is skipped with a note.
- Explorations with two dimensions, trends and funnels no longer write "Trying to add two strings" warnings to Matomo's
  log for every request.

## 5.0.1

- The feedback question below the result now takes a single compact line.
- A failing connection to Feinwerk while sending a feedback vote no longer shows an error in Matomo.

## 5.0.0

- Below the result you can tell us whether the exploration is helpful (thumbs up or down), and "Support" opens the
  Feinwerk contact form. Your Matomo server sends only the answer, the plugin and Matomo version, the browser family
  and major version and the language of Matomo; `feedback = 0` in the `[FeinwerkDataExploration]` section of `config/config.ini.php`
  switches the question off.
- Version numbers now follow Matomo: version 5.0.0 follows 0.3.1 and is offered as an update as usual.

## 0.3.1

- A result with a single row says "1 row" instead of "1 rows".

## 0.3.0

- Sharing an exploration with the website's users needs at least write access to the website. With view access you
  save explorations for yourself.
- "Open in exploration" also under the reports of websites, search engines, social networks, AI assistants and
  keywords (each opens on the visits of its channel), continents, visits by visit number, device brands and models,
  and operating system and browser versions.

## 0.2.0

- Save explorations and open them again: for yourself only, or for everyone who may use explorations on the website.
  A saved exploration keeps its settings and segment, the period stays the one you have selected.
- Eight more dimensions: keyword, referrer URL, visit number, continent, device brand, device model, operating system
  version and browser version.
- Three more metrics: average event value, site searches and maximum actions in one visit.
- "None" in the choice of the second dimension is no longer written in capitals.
- The settings use one term for the read replica, and the plugin is named "Feinwerk Data Exploration".

## 0.1.1

- Long values such as page URLs wrap in the result table instead of running into the next column.

## 0.1.0

First version for Matomo 5.12 and newer.

- Free-form table on the raw data: one dimension, an optional secondary dimension and up to five metrics, sortable
  by every column, up to 1,000 rows.
- Dimensions for acquisition, visitors, technology, time, visits, behaviour (pages, events, downloads, outlinks,
  site search) and Custom Dimensions; campaign source and medium with Marketing Campaigns Reporting, the channel group
  with Feinwerk Channel Grouping.
- Visit, goal and action metrics.
- Results as a table, a chart or both: bars per row, lines over time for date, hour and weekday.
- Matomo segments and row filters on dimensions and metrics.
- "Open in exploration" under the standard reports, and "Explore this row" on their rows.
- A menu on every result row: filter to this value, break it down by a second dimension, show these visits.
- A period that is too large gets an offer of its most recent days that fit.
- An entry in Matomo's System Check. No explorations on roll-up sites.
- Export as CSV or TSV, shareable links.
- Protection of your Matomo: at most 31 days, a size check before every query, a query time limit, at most two
  explorations at the same time, cached results, read replica support. Settings for super users.
- Light and dark mode, English and German.
