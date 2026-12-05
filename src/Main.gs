function setupSpreadsheet() {
  assertConfigured_();
  SheetsService.setup();
  LoggerService.info('SYSTEM', 'Spreadsheet tabs and headers initialized.');
}

function testFetchUS() {
  assertConfigured_();
  const country = APP_CONFIG.COUNTRIES.find(c => c.code === 'US');
  if (!country) throw new Error('US country configuration is missing.');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    throw new Error('Could not start the US test because another collection is active.');
  }

  const runId = Utilities.getUuid();
  const startedAt = new Date();
  try {
    const result = FeedFetcher.fetchCountry(country);
    TrendService.processCountryRecords(country, result.records, runId);
    LoggerService.writeFetchLog({
      runId,
      country,
      startedAt: result.startedAt,
      completedAt: new Date(),
      httpStatus: result.httpStatus,
      recordsReceived: result.records.length,
      status: 'SUCCESS',
      errorMessage: ''
    });
    LoggerService.info('US', 'Test fetch completed. Records: ' + result.records.length);
  } catch (error) {
    LoggerService.writeFetchLog({
      runId,
      country,
      startedAt,
      completedAt: new Date(),
      httpStatus: error && error.httpStatus ? error.httpStatus : '',
      recordsReceived: 0,
      status: 'FAILED',
      errorMessage: String(error && error.message ? error.message : error)
    });
    throw error;
  } finally {
    lock.releaseLock();
  }
}

function collectAllCountries() {
  assertConfigured_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    LoggerService.info('SYSTEM', 'Skipped run because another collection is active.');
    return;
  }

  const runId = Utilities.getUuid();
  try {
    APP_CONFIG.COUNTRIES.forEach(country => {
      const startedAt = new Date();
      try {
        const result = FeedFetcher.fetchCountry(country);
        TrendService.processCountryRecords(country, result.records, runId);
        LoggerService.writeFetchLog({
          runId,
          country,
          startedAt,
          completedAt: new Date(),
          httpStatus: result.httpStatus,
          recordsReceived: result.records.length,
          status: 'SUCCESS',
          errorMessage: ''
        });
      } catch (error) {
        LoggerService.writeFetchLog({
          runId,
          country,
          startedAt,
          completedAt: new Date(),
          httpStatus: error && error.httpStatus ? error.httpStatus : '',
          recordsReceived: 0,
          status: 'FAILED',
          errorMessage: String(error && error.message ? error.message : error)
        });
      }
    });
    ClassificationService.refreshViews();
  } finally {
    lock.releaseLock();
  }
}
