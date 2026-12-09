# Changelog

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
