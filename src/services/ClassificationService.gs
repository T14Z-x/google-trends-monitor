const ClassificationService = {
  PERIODS_HOURS: {
    '4 hours': 4,
    '24 hours': 24,
    '48 hours': 48,
    '7 days': 168,
    '15 days': 360
  },

  refreshViews() {
    const current = SheetsService.readData(APP_CONFIG.SHEETS.CURRENT);
    const now = new Date();
    const active = current.filter(row => row[9] === true);
    const ss = SpreadsheetApp.openById(getSpreadsheetId_());

    const activeRows = active.map(row => [
      row[2], row[3], row[5], row[7], row[8], row[10], row[11]
    ]);
    this.replaceDisplayRows_(APP_CONFIG.SHEETS.ACTIVE_TRENDS, activeRows, ss);

    // Default new-trend view uses the 24-hour window.
    const cutoff = HistoryService.getLookbackDate(24);
    const newRows = active
      .filter(row => row[7] instanceof Date && row[7] >= cutoff)
      .map(row => [row[2], row[3], row[5], row[7], row[8],
        this.ageLabel_(row[7], now), row[11]]);
    this.replaceDisplayRows_(APP_CONFIG.SHEETS.NEW_TRENDS, newRows, ss);

    this.refreshCountryViews_(active, now, ss);
  },

  refreshCountryViews_(activeRows, now, ss) {
    const countrySheets = APP_CONFIG.COUNTRY_SHEETS || {};
    APP_CONFIG.COUNTRIES.forEach(country => {
      const sheetName = countrySheets[country.code] || country.name;
      const rows = activeRows
        .filter(row => row[1] === country.code)
        .sort((a, b) => this.dateTime_(b[8]) - this.dateTime_(a[8]))
        .map(row => [
          row[3],
          row[5],
          row[7],
          row[8],
          this.ageLabel_(row[7], now),
          row[10],
          row[11]
        ]);
      this.replaceDisplayRows_(sheetName, rows, ss);
    });
  },

  replaceDisplayRows_(sheetName, rows, spreadsheet) {
    const ss = spreadsheet || SpreadsheetApp.openById(getSpreadsheetId_());
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    const headers = APP_CONFIG.DISPLAY_HEADERS && APP_CONFIG.DISPLAY_HEADERS[sheetName];
    if (headers && sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }

    if (sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn())
        .clearContent();
    }
    if (rows.length) {
      sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
    }
  },

  dateTime_(value) {
    return value instanceof Date && !isNaN(value.getTime()) ? value.getTime() : 0;
  },

  ageLabel_(date, now) {
    if (!(date instanceof Date) || isNaN(date.getTime())) return '';
    const hours = Math.max(0, Math.floor((now - date) / 3600000));
    if (hours < 24) return hours + ' hours';
    return Math.floor(hours / 24) + ' days';
  }
};
