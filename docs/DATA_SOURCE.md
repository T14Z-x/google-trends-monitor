# Data Source Notes and Validation

## Initial source

The project starts with the public Google Trends Trending Now RSS URL pattern:

- USA: `https://trends.google.com/trending/rss?geo=US`
- UK: `https://trends.google.com/trending/rss?geo=GB`
- Canada: `https://trends.google.com/trending/rss?geo=CA`
- Australia: `https://trends.google.com/trending/rss?geo=AU`

This is a public feed approach, not the restricted official Google Trends API.

## Do not assume

Do not assume the feed always provides:
- Exact original trend start time.
- Numeric search volume.
- Numeric growth percentage.
- Every related query or news item.
- A stable topic ID.
- Complete historical data for the previous 15 days.

Inspect actual responses and parse only confirmed fields.

## Validation checklist

For each country:

- [ ] Request returns HTTP 2xx.
- [ ] Response content is non-empty.
- [ ] Response parses as valid RSS/XML.
- [ ] Expected channel and item elements exist.
- [ ] Topic titles are present.
- [ ] Publication date behavior is understood.
- [ ] Traffic field presence and format are understood.
- [ ] Item link behavior is understood.
- [ ] Repeated requests behave consistently.
- [ ] Error responses are handled without marking topics disappeared.

## Timestamp semantics

Keep these separate:

- Source publication/start timestamp: a value provided by the feed. Its exact meaning must be verified.
- First detected timestamp: the first time this project successfully observed the topic.
- Last detected timestamp: the latest successful observation.

If the feed's date field represents item publication time rather than exact trend start time, label it accordingly in the UI.

## Operational policy

A fetch is a successful complete observation only after HTTP validation, XML parsing, and structural validation. An empty result should be treated as suspicious until the feed contract is understood. Failed or incomplete observations must not cause topic disappearance events.

## Further validation

Before production, verify current Google Trends terms and usage expectations, feed availability, country coverage, and rate limits. The project must not present the public feed as a guaranteed official API service.

## Feed inspection (2026-12-05)

Manual requests to the four URLs above returned HTTP 200 with `Content-Type: text/xml; charset=utf-8`. Each response parsed as RSS (`<rss><channel>...`) and contained 10 `<item>` elements at the time checked. The channel also contained a namespaced Atom `link`; item-level namespaced Google Trends fields used the namespace URI `https://trends.google.com/trending/rss`.

Observed item fields included:

- `title`: topic text.
- `pubDate`: RFC-style date text with an explicit timezone offset; the sampled values parsed as dates.
- `approx_traffic`: namespaced text such as `100+`, `200+`, or `500+`; keep it as source text, not an exact numeric count.
- `link`: the feed URL in the sampled items, not a distinct topic URL.
- Namespaced `picture`, `picture_source`, and `news_item` fields.
- `description` was empty in sampled items.

The feed's `pubDate` is recorded as `source_published_at`. Its meaning is not verified as the original time a topic began trending, so it must not populate or be labeled `google_started_at`. System observation timestamps remain separate.

The live check confirms successful non-empty responses only for this check time. Empty bodies, non-2xx responses (including rate limiting), malformed XML, and responses with no parseable topic items must fail collection; they must not be interpreted as a complete empty feed or mark trends disappeared. These failure cases were not induced against Google's service during the live inspection.

The local `npm test` suite exercises these collector failure paths with mocked responses, including HTTP 429 and 503. It does not send intentional malformed or rate-limited requests to Google.
