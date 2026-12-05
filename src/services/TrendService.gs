const TrendService = {
  processCountryRecords(country, records, runId) {
    if (!records || !records.length) {
      throw new Error('Refusing to process an empty feed as a successful observation.');
    }

    const detectedAt = new Date();
    const unique = {};
    records.forEach(record => {
      const key = record.normalizedTopic;
      if (key && !unique[key]) unique[key] = record;
    });
    const deduped = Object.keys(unique).map(key => unique[key]);

    const currentRows = deduped.map(record => {
      const trendId = country.code + '_' +
        Utilities.base64EncodeWebSafe(record.normalizedTopic).slice(0, 40);
      return [
        Utilities.getUuid(), trendId, country.code, country.name,
        record.topic, detectedAt, record.traffic,
        record.sourcePublishedAt || '', runId
      ];
    });

    SheetsService.appendRows(APP_CONFIG.SHEETS.HISTORY, currentRows);
    SheetsService.upsertCurrentTrends(country.code, deduped, detectedAt);
  }
};
