# Feinwerk Data Exploration

Explore your raw data on the spot: free tables with up to three dimensions and a pivot, ten metrics, filters and
comparisons, without creating a report first. Saved explorations become reports that Matomo archives.

## Description

**Ask a question, get the table: up to three dimensions, a dimension as columns and up to ten metrics, straight from
your raw data, without setting up a report.**

Matomo's reports are archived: they are fast, but you only get the combinations someone has set up in advance.
Questions like "which browsers do visitors from our newsletter use?" or "which events happen on which page?" need a
secondary dimension or a quick cross table, often just once.

Feinwerk Data Exploration answers them directly from the raw data of your website:

- **Free-form table:** choose up to three dimensions and up to ten metrics. The table appears at once, one row per
  combination, sortable by every column. An action without a value of the second or third dimension shows as "not
  defined" (for example a page without events), so it never goes missing.
- **Columns (pivot):** the top 3, 5 or 10 values of one more dimension become columns, for example channels by device:
  each value with every metric, then "Others" (where the rest adds up) and "Total". Weekday shows its seven days. The
  chart shows one bar per value. While segments or periods are compared, the columns pause.
- **Many dimensions:** acquisition (also the AI assistant a visit came from, such as ChatGPT or Claude), location,
  devices and software (also the AI agent that made the visit), time, pages, events, downloads, site search, visitors
  and your Custom Dimensions.
- **Visit, goal, ecommerce and action metrics:** visits, unique visitors (also as a daily sum), actions, bounce rate,
  average and total time on website, actions per visit, maximum actions in one visit; conversions, conversion rate and
  revenue of all goals and of each goal on its own, side by side; visits with a conversion and revenue per visit; on
  ecommerce websites orders, order revenue, products sold, average order value, ecommerce conversion rate, abandoned
  carts and their value; pageviews, unique pageviews, events, sum and average of event values, downloads, outlinks and
  site searches.
- **Compare segments:** click the compare icon next to a saved segment, and the table shows one column per segment
  for every metric, with a total row and each count's share of its column; the bar chart shows one bar per segment.
- **Compare periods:** choose "Compare to" in the date picker, for example this month against the last one: one
  column per period for every metric with the change in percent, and with "Date" as dimension day by day. Segments
  and periods together: up to 4 columns per metric, so one segment and one period fit side by side.
- **Trend:** switch the chart from "Bars" to "Trend" and the first 5 rows of the table become lines over the days of
  the period (over the hours for a single day). While comparing, the trend shows one line per comparison column, a
  compared period dashed and lined up day by day.
- **Donut:** a third chart type for counts and sums shows the largest rows and "All other rows" as shares of the whole,
  with the total in the middle.
- **Honest totals:** on the Explorations page a total row above the rows shows the exact figures of everything the table
  covers, rates and averages included, however many rows it shows. After a slow table the row offers **Calculate**
  instead of asking the database a second time by itself. Below a table whose rows were cut, "Others" calculates the
  exact rest on request. Where one visit counts in several rows (for example visits per page URL), a hint says why the rows can add
  up to more than the total.
- **Honest rates:** a bounce or conversion rate and a change against another period show in grey when fewer than 30
  visits are behind them, since chance can move such a value a lot; pointing at it names the visits, and a link below
  the table adds them as a column.
- **Save and share:** save an exploration with its segment, for yourself or (with write access) for everyone who may
  use explorations on the website, open it again from the list at the top of the page, and copy it to your other
  websites (Matomo 5.14 or newer). Administrators of a website manage its shared explorations and can delete them.
- **KPI cards:** save an exploration as a KPI card and put one number on your dashboard: one metric for the
  dashboard's period, compared with the average of the same weekday in the last four weeks (or the day, week or month
  before), with a small line of the last 7 or 30 days. Days without data are left out of the average, and today counts
  up to the current time on every day it is compared with.
- **Saved explorations as reports:** every saved exploration is also a Matomo report. Add it to a dashboard, send it
  with Matomo's scheduled email reports or Feinwerk Email Reports Pro, and give it its own menu entry under Visitors,
  Behaviour, Acquisition, Ecommerce, Goals or Explorations. Matomo archives them like its own reports, so they cover
  weeks, months and years too; short periods not archived yet are calculated from the raw data when they are shown.
  "Open in exploration" below a report opens it on the exploration page with the same period: an archived exploration
  without columns (pivot) shows its archived result there for any period. Otherwise a period longer than an exploration
  covers opens with its last days, and the page says so.
