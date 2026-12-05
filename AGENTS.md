# Agent Instructions — Google Trends Monitor

These instructions apply to AI coding assistants and developers working in this repository.

## Project goal

Build a reliable Google Sheets-based monitor for Google Trends Trending Now topics in:
- USA (`US`)
- United Kingdom (`GB`)
- Canada (`CA`)
- Australia (`AU`)

The product must show two primary views:
1. **Newly Trending** — currently active topics first detected within the selected lookback window.
2. **Currently Trending** — topics present in the latest successful complete country feed.

Supporting classifications:
- Continuing: active now and observed in at least one earlier successful collection.
- Disappeared: previously active but absent from multiple consecutive successful complete collections.

Supported lookback windows: 4 hours, 24 hours, 48 hours, 7 days, and 15 days.

## Mandatory engineering rules

1. Inspect existing files before editing. Preserve working code and project structure unless a change is necessary.
2. Do not invent Google Trends API endpoints, RSS fields, traffic values, start times, or growth percentages.
3. Treat public Trending Now RSS as an initial source, not as the official restricted Google Trends API.
4. Keep source-reported timestamps separate from system-observed timestamps:
   - `google_started_at`: source timestamp, only when actually present and validated.
   - `first_detected_at`: first successful observation by this system.
   - `last_detected_at`: most recent successful observation.
5. Never mark topics disappeared after an HTTP error, invalid XML, empty/unparseable response, timeout, or partial collection.
6. A country failure must not stop collection for other countries.
7. Use a lock to prevent overlapping collection runs.
8. Prefer batch reads/writes to Google Sheets; avoid row-by-row calls in large loops.
9. Keep all dates as Date objects in Apps Script storage and use a consistent timezone for display.
10. Use deterministic, country-scoped topic identity. Do not merge the same title across countries.
11. Handle topics that disappear and return as separate trend episodes.
12. Make trigger installation idempotent; do not create duplicate scheduled triggers.
13. Log per-country success/failure, record counts, timestamps, and useful error details.
14. Do not store credentials, OAuth tokens, or private account data in source control.
15. Update README.md and tests whenever behavior or setup changes.

## Data-source validation gate

Before implementing further features:
- Request and inspect each country feed (`US`, `GB`, `CA`, `AU`).
- Confirm HTTP response status and content type.
- Inspect actual XML namespaces and item structure.
- Confirm whether traffic and publication dates are present and parseable.
- Test behavior for empty feeds, malformed XML, HTTP errors, and rate limiting.
- Record limitations in `docs/DATA_SOURCE.md`.

Do not enable scheduled collection until manual tests pass.

## Definition of done

A feature is complete only when:
- Code is implemented.
- Relevant test or verification steps are documented.
- Failure cases are handled.
- No unsupported data claims are displayed.
- README and data dictionary are updated where appropriate.

## Preferred implementation style

- Apps Script V8 JavaScript.
- Small modules with clear responsibilities.
- Explicit function names and comments for non-obvious logic.
- Defensive validation at external boundaries.
- No external dependencies unless justified.
- Keep MVP compatible with Google Apps Script quotas and execution limits.

## Before making a change

Tell the user:
- Which files will change.
- What behavior will change.
- How it will be tested.

After making a change, summarize:
- Files changed.
- Tests run and results.
- Remaining limitations or manual steps.
