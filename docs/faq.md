__How is this different from archived reports?__
An exploration is for questions you ask once or now: no setup, no waiting for archiving, at most 31 days (up to 12
months on smaller websites). Save it, and
it becomes an archived report itself: Matomo builds it in the background like its own reports, with a history, for
dashboard widgets, scheduled emails and any period.

__How do I compare goals?__
Each goal of your website has its own conversions, conversion rate and revenue in the metric list, under the goal's
name (the search finds them by it). Choose them for two or more goals to see them side by side. "Conversions (all
goals)" and the other all-goals metrics count every goal and ecommerce order together. Goal metrics count the
conversions of the visits behind each row: next to a page URL, the conversions of the visits that viewed the page,
wherever in the visit the conversion happened. Links and saved explorations from before, with one goal chosen, open
with that goal's own metrics.

__Why does the trend show only five rows?__
Five lines stay readable. The trend takes the first five rows of the table, so sort or filter the table to choose
them.

__Why does a row show 0 in a comparison column?__
The rows come from your own view (its segment and period, sorted and limited as usual). A comparison column shows the
values of exactly these rows: 0 means the compared segment or period has no visits with that value. Rows that only
the compared segment or period has do not appear; compare the other way round to see them.

__What does a saved exploration keep, and who sees it?__
Its dimensions, metrics, goal, filters (with their groups and "all" or "any"), sorting, number of rows, view, chart metric and
chart type (bars, trend or donut), and its segment. Not the period: it opens with the period you have selected, so one exploration serves last week as
well as today. A private exploration is seen only by you; a shared one by everyone who may use explorations on the website (never by
anonymous users). Sharing needs at least write access to the website; with view access you save explorations for
yourself. Only the person who saved it, or a super user, can change it; administrators of the website can also delete
shared ones. Under **Manage explorations** (below the list of saved explorations) you see all of your own
explorations, private and shared, and delete or place them in the menu; administrators also see the ones others
shared. Each one shows how far back its report reaches (the first day of its history, or that the history is being
prepared), or why its report covers only short periods, and whether it is archived for the website's pre-processed segments too.
Administrators of the website switch that here, also for the ones others shared. The link shows only while there is something to manage.
Each person can save up to 100 explorations per website.

__Where do saved explorations appear as reports?__
Every saved exploration is a Matomo report for the people who see it: a private one for you only, a shared one for
everyone who may use explorations on the website. You find it in the dashboard's widgets (under Explorations or the
section you chose), in Matomo's scheduled email reports, in Feinwerk Email Reports Pro and, with a place chosen under
**Show in menu**, as its own menu entry. Administrators of the website can change the place of shared explorations
under **Manage explorations**. Explorations saved before this version are not in the menu until you choose a
place. A report with two or three dimensions shows the first one and opens each row into the next; a dimension under
**Columns (pivot)** is the last level there, with the same top values under every row and "Others" where every metric
adds up. Matomo archives saved explorations like its own reports, so their reports cover any period: weeks, months,
years and date ranges, in emails too (see "How far back do saved reports go?"). KPI cards, explorations over the limit
per website, explorations with only unique visitors as metrics or with a condition on unique visitors, and all of them
while archiving is switched off stay live reports: they cover what the exploration page covers, up to 31 days and up to
12 months while the period has at most 200,000 visits (KPI cards up to 31 days). Matomo's own scheduled email leaves out a
report it cannot build (an exploration that was deleted or that the email's owner can no longer see, or a period that
is too long); Feinwerk Email Reports Pro shows a note in its place. The notes a report shows on its page (days the
archive does not hold yet, days without raw data, metrics left out of long periods) come with the report for other
plugins and API clients too: `API.getProcessedReport` names them in the report's `metadata` as `fwdeNotes`, each with
a `type` and a plain `text`, and says in `fwdeSource` whether the
archive (`archive`) or the raw data (`live`) answered. A period counted the earlier way carries the note `earlier_counting`: `from` is the
first day of the period or after it counted like Matomo's own reports (or null), `newDays` how many of the period's days are stored only so and
not added up here, `rebuilding` says whether Matomo is calculating the period again. Do not calculate a change between a period with this note
and one without it. The notes `archive_coverage` and `raw_data` name in `earlierDays` how
many days are stored only the earlier way; they are not added up in the report. All three name in `covers` the first and last day the figures
cover, and in `otherDays` a date range that shows the days counted the other way (null where there is none). Matomo's own scheduled email has
no place for these notes.

