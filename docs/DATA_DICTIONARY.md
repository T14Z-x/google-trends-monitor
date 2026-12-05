# Data Dictionary

All timestamps should be stored as native Google Sheets date/time values where possible. Store country codes in ISO-style two-letter form used by the feed: US, GB, CA, AU.

## Current Trends

One row per country-scoped topic, representing latest known state.

| Field | Meaning |
|---|---|
| trend_id | Stable identifier for a topic within a country |
| country_code | US, GB, CA, AU |
| country | Display country name |
| topic | Source topic title |
| normalized_topic | Normalized title used for matching |
| traffic | Source-provided traffic estimate/range, if present |
| source_published_at | Feed item's `pubDate`, when present and parseable; not asserted to be the original trend start |
| first_detected_at | First successful observation by this system |
| last_detected_at | Latest successful observation |
| is_active | Whether present in the latest successful complete feed |
| status | New, Continuing, or other documented state |
| source_url | Source item URL or feed URL |
| updated_at | Last row update time |

## Trend History

Append-only observation history.

| Field | Meaning |
|---|---|
| snapshot_id | Unique ID for this observation |
| trend_id | Country-scoped topic identifier |
| country_code | Country |
| country | Display country name |
| topic | Topic title at observation time |
| detected_at | Time this system observed the topic |
| traffic | Traffic value/range at that observation |
| source_published_at | Feed item's `pubDate`, when present and parseable; not asserted to be the original trend start |
| run_id | Collection run identifier |

## Trend Events

One row per continuous trending episode.

| Field | Meaning |
|---|---|
| event_id | Unique episode ID |
| trend_id | Country-scoped topic identifier |
| country_code | Country |
| country | Display country name |
| topic | Topic title |
| episode_started_at | First observation in this episode |
| episode_last_seen_at | Latest observation in this episode |
| episode_ended_at | End time after disappearance threshold |
| episode_status | Active or Ended |
| consecutive_misses | Number of consecutive successful complete feeds missing this topic |

## Fetch Logs

One row per country fetch attempt.

| Field | Meaning |
|---|---|
| run_id | Shared collection run ID |
| country_code | Country |
| country | Display country name |
| started_at | Request start |
| completed_at | Request completion |
| http_status | HTTP response code, if received |
| records_received | Number of parsed topics |
| status | SUCCESS or FAILED |
| error_message | Error detail |

## Derived metrics

### Trend age

`now - first_detected_at`

Label this as monitoring age or time since first detected, not exact Google trend duration.

### New trend lookback

A topic qualifies for a selected period when:

`is_active == true AND first_detected_at >= now - selected_window`

### Growth percentage

Do not calculate growth percentage from traffic ranges or non-comparable snapshots. Only add it if the source provides comparable numeric measurements and the calculation method is documented.