- **Filters:** every Matomo segment, plus row filters: a dimension contains, does not contain, is, is not, starts
  with, does not start with, ends with or does not end with a text, matches a regular expression, is empty or is not
  empty (empty is what the table shows as "not defined" or "Unknown"); a metric is greater than, at least, less than
  or at most a number. Conditions combine in groups, each group meeting all or any of its conditions and the rows all
  or any of the groups, for example (A and B) or C: up to 10 conditions in up to 5 groups. A number filter picks rows:
  the total row, the shares while comparing and, in a saved report, the rows above the last level
  count every row, also the hidden ones; a line under the table says so. The filters are edited in
  a panel at the side and run once with "Apply"; the left column lists the applied ones. While you type a value, the
  panel suggests values from Matomo's reports of the period, the most visited first. Weekday, hour, visitor type,
  converted, channel type, continent, country and device type also have the conditions "is one of" and "is none of",
  whose values you tick in a list. A saved exploration stores a
  condition on a translated value (weekday, hour, visitor type, converted, channel type, continent, country, device
  type) as the values it means, so "Wochentag ist Freitag" saved in German reads "Weekday is Friday" for an English
  colleague and gives both the same rows. A text that also means "Unknown", and conditions on language, region and
  city, stay as written.
- **Open from your reports:** "Open in exploration" under the standard reports (channels, referrers, keywords,
  continents, countries, devices, browsers and their versions, page URLs, events, campaigns and more) opens the exploration with that report's dimension, period and segment, and "Explore
  this row" on a report row opens it on that row's visits, ready to break them down by another dimension.
- **A menu on every row:** filter to the row's value, break it down by another dimension, or show the visits behind
  it in Matomo's Visits Log.
- **Chart, table or both:** bars for every dimension, lines over time for date, hour and weekday (one line per value
  of the secondary dimension); the chart shows one of the chosen metrics. In the table, counts and sums carry a bar,
  and long values such as URLs are shortened in the middle; **Show full values** at the foot of the table shows them
  whole.
- **Export and share:** export as CSV or TSV, or copy the link: the exploration is part of the URL.
- **Safe for your Matomo:** limits per exploration, a size check before every query and your read replica if you
  have one; saved explorations are archived by Matomo in the background; details in the FAQ.
- **Light and dark mode; English, German, French, Spanish and Italian.**

**Get started:** open *Explorations › Free-form table* in the reporting menu, or click *Open in exploration* under a
report.

With Feinwerk Channel Grouping, your own channel groups become a dimension.

