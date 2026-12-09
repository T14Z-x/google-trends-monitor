# Google Trends Monitor

Starter project for an automated Google Trends monitoring spreadsheet covering:

- USA (`US`)
- United Kingdom (`GB`)
- Canada (`CA`)
- Australia (`AU`)

The intended views are **New Trends** and **Active Trends**, with historical snapshots used to calculate first-detected time and trend episodes.

## Important data-source note

This starter uses the public Google Trends Trending Now RSS feed as an initial data source:

`https://trends.google.com/trending/rss?geo=US`

This is **not** the restricted official Google Trends API. Feed availability, country coverage, XML fields, traffic estimates, and update behavior can change. Validate the feed before relying on it operationally. RSS does not guarantee exact original trend-start times or all metrics a dashboard might want.

The system records:
- `first_detected_at`: first time this collector observed the topic
- `last_detected_at`: most recent successful observation
- `source_published_at`: source `pubDate`, when present and parseable; its meaning is not confirmed as the original trend start

Do not label `first_detected_at` or `source_published_at` as Google's original start time.


## Contributor and AI-assistant guidance

Before making code changes, read:
- `AGENTS.md` — persistent rules for coding assistants.
- `INSTRUCTIONS.md` — developer workflow and safe deployment sequence.
- `docs/ARCHITECTURE.md` — component boundaries and data flow.
- `docs/PROJECT_GUIDE.md` — how the collector works and what each spreadsheet tab and field means.
- `docs/DATA_DICTIONARY.md` — spreadsheet fields and timestamp semantics.
- `docs/DATA_SOURCE.md` — RSS assumptions and validation requirements.
- `docs/TESTING.md` — verification scenarios.
- `PROMPTS.md` — staged implementation prompts.

There is no special runtime requirement for a `skills.md` file. `AGENTS.md` and the docs above provide the practical project context that an AI coding assistant needs.

## Stack

- Google Apps Script (JavaScript V8): scheduled collector and processing
- Google Sheets: storage and dashboard
- `clasp`: local development and deployment from VS Code

No separate Node/Python backend is needed for this MVP.

## Project structure

```text
google-trends-monitor/
├── README.md
├── PROMPTS.md
├── .gitignore
├── package.json
└── src/
    ├── appsscript.json
    ├── Config.gs
    ├── Main.gs
    ├── collectors/
    │   ├── FeedFetcher.gs
    │   └── RSSParser.gs
    ├── services/
    │   ├── SheetsService.gs
    │   ├── TrendService.gs
    │   ├── HistoryService.gs
    │   └── ClassificationService.gs
    └── automation/
        ├── Scheduler.gs
        └── Logger.gs
```

## Start here in VS Code

Run the local collector/parser checks after installing dependencies:

```bash
npm test
```

These tests use local Apps Script API mocks; they do not replace the live-feed and Apps Script editor checks below.

### 1. Install Node.js

Install the current LTS version from https://nodejs.org/.

### 2. Install clasp

Open the VS Code terminal in this project folder:

```bash
npm install -g @google/clasp
clasp login
clasp --version
```

Sign in with the Google account that should own the Apps Script project and spreadsheet.

### 3. Create the Apps Script project

From the project root:

```bash
clasp create --type standalone --title "Google Trends Monitor" --rootDir src
```

This creates `.clasp.json` in the project root. Keep it private because it contains the Apps Script project ID. It is excluded by `.gitignore`.

If the command says the project already exists, do not run it again. Check `.clasp.json`.

### 4. Create the Google Sheet

Create a blank Google spreadsheet named **Google Trends Monitor**.

Copy the spreadsheet ID from its URL:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
```

### 5. Push the code to Apps Script

```bash
clasp push
```

If asked whether to overwrite the remote manifest, inspect the prompt and confirm only if this is the new project you just created.

### 6. Configure Script Properties and run setup

Open https://script.google.com/, select the **Google Trends Monitor** project, then:

1. Open **Project Settings** → **Script properties** → **Add script property**.
2. Set Property to `SPREADSHEET_ID` and Value to your spreadsheet ID, then save. (Keeping the ID in Script Properties avoids committing it to GitHub.)
3. Return to **Editor**, choose `setupSpreadsheet` from the function selector, and click **Run**.

Authorize the requested Google Sheets and external-request permissions.

This creates the spreadsheet tabs and headers.

### 7. Test one country

Run `testFetchUS` from the Apps Script editor.

Then inspect:
- `Fetch Logs` for request status and errors
- `Current Trends` for the latest topic records
- `Trend History` for observed snapshots

If the feed is unavailable or returns unexpected XML, stop and validate the data source before setting up automation.

### 8. Install the 15-minute trigger

Only after the manual test succeeds, run `install15MinuteTrigger` once.

Apps Script time-driven triggers are approximate; they are not guaranteed to execute at an exact minute. Monitor execution history and quotas.

## Sheet tabs

The setup function creates:

1. `Dashboard` — placeholder for summary and filters
2. `New Trends` — topics first detected within the selected window
3. `Active Trends` — topics present in the latest successful feed
4. `USA`, `UK`, `Canada`, `Australia` — per-country active trend tabs sorted by most recent detection
5. `Current Trends` — latest known state, one row per country/topic
6. `Trend History` — append-only observations
7. `Trend Events` — episodes and disappearance tracking
8. `Fetch Logs` — per-country collection status

## Classification semantics

- **Newly trending**: currently active and first detected within the selected lookback window.
- **Currently trending**: present in the latest successful complete feed for that country.
- **Continuing**: active and previously observed before the latest collection.
- **Disappeared**: absent from a successful complete feed; production logic should require multiple consecutive successful misses before ending an episode.

The initial scaffold records snapshots and current state. It deliberately leaves robust episode closing, missed-run reconciliation, and dashboard formulas as explicit next implementation tasks rather than pretending those are already production-ready.

## Time filters

The supported lookback values are:
- 4 hours
- 24 hours
- 48 hours
- 7 days
- 15 days

These filters apply to **first detected time** for the New Trends view. The Active Trends view includes all topics present in the latest successful feed, regardless of age.

## Recommended development sequence

1. Validate the RSS feed for all four country codes.
2. Confirm actual XML fields and whether traffic/start time are present.
3. Test spreadsheet setup.
4. Test one-country collection.
5. Test all-country collection.
6. Add robust deduplication and episode handling.
7. Build dashboard formulas and filters.
8. Add monitoring, retry/backoff, and quota handling.
9. Enable the scheduled trigger.

## Operational cautions

- Do not interpret an empty or failed feed response as "all topics disappeared."
- A topic title is not always a globally unique identity. The MVP key uses country + normalized title; improve this if the feed exposes a stable topic ID.
- RSS traffic values are estimates/ranges, not exact search volume.
- Do not claim search growth percentages unless you have comparable historical measurements.
- A 15-day history only exists after the system has collected data for 15 days. It cannot reconstruct missing past snapshots.
- Review Google's terms and applicable usage requirements before deploying this for commercial or high-volume use.
