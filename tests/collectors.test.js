const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const fetcherSource = fs.readFileSync(
  path.join(__dirname, '../src/collectors/FeedFetcher.gs'),
  'utf8'
);
const parserSource = fs.readFileSync(
  path.join(__dirname, '../src/collectors/RSSParser.gs'),
  'utf8'
);

function fetcherContext(body, status = 200, parser = { parse: () => [{ topic: 'topic' }] }) {
  const context = {
    UrlFetchApp: {
      fetch: () => ({
        getResponseCode: () => status,
        getContentText: () => body
      })
    },
    RSSParser: parser,
    encodeURIComponent
  };
  vm.runInNewContext(fetcherSource + '\nthis.FeedFetcher = FeedFetcher;', context);
  return context;
}

function element(name, text = '', children = []) {
  return {
    getName: () => name,
    getText: () => text,
    getChildren: () => children,
    getChild: childName => children.find(child => child.getName() === childName) || null
  };
}

function parseFixture(pubDate) {
  const item = element('item', '', [
    element('title', '  A Topic!  '),
    element('approx_traffic', '200+'),
    element('pubDate', pubDate),
    element('link', 'https://trends.google.com/trending/rss?geo=US')
  ]);
  const root = element('rss', '', [element('channel', '', [item])]);
  const context = {
    XmlService: {
      parse: () => ({ getRootElement: () => root })
    }
  };
  vm.runInNewContext(parserSource + '\nthis.RSSParser = RSSParser;', context);
  return context.RSSParser.parse(
    '<rss/>',
    { code: 'US', name: 'USA' },
    'https://trends.google.com/trending/rss?geo=US'
  )[0];
}

test('fetcher returns parsed records for a successful non-empty response', () => {
  const context = fetcherContext('<rss/>');
  const result = context.FeedFetcher.fetchCountry({ code: 'US' });

  assert.equal(result.httpStatus, 200);
  assert.equal(result.records.length, 1);
});

for (const [label, body, status, parser] of [
  ['empty body', '', 200, undefined],
  ['malformed XML', 'malformed', 200, { parse: () => { throw new Error('Malformed XML'); } }],
  ['no parseable items', 'no-items', 200, { parse: () => [] }],
  ['HTTP 429', 'rate limited', 429, undefined],
  ['HTTP 503', 'unavailable', 503, undefined]
]) {
  test(`fetcher rejects ${label} and retains HTTP status`, () => {
    const context = fetcherContext(body, status, parser);

    assert.throws(
      () => context.FeedFetcher.fetchCountry({ code: 'US' }),
      error => error.httpStatus === status
    );
  });
}

test('parser keeps traffic text and treats pubDate as source publication time', () => {
  const record = parseFixture('Sat, 5 Dec 2026 01:50:00 -0800');

  assert.equal(record.normalizedTopic, 'a topic');
  assert.equal(record.traffic, '200+');
  assert.equal(record.sourcePublishedAt.getTime(), Date.parse('Sat, 5 Dec 2026 01:50:00 -0800'));
  assert.equal('googleStartedAt' in record, false);
});

test('parser omits an invalid source publication date', () => {
  const record = parseFixture('not a date');

  assert.equal(record.sourcePublishedAt, null);
});