**More Plugins for Matomo by Feinwerk:** install [Feinwerk Connector](https://plugins.matomo.org/FeinwerkMarketplaceConnector)
from the Matomo Marketplace to discover, install and update all Feinwerk plugins, free and paid, right in your Matomo.
Documentation: [plugins.feinwerk.io](https://plugins.feinwerk.io/en/plugins/FeinwerkDataExploration).

## How it works

An exploration reads Matomo's raw visit and action data for the chosen period and site (results are cached for up to an
hour). A saved exploration keeps its settings in a table of its own; as a report, Matomo archives it like its own
reports, day by day, so its report covers any period. The plugin never changes Matomo core or other plugins, so it
survives Matomo updates.

When a visit dimension stands next to an action dimension (for example browser next to page URL), visit metrics
count the visits with that action ("visits with this page"). The column titles say so, because these numbers must
not be added up across rows.

## Works with

- **Marketing Campaigns Reporting:** campaign source and medium become dimensions, and the campaign name comes from
  its campaign data, lower-cased when its setting says so, like its reports. Values that differ only in upper and
  lower case are one row (see the FAQ "Why can an exploration differ from an archived report?").
- **[Feinwerk Channel Grouping](https://plugins.feinwerk.io/en/plugins/FeinwerkChannelGrouping):** the channel group of
  each visit becomes a dimension.
- **Custom Dimensions:** every active Custom Dimension of the site is available.

All of this is optional: dimensions of plugins that are not active do not appear. Roll-up sites (Roll-Up Reporting)
have no raw data of their own, so explorations are not offered there.

## Requirements

- Matomo 5.12 or newer.
- PHP 8.1 or newer.

## Installation

1. Copy this folder to `plugins/FeinwerkDataExploration` in your Matomo installation.
2. Activate it under **Administration → Plugins** (`FeinwerkDataExploration`), or on the command line:
   ```
   ./console plugin:activate FeinwerkDataExploration
   ```

## Usage

1. Open **Explorations → Free-form table** in the reporting menu, or click the flask icon **Open in exploration** under
   a standard report. On a report row, the flask icon **Explore this row** opens the visits of that row.
2. Choose up to three dimensions and the metrics on the left, and if you like a dimension under **Columns (pivot)**
   with the number of its values; the table updates on every change. The page starts with channel type and device type
   together, and until an exploration is saved it offers example questions above the result. On narrow screens the result comes first,
   **Setup** above it opens these choices, and a chip such as "2 filters" next to the period shows that row filters
   apply. On wide screens **Setup** at the start of the result's header folds the choices away, so the table gets the
   whole width; the page keeps it so for your next visit, and a second click shows them again. On small laptops and
   tablets in landscape they start folded.
3. Use the period selector and the segment editor of Matomo as usual (up to 31 days, and up to 12 months while the
   period has at most 200,000 visits).
4. Add row filters (**Add filter** opens a panel at the side, **Add group** combines conditions in groups, **Apply**
   runs them), sort by a column (a table by date or hour alone starts with the oldest), choose the
   number of rows, and switch between table, chart or both. The menu (⋮) at the end of each row filters to it, breaks it
   down or shows its visits; it stays in view while a wide table scrolls sideways. The result's title is followed by the period and the segment it covers.
5. Export the table as CSV or TSV (on phones in the ⋮ menu of the result), or copy the link (in the same menu) to share
   the exploration with colleagues who can see the site. The number of rows is chosen at the foot of the table, next to the row count;
   a table by date alone always shows every day with visits.
6. Click **Save** at the top of the result to keep the exploration (a panel opens at the side): for yourself only,
   or, with write access to the website, for everyone who may use explorations on it. **Show in menu** chooses where it
   gets its own menu entry as a report (or "Not in the menu"). Under **More options**, an optional **Description** (up to
   500 characters) says what the report shows or which campaign it belongs to: it appears under the result's title, in **Manage
   explorations** and as the report's help text. Saved explorations open from the list at the top of the left column.

**Comparing:** on **Explorations → Free-form table**, compare a saved segment with the compare icon in the segment
list, or a period with "Compare to" in the date picker. The block **Compare** at the end of the setup does both: tick a
saved segment in its list, or open the calendar with "Compare to" already ticked. It lists what you compare, each with
a × to take it out again. The table then shows, for each metric, one column for your own
view and one per comparison (up to 4 columns per metric), a total row at the top, the share of each count in its column,
a bar behind each count (against the largest value of that metric in all its columns), and in period columns the change of your period against that period (for example "+12 %" in the September
column when October has 12 % more visits). With "Date" as dimension, days line up by position: the first day of your
period next to the first day of the compared one, also in the reports of saved explorations. Rows come from your own view; a comparison column shows the values
of exactly these rows. The bar chart shows one bar per comparison column for each of the 10 largest rows of your view
(by the chart's metric), in the colours of Matomo's comparison; the trend shows one line per comparison column (the
total of that column per day). Exports contain every column.

**Missing raw data:** the page checks every period it shows, your own and each compared one, for days whose raw data is
gone while Matomo's reports still count visits on them: raw data deleted with "Delete old raw data" (Administration →
Privacy → Anonymize data) or by hand, and reports imported without raw data. The first day left after such a deletion
counts as incomplete when it lost visits. A warning above the result names each affected period with its missing days,
and the header of its comparison column carries a mark. When every period begins with the gap, a button moves all of
them to the same later day, so they stay equally long: **Show from** with the new first day, or while comparing periods
**Leave out the first days of each period** with their number (the new periods show when you point at it). For an open saved
exploration whose report, read from Matomo's archive, has more of the period's days than the raw data, **Show the report's
figures** shows them on the same page, marked "From the archive"; **Calculate from the raw data** leads back. The chart by date and
the trend leave the missing days out instead of drawing them as 0. Days before the website's first data are not
missing; a line below the warning names the first day with data. Not seen: raw data missing for only some hours of a
later day, and visits deleted with Matomo's GDPR tools, which Matomo also takes out of its reports. The check reads
Matomo's day archives and looks up one row per day in the raw data, so it takes about the same time on any website size.
A saved exploration that is calculated from the raw data (not read from Matomo's archive) says the same in a note above
its table. A saved exploration read from Matomo's archive names the days its archive built from incomplete raw data:
when Matomo builds a day of the exploration's history after its own reports of that day, the plugin compares the
visits in the raw data with the visits Matomo counted for the day. It marks the first day left after "Delete old raw
data" when it lost visits, and days without any raw data that Matomo still archives (websites whose data is
imported). As on the exploration page, a day later in the raw data is not marked. A report for a segment shows no such
note. Days built before the plugin's update that brought this check are not checked again. When Matomo archives a day
anew for all its reports, it counts the same raw data itself and the mark goes.

**Trend:** in the chart, switch from **Bars** to **Trend**. The first 5 rows of the table, in its sort and with its
filters, become lines over the days of the period, or over the hours when the period is a single day, counted in the
website's timezone as the dimensions "Date" and "Hour" count them. Over more than 31 days the lines begin with the
website's first data. A table with a single row shows its trend right away. A table with "Date", "Hour" or "Weekday" as a dimension already has a time axis and shows lines over it. The
choice is part of the link and of saved explorations. For a long period read from the archive (see "Can I see a saved
exploration for a long period on the exploration page?") a point is a day (up to 92 days), a week (up to two years) or a
month; a point whose days are not fully archived is a gap in the line, and the chart says how many there are. A row that
was too small in a whole day, week or month to be kept in the archive (see `archive_max_rows`) has a gap there too,
because its visits are unknown.

**Settings** (super users, **Administration → System → General settings → Feinwerk Data Exploration**): the longest
period (up to 31 days), the row limit, the query time limit, the largest number of visits per exploration, the visits up
to which longer periods of up to 12 months are explored (200,000; 0 turns them off), the visits above which saved
reports of up to 31 days that read actions use Matomo's archive where they would be calculated live (200,000; 0: only
when a live calculation stops), whether to use the read replica,
and the role that may use explorations (default: view access).

**Feedback and support:** below the result you can tell us whether the exploration is helpful (thumbs up or down).
Your Matomo server sends the answer to Feinwerk together with the plugin and Matomo version, the browser family and
version and the language of Matomo, nothing about you, your website or your visitors. To switch it off, add to
`config/config.ini.php`:

```ini
[FeinwerkDataExploration]
feedback = 0
```

With `enable_internet_features = 0` in Matomo's `[General]` section nothing is sent either, and the question is not
shown. "Support" opens the Feinwerk contact form in a new tab.

**Tips from Feinwerk:** below the result, and below a saved exploration's report on its own menu page (not in dashboard
widgets), users with admin access to at least one website and super users see one short line with a tip on another
Feinwerk offer, for example Feinwerk Campaign Manager or Matomo hosting. It appears only in
Matomo's interface, never in exports, API results, email reports or embedded widgets, and never for a Feinwerk plugin
you already have installed. Without Feinwerk Campaign Manager, the campaigns tip offers this free plugin (for super
users in the Feinwerk Connector's window inside Matomo where the connector offers one, otherwise on its store page);
with it installed, the tip opens its campaign overview; once it is connected, or switched off, that tip no longer shows.
"×" hides a tip for 30 days in your browser. The tips are part of the plugin: nothing is loaded from outside and nothing
is sent. Links to feinwerk.io open in a new tab and carry only the campaign parameters `mtm_campaign`, `mtm_source` and
`mtm_content`; the tip on the Feinwerk Marketplace Connector opens its installer under Administration (super users; with
`connector_installer = 0` their Matomo Marketplace) or plugins.matomo.org (other administrators); where Matomo's
Marketplace is switched off, super users get no tip on it.

The same users also see a recommendation for a paid Feinwerk plugin this Matomo does not have yet, below the result of
**Explorations → Free-form table**: one plugin at a time and a different one first each day; while it shows, the tip
line under the result gives way to it. "×" hides the recommendation for 30 days; after that the next paid plugin shows,
and the one you closed stays away for 90 days. With a connected Feinwerk Marketplace Connector 5.5.0 or later the
recommendation uses the connector's current list, and for super users "Learn more" opens the plugin on its Feinwerk
Plugins screen, with price and picture. Everyone else gets the plugin's page in the Feinwerk Plugins store in a new
tab, and administrators read that their Matomo super user can install it. With the connector 5.16.0 or later the
recommendation, like the tip on a paid plugin, also says when this Matomo can try the plugin free of charge, for how many
days and that no payment details are needed, with the price beside it; a super user starts the trial inside Matomo.
Without a connected connector the plugin uses its own list of paid Feinwerk plugins (names and one-liners, no prices);
plugins already present in Matomo's `plugins` folder and plugins without a version for this Matomo are left out.

To switch the tips and the recommendation off for this plugin, add to `config/config.ini.php`:

```ini
[FeinwerkDataExploration]
promotions = 0
```

`promotions = 0` in the `[FeinwerkMarketplaceConnector]` section switches them off for all Feinwerk plugins.

## Installing the Feinwerk Connector

The free Feinwerk Connector installs, updates and licenses Feinwerk plugins inside Matomo. The easiest way to get it is
the Matomo Marketplace. While it is not active, super users also find a section "Feinwerk Plugins" in Matomo's
Administration with the entry "Install Feinwerk Connector" ("Activate Feinwerk Connector" when its files are already
there). One click installs it from the Matomo Marketplace and activates it; as with every plugin install, Matomo first
asks for your password. Where Matomo cannot install from its Marketplace (Marketplace, internet features, plugin
administration or automatic updates switched off), the page explains the manual way instead. In Matomo for WordPress
the connector is installed as a WordPress plugin through Matomo Analytics, Marketplace. The connector needs PHP 8.1.
Nothing is downloaded before you click. To hide the entry, add to `config/config.ini.php`:

```ini
[FeinwerkDataExploration]
connector_installer = 0
```

The same line in the section `[FeinwerkMarketplaceConnector]` hides it for all Feinwerk plugins.

## Privacy features

- Explorations read the raw data Matomo already stores for the chosen website and period, with your Matomo segment and
  your Matomo access rights. Nothing is tracked in addition, and visitor data never leaves your Matomo.
- Results, visit counts and filter values are kept in Matomo's cache for a short time (one hour for past periods, five
  minutes when today is included). Saved explorations (name, description, settings, segment) are stored in the table
  `fw_dataexploration_saved` of your Matomo database. They are deleted with their website and on uninstall. When a user
  is deleted, the user's private explorations are deleted and the shared ones go to a super user, as Matomo does with
  shared segments, so menu entries, widgets and e-mails built on them keep working.
- If Matomo deletes old raw data (Administration, Privacy, Anonymize data), explorations cover only the days that are
  left.
- The feedback question sends only what is described under "Feedback and support", and only when you click a thumb.
  The tips from Feinwerk are part of the plugin: nothing is loaded from outside and nothing is sent.

## Known limitations

- Saved reports: a condition on a metric is applied after the archive's rows per day are cut (1,000 on the first level,
  100 below it), so a row cut on every day cannot come back.

- Where the browser does not let a page copy (for example Matomo without HTTPS), "Copy link" shows the link in a field
  to copy by hand.
- A text filter you type matches the value as Matomo stores it: page URLs keep characters like "ü" percent-encoded
  ("%C3%BC"), and page titles keep "&" as "&amp;". "Filter to this value" in the row menu always matches. A regular
  expression ("matches regular expression") uses the syntax of your database (MySQL or MariaDB); the common one
  (`.`, `*`, `+`, `?`, `[]`, `^`, `$`, `|`, `()`) works on all of them. On page titles, event names and search keywords
  it finds & ' " < > also where Matomo stores them escaped (outside of `[...]`).

## License

GPL v3 or later. See the `LICENSE` file.

## Author

Peter Boehlke, [Feinwerk.io](https://feinwerk.io) · support@feinwerk.io