__Can I see a saved exploration for a long period on the exploration page?__
Yes, when Matomo archives it (a saved table without a pivot): opened for a period longer than the page calculates
itself, the page shows its archived result in its own table and chart, with the report's notes and a mark next to the
period that says the figures come from the archive. You can sort it, change the row limit and switch its chart to the
trend, with a point per day, week or month; changing what it shows (dimensions, metrics, filters, segment) needs a
shorter period again, which the page offers. The same result opens for a shorter period too when its raw data is partly gone:
the warning about it then offers "Show the report's figures", and there a changed setup is calculated from the raw data
that is left. Comparisons, the donut, the total row and "Others" are not available for such a result,
and Export gives the report's figures. When the archive cannot answer the period yet, the page offers the exploration's
report instead.

__How far back do saved reports go?__
Matomo builds a saved exploration's report day by day in its regular archiving (core:archive), and adds up weeks,
months and years from the days. Where Matomo archives in the browser (when someone opens a report), one request builds the
other saved explorations for at most the time limit of one exploration (30 seconds by default), so no viewer waits for
all of them; the one being opened is always built. The others follow with today's next update or, for past days, from
core:archive; without core:archive past days are built in the request, as nothing would build them later. When you save an exploration, or change what it shows (dimensions, metrics, filters,
segment, the pivot's dimension), its last 6 months are built in the background within the next hours, a few
explorations per hour; renaming it or moving it in the menu changes nothing. Days before Matomo deleted its raw data
cannot be built; when a change would lose them, the save panel says so and you can save it as a new exploration
instead. While days are missing, a period is answered live as on the exploration page: up to 31 days, and a longer
one of up to 12 months while it has at most 200,000 visits. A longer one with more visits reads the archive and says
above the table how many of its days with visits the report holds and which are missing. So does any period with days whose raw
data Matomo has already deleted, when the archive holds such a day and more of the period's days than the raw data
still has. Unique visitors cannot be
added up across days: a period answered live counts them, one read from the archive over several days leaves them
out. For long periods,
choose "Unique visitors (daily sum)": the unique visitors of each day, added up, the same as Matomo's own column of
that name; it is kept for every period. When you save an exploration with unique visitors and a place in the menu, the
save panel offers to add it with one click.
Unique pageviews of a period read from the archive (complete weeks and months, longer periods) are the sum of its
days, as in Matomo's own page reports; since Matomo starts a new visit after midnight by default, that is the same
number as a live count, also for the daily sum of unique visitors (with `create_new_visit_after_midnight = 0` in
Matomo's tracker settings a visit across midnight counts on both days). A condition on a metric (for example "visits
greater than 100")
applies to the whole period; the archive keeps at most 1,000 rows per day on the first level and 100 per row below it,
the rest as "Others". An exploration with many dimensions, metrics or a pivot reads fewer combinations per day (those with
the most of its first metric) so that its archiving stays within `archive_memory_mb`; what it leaves out is missing from
"Others" too. Adding up a week, month or year stops before PHP runs out of memory (at 70 % of what PHP's `memory_limit`
leaves; nothing is checked without a limit): that exploration's report then lacks the period, or the part of a longer
period, and says so, while the period's other reports are archived as usual. Matomo's archiving log names the refused
period ("saved exploration 12 not added up for the week 2026-03-02,2026-03-08"). After raising `memory_limit` for
archiving, invalidate that period, for example `./console core:invalidate-report-data --dates=2026-03-02 --periods=week
--sites=1` with its dates, type and website; Matomo then builds it again, together with the month and the year that
contain it. Invalidating only the month would add it up from the same refused week.

On a website with many visits, calculating a week or a month live can take longer than the time limit. So a period of up
to 31 days that would be answered live (days still missing, or unique visitors over several days) is read from the
archive instead when it has more than 200,000 visits (the setting "Saved reports from the archive above this many
visits", see "Settings"; 0 switches this off) and the archive holds at least one of its days. This applies to explorations that read actions (a dimension,
pivot, metric, condition or segment about pageviews, events, downloads and other actions). Explorations of visits alone
(visit dimensions, visit and goal metrics, no segment on actions) stay fast on large websites: they are calculated live up to the largest number of
visits (2 million) and keep their unique visitors. Either kind reads the archive when a live calculation is stopped
(time limit, too many visits, or other explorations running). The report then says above the table how many of the
period's days with visits it holds and which days are missing, and leaves out unique visitors, with a note under the
table. If the archive holds none of the period's days yet
but Matomo's archiving will build them, the report says so instead of asking for a shorter period. The note "The history
of this report is being prepared" stands above a report that lacks days, and while you compare, until Matomo's archiving has
built the queued ones.

**Days counted the earlier way:** under a segment on pages, events or other actions, explorations count every action of the
visits, like Matomo's own reports. Versions before 6.14 (5.18 on Matomo 5) counted only the matching actions, such as page views or
events. Matomo calculates the stored days again as far as the raw data and the history setting reach; older days stay as they were
counted. The two are never added up in one figure:

- A period shows the way that has more of its days with visits. With as many days of both it counts like Matomo's own reports. For
  example a year of which ten months are counted the earlier way and two like Matomo's own reports shows the ten months.
- A note above the table says which days the figures cover and how they are counted. Its links change the period to these days, or
  to the days counted the other way (not on a dashboard, whose period belongs to all of its widgets). As missing it names only the days
  that are stored in neither way.
- While Matomo calculates stored days again, a week, month or year keeps its earlier figures until Matomo has added it up again.
- A trend shows both, each point counted one way, with a thin line and its date at the change. A dotted line leads to a week or month
  that has days of the other way too.
- When Matomo compares two periods of which one was counted the earlier way, the change in percent is left out, and a note above the
  table says why and names the period. The same note names compared segments whose figures are counted the earlier way beside
  others that are not. Charts, exports and the API have no such note: there the name itself says "not comparable: counted in two
  ways" or "counted the earlier way".
- A page or event of which these days hold nothing has no value there, not 0: its line in the trend begins with the change, and a
  compared period shows a dash. Browsers, countries and whatever else is about the visit keep their 0, because the visits are the same
  in both ways. With a segment on events, pages can show visits and 0 page views on these days: their page views were not counted.
- Matomo no longer adds these days up in its archiving. A period it never added up, such as a date range nobody opened before, is added
  up when someone opens the report, with at most the memory set in `archive_memory_mb` (512 MB), also where PHP has no limit of its own.
  A period that needs more is not shown, and the report says that it needs too much memory: choose a shorter one, or raise
  `archive_memory_mb` and, if it is lower, PHP's `memory_limit`.

An exported file and Matomo's own scheduled email have no place for the note.

**Saved reports with a segment:** when you save an exploration, an admin of the website can tick "Also archive for this
website's pre-processed segments" under **More options**, or later "also for segments" under **Manage explorations**, for the shared
explorations of colleagues too. Matomo then builds the exploration once more for each of the website's
pre-processed segments (in Matomo's segment editor "pre-processed (faster, requires cron)", or listed in
`config.ini.php`), with its own history, and a report viewed with such a segment reads the
archive as without one. This multiplies the archiving work of that exploration, so it is off until someone ticks it.
For an exploration without the tick, and for any other segment, the report is calculated live from the raw data as on
the exploration page (up to 31 days, and up to 12 months while the period has at most 200,000 visits); a longer period
asks for a shorter one or for the report without the segment.
Nothing is archived for such a segment, so opening one report with it never makes Matomo build every saved
exploration of the website for that segment while the page loads.

Administrators can change this in Matomo's `config.ini.php`, section `[FeinwerkDataExploration]`, for example
`./console config:set --section=FeinwerkDataExploration --key=archive_history_months --value=12`:

| Setting | Default | Meaning |
|---|---|---|
| `archive_reports` | 1 | 0: saved explorations are not archived; their reports are calculated live as on the exploration page |
| `archive_history_months` | 6 | months built for a new or changed exploration; 0: none |
| `archive_history_segments` | chosen | the history for pre-processed segments too: `chosen` for the explorations whose admins ticked it, `1` for every one that `archive_segments` archives, `0` for none |
| `archive_segments` | chosen | build the reports for pre-processed segments too (core:archive, and browser archiving where it is on): `chosen` for the explorations whose admins ticked it, `1` for every exploration, `0` for none, whatever is ticked; other segments stay live |
| `archive_history_batch` | 5 | explorations whose history is queued per hour |
| `archive_max_explorations_per_site` | 50 | archived explorations per website (shared ones first, then the most recently changed); 0: no limit |
| `archive_max_rows` | 1000 | rows per day on a report's first level; a report by date alone always has every day with visits. Days archived with a lower number keep it until Matomo archives them again (`core:invalidate-report-data`) |
| `archive_max_rows_subtable` | 100 | rows per row below it (second and third dimension, pivot) |
| `archive_query_seconds` | 300 | time limit of one exploration's query for one day in core:archive |
| `archive_memory_mb` | 512 | memory one exploration may use for one day while Matomo archives it, never more than 80 % of what PHP's `memory_limit` leaves; a wider exploration keeps fewer rows per day; a day that does not fit is tried again in the next hours (up to three times, with Matomo's archiving cron) and otherwise left out of the report. It is also the most memory that adding up days counted the earlier way may take when a report is opened, there never more than 70 % of what `memory_limit` leaves |

Matomo's scheduled tasks queue the history every hour; where they run outside the command line (web cron, Matomo
for WordPress), each task stops after ten seconds and continues in the next hour. Only Matomo's core:archive (a cron
job, or Matomo for WordPress's own archiving) builds the queued days, so without it no history is queued: reports then
cover the days browser archiving built when they were opened, and periods not archived are answered live as on the
exploration page.

