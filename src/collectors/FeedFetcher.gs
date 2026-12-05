const FeedFetcher = {
  fetchCountry(country) {
    const startedAt = new Date();
    const url = 'https://trends.google.com/trending/rss?geo=' +
      encodeURIComponent(country.code);

    const response = UrlFetchApp.fetch(url, {
      method: 'get',
      muteHttpExceptions: true,
      followRedirects: true,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; TrendsMonitor/0.1)' }
    });

    const status = response.getResponseCode();
    if (status < 200 || status >= 300) {
      const error = new Error('RSS request failed with HTTP ' + status);
      error.httpStatus = status;
      throw error;
    }

    const body = response.getContentText();
    if (!body || body.trim().length === 0) {
      const error = new Error('RSS response body was empty.');
      error.httpStatus = status;
      throw error;
    }

    let records;
    try {
      records = RSSParser.parse(body, country, url);
    } catch (error) {
      error.httpStatus = status;
      throw error;
    }
    if (!records.length) {
      const error = new Error(
        'Feed contained no parseable items; not treating this as disappearance.'
      );
      error.httpStatus = status;
      throw error;
    }

    return {
      startedAt,
      httpStatus: status,
      records,
      sourceUrl: url
    };
  }
};
