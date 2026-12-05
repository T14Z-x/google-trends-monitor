# System Architecture

## Overview

The MVP uses Google Apps Script as its backend runtime and Google Sheets as its persistence and presentation layer.

```text
Google Trends Trending Now RSS
             |
             v
     Country Feed Fetcher
       US / GB / CA / AU
             |
             v
       RSS XML Parser
             |
             v
    Validation + Normalization
             |
             v
     Country-scoped identity
             |
       +-----+------+
       |            |
       v            v
 Current state   Snapshot history
       |            |
       +-----+------+
             |
             v
       Classification
             |
       +-----+----------------+
       |          |           |
       v          v           v
   New Trends  Active Trends  Trend Events
             |
             v
       Google Sheets
```

## Components

### FeedFetcher

Responsibilities:
- Build country-specific feed URL.
- Fetch RSS over HTTPS.
- Validate HTTP status and response body.
- Return raw feed content and request metadata.
- Throw on failures; never convert failures to empty successful feeds.

### RSSParser

Responsibilities:
- Parse RSS XML.
- Extract only fields actually present.
- Handle XML namespaces if the real feed uses them.
- Normalize topic title.
- Preserve raw/source values where useful.

### TrendService

Responsibilities:
- Deduplicate records within a country/run.
- Generate stable country-scoped topic keys.
- Append historical observations.
- Update latest topic state.

### HistoryService

Responsibilities:
- Query historical observations.
- Calculate first observed and last observed times.
- Support lookback windows.
- Provide inputs to episode lifecycle logic.

### ClassificationService

Responsibilities:
- Build New Trends view.
- Build Currently Trending view.
- Identify continuing observations.
- Reconcile missing topics only after a successful complete feed.
- Require multiple successful misses before closing an episode.

### SheetsService

Responsibilities:
- Create tabs and headers.
- Read/write data in batches.
- Avoid destructive changes to historical sheets.
- Keep column order consistent with the data dictionary.

### Scheduler

Responsibilities:
- Install one 15-minute time-driven trigger.
- Avoid duplicate triggers.
- Provide a function to remove the trigger.
- Record trigger/collection execution status.

## Classification definitions

### Newly Trending

A topic is newly trending when:
- It is present in the latest successful complete feed for its country; and
- Its `first_detected_at` falls within the selected lookback window.

### Currently Trending

A topic is currently trending when it is present in the latest successful complete feed for its country.

### Continuing

A topic is continuing when it is active in the latest successful feed and had been observed in an earlier successful collection.

### Disappeared

A topic becomes a disappearance candidate when absent from a successful complete feed. Close its episode only after the configured consecutive successful-miss threshold. Failed or incomplete collections must not increment the miss count.

## Reliability principles

- Per-country failure isolation.
- LockService for concurrent execution control.
- Idempotent trigger setup.
- Batch spreadsheet I/O.
- Append-only historical snapshots.
- Explicit fetch logs.
- No inferred source metrics.
- Retry/backoff should be bounded and quota-aware.

## Known MVP limitation

The initial scaffold is not yet a complete event lifecycle implementation. It needs reconciliation logic, multiple-miss episode closure, robust batch upserts, and dashboard controls before production use.