__What does a KPI card compare?__
A KPI card shows one metric of an exploration for the dashboard's period (its segment and its conditions on dimensions
included; conditions on numbers pick rows of a table and do not change the card's total) and
compares it with what you chose when saving it: the average of the same weekday in the four weeks before (for a week or
a month: the four weeks or months before), the same weekday a week before, the day, week or month before, or nothing.
Today, and a week or month that includes today, count up to the current time, and so does every day they are compared
with. Days before your website's data starts, days whose raw data is gone although Matomo counted their visits (a
week or month with such a day is left out whole) and rates on days without visits are left out of the average; the card
says how many it used, and its line has no point on such days. When days of the card's own period lack raw data, the card says how
many. A date range is compared with as many days directly before it, whatever you chose (a range that includes today up to the same
point). The card shows the change in percent or as a number, green when
it is good news for that metric (a lower bounce rate is good news), and a line of the last 7 or 30 days with the
compared days marked. The days that the number covers are drawn strong, the days before them pale. In Matomo's scheduled e-mails and in Feinwerk Email Reports Pro the card is a report with its one
number.

__How do columns (pivot) work?__
Choose a dimension under **Columns (pivot)** and 3, 5 or 10 of its values: the values with the most of the first metric
become column groups, each with every chosen metric, followed by "Others" and "Total". "Total" is the row as it is
without the columns, rates and unique visitors included. "Others" sums the remaining values and shows only for metrics
that add up across them: visits under a page pivot do not, because one visit sees several pages. A row and its values
can have at most 60 cells (values times metrics). Date and Hour have too many values for columns; Weekday shows its
seven days. The rows keep their sorting by a dimension or by a metric's total. While segments or periods are compared,
the columns pause and come back when the comparison ends. Exports name the columns "value: metric".

