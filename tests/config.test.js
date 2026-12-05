const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const configSource = fs.readFileSync(
  path.join(__dirname, '../src/Config.gs'),
  'utf8'
);

function loadConfig(propertyValue) {
  const context = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: key => (key === 'SPREADSHEET_ID' ? propertyValue : null)
      })
    }
  };
  vm.runInNewContext(
    configSource +
      '\nthis.APP_CONFIG = APP_CONFIG;\nthis.getSpreadsheetId_ = getSpreadsheetId_;\nthis.assertConfigured_ = assertConfigured_;',
    context
  );
  return context;
}

test('config has no hardcoded spreadsheet ID in source', () => {
  const context = loadConfig('');
  assert.equal(context.APP_CONFIG.SPREADSHEET_ID, '');
});

test('getSpreadsheetId_ reads and trims SPREADSHEET_ID from Script Properties', () => {
  const context = loadConfig('  test-sheet-id-123  ');
  assert.equal(context.getSpreadsheetId_(), 'test-sheet-id-123');
  assert.equal(context.assertConfigured_(), 'test-sheet-id-123');
});

test('assertConfigured_ throws when SPREADSHEET_ID Script Property is missing or blank', () => {
  for (const blank of [null, undefined, '', '   ']) {
    const context = loadConfig(blank);
    assert.throws(
      () => context.assertConfigured_(),
      /Missing SPREADSHEET_ID/
    );
  }
});
