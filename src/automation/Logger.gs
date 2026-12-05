const LoggerService = {
  writeFetchLog(entry) {
    const row = [[
      entry.runId,
      entry.country.code,
      entry.country.name,
      entry.startedAt,
      entry.completedAt,
      entry.httpStatus,
      entry.recordsReceived,
      entry.status,
      entry.errorMessage
    ]];
    SheetsService.appendRows(APP_CONFIG.SHEETS.LOGS, row);
  },

  info(scope, message) {
    console.log('[' + scope + '] ' + message);
  }
};

function logFetchFailure(countryCode, message) {
  LoggerService.info(countryCode, 'Fetch failed: ' + message);
}
