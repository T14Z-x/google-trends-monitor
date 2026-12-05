# Testing Plan

## Local automated checks

Run `npm test` from the project root. The Node.js built-in test runner checks collector behavior for successful responses, empty bodies, malformed XML, feeds with no parseable items, HTTP 429/503 responses, and source publication-date handling. Apps Script services and XML parsing are mocked, so these checks do not replace running `testFetchUS` in the Apps Script editor.

## Manual smoke tests

### Spreadsheet initialization

- Run `setupSpreadsheet`.
- Confirm all seven expected tabs exist.
- Confirm headers appear exactly once.
- Run it a second time and confirm it does not erase existing data.

### Feed validation

For each country (US, GB, CA, AU):
- Fetch the feed.
- Confirm HTTP status is successful.
- Confirm XML parses.
- Confirm at least one valid topic is extracted when the feed contains items.
- Confirm errors are logged for non-2xx responses and malformed XML.

### Failure isolation

- Simulate or cause one country request to fail.
- Confirm the other country fetches still run.
- Confirm failed country fetch is logged as FAILED.
- Confirm failure does not mark any topics disappeared.

### Deduplication

- Supply two records with the same normalized topic in one country/run.
- Confirm only one current-state record is created.
- Confirm identical titles in different countries remain separate.

### New vs active

- First successful observation: topic appears in Active and New (if within selected window).
- Second successful observation: topic remains Active and is classified as Continuing.
- Topic outside selected lookback: remains Active but is not New.

### Missing topic lifecycle

- Successful feed A contains topic X.
- Successful feed B omits X: increment miss count.
- Successful feed C omits X: increment miss count again.
- Only close episode after configured threshold.
- Failed feed between A and B must not increment miss count.
- If X returns after episode closure, create a new episode.

### Time-window boundaries

Test topics first detected:
- Just inside 4 hours.
- Just outside 4 hours.
- Just inside 24 hours.
- Just inside 48 hours.
- Just inside 7 days.
- Just inside 15 days.
- Older than 15 days.

### Scheduler

- Run trigger installation twice.
- Confirm only one trigger for `collectAllCountries` exists.
- Remove trigger and confirm it is gone.
- Confirm trigger timing is treated as approximate, not exact.

## Production checks

- Inspect Apps Script execution history.
- Review daily quotas and runtime.
- Verify spreadsheet size and write performance.
- Test recovery after partial failures.
- Confirm historical tabs are append-only.
- Confirm dashboard values match source rows.
