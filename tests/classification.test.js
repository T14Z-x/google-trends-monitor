const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const configSource = fs.readFileSync(
  path.join(__dirname, '../src/Config.gs'),
  'utf8'
);
const historySource = fs.readFileSync(
  path.join(__dirname, '../src/services/HistoryService.gs'),
  'utf8'
);
const classificationSource = fs.readFileSync(
  path.join(__dirname, '../src/services/ClassificationService.gs'),
  'utf8'
);

function createMockSheet(initialRows = []) {
  const grid = initialRows.map(row => row.slice());
  return {
    grid,
    frozenRows: 0,
    getLastRow: () => grid.length,
    getLastColumn: () => (grid.length ? Math.max(...grid.map(r => r.length)) : 0),
    setFrozenRows: n => {
      this.frozenRows = n;
    },
    getRange: (startRow, startCol, numRows, numCols) => ({
      setValues: values => {
        for (let r = 0; r < values.length; r++) {
          const rowIndex = startRow - 1 + r;
          while (grid.length <= rowIndex) grid.push([]);
          for (let c = 0; c < values[r].length; c++) {
            grid[rowIndex][startCol - 1 + c] = values[r][c];
          }
        }
      },
      clearContent: () => {
        grid.splice(startRow - 1, numRows);
      },
      setFontWeight: () => {}
    })
  };
}

function createHarness(currentRows, existingSheets = {}) {
  const sheets = Object.assign({}, existingSheets);
  const spreadsheet = {
    getSheetByName: name => sheets[name] || null,
    insertSheet: name => {
      sheets[name] = createMockSheet();
      return sheets[name];
    }
  };

  const context = {
    Date,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: key => (key === 'SPREADSHEET_ID' ? 'sheet-123' : null)
      })
    },
    SpreadsheetApp: {
      openById: id => {
        assert.equal(id, 'sheet-123');
        return spreadsheet;
      }
    },
    SheetsService: {
      readData: () => currentRows
    }
  };

  vm.runInNewContext(
    configSource +
      '\n' +
      historySource +
      '\n' +
      classificationSource +
      '\nthis.APP_CONFIG = APP_CONFIG;\nthis.ClassificationService = ClassificationService;',
    context
  );
  return { context, sheets };
}

test('refreshViews populates country tabs separately and sorts newest first', () => {
  const now = Date.now();
  const older = new Date(now - 3 * 3600000);
  const newer = new Date(now - 1 * 3600000);
  const twoDaysAgo = new Date(now - 48 * 3600000);

  const currentRows = [
    ['US_1', 'US', 'USA', 'US Older', 'us older', '200+', '', older, older, true, 'Continuing', 'https://example.com/1', older],
    ['US_2', 'US', 'USA', 'US Newer', 'us newer', '500+', '', newer, newer, true, 'New', 'https://example.com/2', newer],
    ['GB_1', 'GB', 'UK', 'UK Active', 'uk active', '100+', '', twoDaysAgo, newer, true, 'Continuing', 'https://example.com/3', newer],
    ['CA_1', 'CA', 'Canada', 'CA Inactive', 'ca inactive', '100+', '', newer, newer, false, 'Disappeared', 'https://example.com/4', newer]
  ];

  // Pre-seed Canada tab with stale row to verify it clears when 0 active rows exist.
  const { context, sheets } = createHarness(currentRows, {
    Canada: createMockSheet([
      ['Topic', 'Traffic', 'First Detected', 'Last Detected', 'Trend Age', 'Status', 'Source URL'],
      ['Old Topic', '100+', older, older, '3 hours', 'New', 'https://example.com/old']
    ])
  });

  context.ClassificationService.refreshViews();

  // Active Trends gets all 3 active rows; New Trends gets only rows first detected within 24h (2 US rows).
  assert.equal(sheets['Active Trends'].grid.length, 4);
  assert.equal(sheets['New Trends'].grid.length, 3);

  // Country tabs are auto-created with headers and isolated by country_code.
  const expectedCountryHeaders = [
    'Topic', 'Traffic', 'First Detected', 'Last Detected',
    'Trend Age', 'Status', 'Source URL'
  ];
  assert.deepEqual(sheets['USA'].grid[0], expectedCountryHeaders);
  assert.equal(sheets['USA'].grid.length, 3);
  assert.equal(sheets['USA'].grid[1][0], 'US Newer');
  assert.equal(sheets['USA'].grid[2][0], 'US Older');

  assert.equal(sheets['UK'].grid.length, 2);
  assert.equal(sheets['UK'].grid[1][0], 'UK Active');
  assert.equal(sheets['UK'].grid[1][4], '2 days');

  // Canada had only an inactive row, so stale row was cleared and only header remains.
  assert.equal(sheets['Canada'].grid.length, 1);

  // Australia tab is created with header only when no active AU rows exist.
  assert.equal(sheets['Australia'].grid.length, 1);
  assert.deepEqual(sheets['Australia'].grid[0], expectedCountryHeaders);
});
