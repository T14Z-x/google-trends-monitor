const SheetsService = {
  spreadsheet_() {
    return SpreadsheetApp.openById(getSpreadsheetId_());
  },

  setup() {
    const ss = this.spreadsheet_();
    const allHeaders = Object.assign(
      {},
      APP_CONFIG.HEADERS,
      APP_CONFIG.DISPLAY_HEADERS
    );

    Object.keys(allHeaders).forEach(name => {
      let sheet = ss.getSheetByName(name);
      if (!sheet) sheet = ss.insertSheet(name);

      const headers = allHeaders[name];
      if (sheet.getLastRow() === 0) {
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        sheet.setFrozenRows(1);
        sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      }
    });
    return ss;
  },

  appendRows(sheetName, rows) {
    if (!rows || !rows.length) return;
    const sheet = this.spreadsheet_().getSheetByName(sheetName);
    if (!sheet) throw new Error('Missing sheet: ' + sheetName);
    const startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
  },

  readData(sheetName) {
    const sheet = this.spreadsheet_().getSheetByName(sheetName);
    if (!sheet || sheet.getLastRow() < 2) return [];
    return sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn())
      .getValues();
  },

  upsertCurrentTrends(countryCode, records, detectedAt) {
    const sheet = this.spreadsheet_().getSheetByName(APP_CONFIG.SHEETS.CURRENT);
    const values = this.readData(APP_CONFIG.SHEETS.CURRENT);
    const headers = APP_CONFIG.HEADERS[APP_CONFIG.SHEETS.CURRENT];
    const index = {};
    values.forEach((row, i) => {
      const key = row[1] + '|' + row[4];
      index[key] = { rowNumber: i + 2, row };
    });

    records.forEach(record => {
      const key = countryCode + '|' + record.normalizedTopic;
      const existing = index[key];
      const firstDetected = existing ? existing.row[7] : detectedAt;
      const row = [
        countryCode + '_' + Utilities.base64EncodeWebSafe(record.normalizedTopic).slice(0, 40),
        countryCode, record.country, record.topic, record.normalizedTopic,
        record.traffic, record.sourcePublishedAt || '',
        firstDetected, detectedAt, true,
        existing ? 'Continuing' : 'New',
        record.sourceUrl, detectedAt
      ];

      if (existing) {
        sheet.getRange(existing.rowNumber, 1, 1, headers.length).setValues([row]);
      } else {
        this.appendRows(APP_CONFIG.SHEETS.CURRENT, [row]);
      }
    });
  }
};
