# Developer Instructions

## 1. Read these files first

Recommended reading order:
1. `README.md` — setup and project overview.
2. `AGENTS.md` — rules for AI coding assistants and contributors.
3. `docs/ARCHITECTURE.md` — system components and data flow.
4. `docs/DATA_DICTIONARY.md` — spreadsheet schema.
5. `docs/DATA_SOURCE.md` — feed assumptions and validation checklist.
6. `docs/TESTING.md` — manual and automated test scenarios.
7. `PROMPTS.md` — staged prompts for implementation.

## 2. Local setup

Install Node.js LTS, then:

```bash
npm install -g @google/clasp
clasp login
```

Create a standalone Apps Script project from the repository root:

```bash
clasp create --type standalone --title "Google Trends Monitor" --rootDir src
```

Push the source:

```bash
clasp push
```

Then in the Apps Script editor (**Project Settings** → **Script properties**), add `SPREADSHEET_ID` with your Google Sheet ID so it stays out of source control.

## 3. Safe first-run sequence

1. Create the Google spreadsheet manually.
2. Push the source (`clasp push`).
3. Set the `SPREADSHEET_ID` Script Property in Apps Script Project Settings.
4. Run `setupSpreadsheet`.
5. Run `testFetchUS`.
6. Inspect `Fetch Logs`, `Current Trends`, and `Trend History`.
7. Validate the other three countries.
8. Only then run `install15MinuteTrigger`.

Do not install the trigger before manual validation.

## 4. Development workflow

For each task:
1. Inspect relevant source and current Git status.
2. Make the smallest change that satisfies the task.
3. Add or update tests / test scenarios.
4. Run available local checks.
5. Explain any Apps Script editor steps that cannot be performed locally.
6. Update docs.

## 5. Deployment

Push changes:

```bash
clasp push
```

Open the Apps Script project:

```bash
clasp open-script
```

Run functions and review execution logs in the Apps Script editor.

## 6. Security

- Keep `.clasp.json` and `.clasprc.json` out of public repositories.
- Do not commit credentials, tokens, or spreadsheet data.
- Share the spreadsheet only with intended users.
- Use the least permissions needed.