__Why at most 31 days, and when longer?__
Explorations read raw data, and their time grows with the visits and actions they read, not with the days. Every
website gets up to 31 days. A longer period of up to 12 months is explored when it has at most 200,000 visits, so
smaller websites can look at a quarter or a whole year at once; larger ones are offered the most recent days that fit.
Super users can change that number or turn longer periods off (0) in the plugin settings. For long periods on large
websites, save the exploration: its report is archived and covers any period. When you open such a saved exploration
for a period it cannot explore, one click opens its report, after placing it under Explorations in the menu if it has
no place yet.

__Why can anonymous users not use explorations?__
Explorations query raw data and can be expensive, so they are only for signed-in users, even when anonymous users
may see the site's reports.

__Why do the visits next to page URLs not add up to the total?__
Next to an action dimension, visits count the visits that had this action. A visit with three pages counts on three
rows.

__Why are "Visits with this action" higher than unique pageviews next to a page URL?__
A page URL row counts the visits with a pageview or an event on that page, unique pageviews only the visits that
loaded it. The difference is the visits with only an event there, for example when Matomo starts a new visit after a pause
on an open page and a video or scroll event follows. "Show these visits" lists both kinds; in Matomo's visitor log the
segment `eventUrl==URL;pageUrl!=URL` shows just the ones with an event and no pageview.

