# Google Trends Monitor: Project Guide

This guide explains how the Apps Script collector works and what each tab and
column in its Google Sheet means. The project is an MVP using the public Google
Trends Trending Now RSS feed; it is not the restricted official Google Trends
API.

## What the project does

The collector requests Trending Now RSS feeds for four country codes:

| Code | Country |
|---|---|
| `US` | USA |
| `GB` | UK |
| `CA` | Canada |
| `AU` | Australia |

For each successful feed, it parses topic records, appends observations to
`Trend History`, updates the latest topic rows in `Current Trends`, and records
the request outcome in `Fetch Logs`. After an all-country run it refreshes the
`New Trends` and `Active Trends` views.

The feed may include a topic title, an approximate traffic string, a publication
date, and a link. The collector does not infer a Google trend start time or a
growth percentage from those fields.

## How to run it

Set the Script Property `SPREADSHEET_ID` in Apps Script **Project Settings** to
the ID of the Google Sheet. Keep it in Script Properties rather than in source
code.

In the Apps Script editor, select a function from the function dropdown and
click **Run**:

| Function | Purpose |
|---|---|
| `setupSpreadsheet` | Creates any missing project tabs and adds headers to empty tabs. It does not collect feed data. |
| `testFetchUS` | Manually fetches and records the USA feed only. It uses a script lock and logs success or failure. |
| `collectAllCountries` | Manually fetches US, GB, CA, and AU. A country failure is logged and does not prevent attempts for the other countries. It refreshes the two view tabs after the country attempts. |
| `install15MinuteTrigger` | Installs a time-driven collection trigger. Run only after manual collection has been verified. Trigger times are approximate. |
| `removeCollectionTriggers` | Removes time-driven triggers for `collectAllCountries`. |

Recommended first check:

1. Run `setupSpreadsheet` if the expected tabs or headers are missing.
2. Run `testFetchUS` and inspect `Fetch Logs`, `Current Trends`, and `Trend History`.
3. Run `collectAllCountries` and inspect the latest four country log rows.
4. Run `npm test` from the repository folder for local mocked tests.
5. Do not install the scheduled trigger until manual checks are satisfactory.

`npm test` exercises local mocks for successful parsing and failure cases such
as empty bodies, malformed XML, HTTP 429, and HTTP 503. It does not make live
requests to Google.

## How one collection run works

1. `Main.gs` checks that the spreadsheet ID is configured, obtains a script
   lock, and creates a run ID.
2. `FeedFetcher.gs` requests the country-specific RSS URL. Non-2xx responses,
   empty bodies, XML errors, and feeds with no parseable topic records are
   treated as failures, not as empty successful feeds.
3. `RSSParser.gs` extracts the title, `approx_traffic`, `pubDate`, and link when
   present. It keeps traffic as source text and ignores invalid publication
   dates.
4. `TrendService.gs` deduplicates normalized titles within that country's
   response, appends one observation per topic to `Trend History`, and asks
   `SheetsService.gs` to update `Current Trends`.
5. `Main.gs` writes one `Fetch Logs` row for that country. In an
   `collectAllCountries` run, errors are caught per country so the next country
   is still attempted.
6. After all four attempts, `ClassificationService.gs` rebuilds `New Trends`
   and `Active Trends`.
7. The lock is released, including when an error interrupts the run.

`testFetchUS` processes only US data and writes its log; unlike
`collectAllCountries`, it does not refresh the `New Trends` and `Active Trends`
views.

## Spreadsheet tabs

### Dashboard

Currently a placeholder with `Metric` and `Value` headers. The current source
does not populate an interactive dashboard.

### Sheet1

An extra default or user-created tab. The collector does not read from or write
to it.

### New Trends

A derived view of topics marked active whose `first_detected_at` is within the
last 24 hours. Current columns:

| Column | Meaning |
|---|---|
| Country | Display country name. |
| Topic | Topic title from the feed. |
| Traffic | Feed's approximate traffic string, if present. |
| First Detected | First time this monitor observed the topic. |
| Last Detected | Latest successful observation stored for the topic. |
| Trend Age | Elapsed time since first detection; not the trend's verified age on Google. |
| Source URL | Link supplied by the feed, or the feed URL as fallback. |

The current implementation uses a fixed 24-hour window. The other documented
lookback values are not selectable in the current sheet UI.

### Active Trends

A derived view of rows in `Current Trends` whose `is_active` value is true.

| Column | Meaning |
|---|---|
| Country | Display country name. |
| Topic | Topic title from the feed. |
| Traffic | Latest stored approximate traffic string. |
| First Detected | First time this monitor observed the topic. |
| Last Detected | Latest successful observation stored for the topic. |
| Status | Current row label, normally `New` or `Continuing`. |
| Source URL | Link supplied by the feed, or the feed URL as fallback. |

