# Implementation prompts for working with an AI coding assistant

Use these prompts one at a time in VS Code or ChatGPT. Give the assistant the project files and ask it to inspect the existing code before changing anything.

## Prompt 1 — Audit the feed before coding further

> Inspect this Google Apps Script project. Do not implement the dashboard yet. Validate the Google Trends Trending Now RSS feed assumptions for US, GB, CA, and AU. Explain the XML structure expected by the parser, identify namespace handling issues, and propose a safe validation function. Do not invent fields that are not present in the feed. Preserve the current project structure.

## Prompt 2 — Complete reliable collection

> Implement the RSS collection pipeline for all four countries. Preserve the current spreadsheet schema. Requirements: one country failing must not stop the others; log HTTP status and errors; never interpret a failed or incomplete fetch as an empty successful feed; normalize topic names consistently; batch spreadsheet writes where possible; prevent duplicate snapshots within the same run; and use LockService to prevent overlapping executions. Include a manual test function and explain how to verify results.

## Prompt 3 — Implement trend event lifecycle

> Implement robust trend episode tracking. A topic is newly trending when it is active in the latest successful feed and its first_detected_at is within the selected lookback window. A topic is currently trending when present in the latest successful complete feed. A continuing topic was seen in an earlier successful collection and remains active. Do not mark a topic disappeared after a failed fetch. Require two or three consecutive successful missing observations before closing an episode. Handle a topic disappearing and later returning as a new episode. Add tests or test fixtures for these cases.

## Prompt 4 — Build dashboard and filters

> Build the Google Sheets dashboard and user-facing tabs. Provide a country selector for All, USA, UK, Canada, and Australia, plus time filters of 4 hours, 24 hours, 48 hours, 7 days, and 15 days. Show Newly Trending and Currently Trending as separate views. The New view filters by first_detected_at; the Active view shows all currently active topics. Use only fields actually collected from the source. Label source timestamps and system-detected timestamps distinctly.

## Prompt 5 — Production readiness review

> Review this Apps Script project for production readiness. Check Apps Script quotas, trigger behavior, runtime limits, locking, partial failures, duplicate handling, data volume, batch operations, logging, and spreadsheet formula performance. Identify concrete risks and fix them without adding an external backend. Do not claim exact execution times or guaranteed feed availability.

## Prompt 6 — Documentation

> Update README.md with exact setup, deployment, authorization, testing, trigger installation, troubleshooting, and operational limitations. Keep the instructions accurate for clasp and Google Apps Script. Do not claim a feature is implemented unless it exists in the code.