__What does a segment on a page or an event count?__
The same as in Matomo's own reports: the segment picks visits, and the table counts everything that happened in them. With
the segment "Page URL is /shop", a table of pages lists the shop and every other page of the visits that saw it. To
count the shop page alone, make "Page URL" one of the table's dimensions and filter by it ("Page URL is ..."): a filter
picks rows, a segment picks visits. The row menu shows the visits behind a page or an event under such a segment on
Matomo 6; the visits log of Matomo 5 cannot combine the two.

__Why does Matomo's events report show more visits than an exploration?__
For an event category or action, Matomo's report adds up the visits of its rows below, so a visit with two different
event names counts twice. An exploration counts each visit once per row. The number of events is the same in both.

__Why can an exploration differ from an archived report?__
If Matomo deletes old raw data (Administration → Privacy → Anonymize data → delete old raw data), explorations only
see the days still present; the free-form table names the missing days above the result (see "Missing raw data"). Archived reports may also group rare values
under "Others"; explorations list single values up to the row limit instead.
Campaign names, sources and media that differ only in upper and lower case (for example "Newsletter" and
"newsletter"), and with the database's usual settings also in accents ("Café" and "Cafe"), are one row in an
exploration, shown with one of the spellings, because the database compares them that way. Marketing Campaigns Reporting lists them as separate rows when it keeps the case of campaign values; add those
rows up to compare them with the exploration.

__Does an exploration slow down Matomo?__
An exploration covers at most 31 days (up to 12 months for periods with at most 200,000 visits) and shows at most
1,000 rows; only a table by date alone always has every day with visits of its period. Every exploration checks the number of visits first and offers a shorter period when one is too large,
stops queries that take too long, and runs at most two at the same time; results are cached. If your Matomo has a read
replica, explorations use it. Super users can adjust these limits in the plugin settings (31 days and 1,000 rows are
the maximum).

__How does it behave on large websites and long periods?__
An exploration reads the raw data of the period, so its time grows with the rows it reads: visits for visit dimensions
(channel, country, device), actions for page, event, download or outlink dimensions, which are often many times the
visits. Before exploring, the page counts the visits of the period: above a quarter of the threshold (default
2 million) it warns, above the threshold it offers the most recent days of the period that fit. A query that
takes longer than the time limit (default 30 seconds) is stopped, and one request (several queries for comparisons, a
pivot or a saved report) stops after twice that time; a dashboard widget waits about 20 seconds for a free slot. After
a slow exploration the page says how to make it faster. Results, visit counts and filter values are kept for an hour (five minutes while today is included),
so going back to an earlier exploration is instant, and a few quick changes start only one query.

__What happens when a period is too large?__
The page offers the most recent days of the period that fit the threshold, and one click loads them. When even a
single day is too large, super users can raise the visit threshold in the settings (a segment does not help here:
the threshold counts all visits of the period).

__Where do administrators see how explorations run?__
In Matomo's System Check (**Administration → Diagnostic → System Check**): whether a read replica is used, whether
the database stops long queries, whether old raw data is deleted, the limits in force, whether saved explorations are
archived (with their history and segments), and the website with the most archived explorations. A warning names a
website that has more explorations than are archived per website.

__What can I do when an exploration stops at the time limit?__
- Choose a shorter period, for example one week instead of a month.
- Add a segment, so fewer visits are read.
- Use a visit dimension instead of pages or events, or leave out the action metrics.
- Super users can let explorations run on a read replica (`[database_reader]` in `config/config.ini.php`) and raise
  the time limit when the database has room for it.
- Database operators of large instances: enough memory for temporary tables (MariaDB: `tmp_table_size` and
  `max_heap_table_size`, MySQL 8: `temptable_max_ram`) and a buffer pool that holds the indexes of the log tables
  help large explorations.
- For questions you ask regularly over long periods, archived reports are the better tool.

__Where do I find more Feinwerk plugins?__
Install Feinwerk Connector from the Matomo Marketplace. It lists all Plugins for Matomo by Feinwerk, free and paid, and
installs and updates them with one click.