### Current Trends

One latest-state row per country and normalized topic. The stored columns are:

| Field | Meaning |
|---|---|
| `trend_id` | Monitor-generated identifier based on country and normalized title; not a Google-provided topic ID. |
| `country_code` | Feed country code: `US`, `GB`, `CA`, or `AU`. |
| `country` | Display country name. |
| `topic` | Original topic title from the feed. |
| `normalized_topic` | Lowercased, Unicode-normalized title with punctuation and repeated whitespace simplified for matching. |
| `traffic` | Source-provided approximate traffic text, such as a range or value ending in `+`; not an exact search count. |
| `source_published_at` | Parsed RSS `pubDate`, if valid. Its meaning is not verified as the time the topic began trending. |
| `first_detected_at` | First time this monitor observed the country/topic row. |
| `last_detected_at` | Latest time this monitor observed the topic. |
| `is_active` | Set to true when the topic is observed. |
| `status` | `New` when first inserted into current state; `Continuing` on later upserts. |
| `source_url` | Feed item link or, if absent, the country feed URL. |
| `updated_at` | Time the current-state row was last written. |

Topic matching is country-scoped: the same title in two countries has separate
rows and IDs.

### Trend History

Append-only observations. A topic that appears in repeated successful runs
gets a new snapshot row for each run.

| Field | Meaning |
|---|---|
| `snapshot_id` | Unique ID for this observation row. |
| `trend_id` | Country-scoped monitor topic ID matching `Current Trends`. |
| `country_code` | Country code for this observation. |
| `country` | Display country name. |
| `topic` | Topic title at observation time. |
| `detected_at` | Time this run recorded the observation. |
| `traffic` | Traffic text from this observation. |
| `source_published_at` | Parsed source `pubDate`, if present and valid. |
| `run_id` | Groups snapshots and fetch logs from the same collection run. |

### Trend Events

Reserved for separate appearances, or episodes, of the same topic:

| Field | Intended meaning |
|---|---|
| `event_id` | Unique ID for an episode. |
| `trend_id` | Country-scoped topic ID. |
| `country_code` | Country code for the episode. |
| `country` | Display country name. |
| `topic` | Topic title. |
| `episode_started_at` | First observation in the episode. |
| `episode_last_seen_at` | Latest observation in the episode. |
| `episode_ended_at` | Time the episode is closed after the configured missing-observation threshold. |
| `episode_status` | Intended episode state, such as active or ended. |
| `consecutive_misses` | Consecutive successful complete feeds that omitted the topic. |

The current collector does not populate this lifecycle table yet.

### Fetch Logs

One row per country attempt:

| Field | Meaning |
|---|---|
| `run_id` | Groups country attempts from one all-country run. |
| `country_code` | Country code attempted. |
| `country` | Display country name. |
| `started_at` | Start time recorded for the request attempt. |
| `completed_at` | Time the attempt finished or failed. |
| `http_status` | HTTP response status when one was received; may be blank if failure happened before a response. |
| `records_received` | Parsed record count on success; set to zero in the failure log path. |
| `status` | `SUCCESS` or `FAILED`. |
| `error_message` | Error detail for a failed attempt; blank on success. |

## Timestamp and value interpretation

- `first_detected_at`, `last_detected_at`, `detected_at`, and log timestamps are
  system observation times stored as date/time values.
- `source_published_at` comes from the RSS item's `pubDate`; do not label it as
  Google's original trend start time.
- Apps Script is configured for the `America/New_York` time zone. Spreadsheet
  display formatting and locale may affect how date/time cells look.
- Traffic is source-reported approximate text. Do not derive exact search
  volume or growth percentages from it.

## Current limitations

- The project does not mark a topic inactive when it disappears from a later
  feed. `is_active` is set true on observation but is not reconciled to false.
  As a result, `Active Trends` and the 24-hour `New Trends` view can contain
  stale rows.
- `Trend Events` and separate episodes are not implemented.
- `status` is based on whether a row already exists in `Current Trends`; it
  does not reliably distinguish a topic that disappeared and later returned.
- `Dashboard` is a placeholder, and the 4-hour through 15-day filter options
  are not exposed as UI controls.
- The RSS feed is a public initial source, not a guaranteed official API.
  Feed fields and availability can change.

See [DATA_SOURCE.md](./DATA_SOURCE.md) for feed validation notes and
[TESTING.md](./TESTING.md) for local and manual verification scenarios.
