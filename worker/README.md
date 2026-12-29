# Blood Worker

Vercel root directory: worker. Linux x64, npm ci, npm test. Uses the pinned Blood Browser npm binary, independent of changes to the parent source tree.

Set WORKER_TOKEN to a random secret. Public HTTP and HTTPS URLs are accepted. Each request uses a temporary authenticated Blood Browser server with private networking disabled.

POST /api/render with a Bearer token and JSON.

    curl "$WORKER_URL/api/render" \
      -H "Authorization: Bearer $WORKER_TOKEN" \
      --json '{"url":"https://example.com","format":"scrape"}'

Use markdown (default), text, html, links, metadata, scrape (Markdown + text + HTML), screenshot (PNG base64), tables (Tablextract), audit (missing metadata), crawl (recursive same-origin links), or changes (pass previous equal to the last data.hash to compare visible text). Store hashes and schedule polling in your caller. Individual crawl failures appear in the results.

Only {"format":"search","query":"public query"} sends a query to api.context.dev. This external service has its own rate limits. Do not send sensitive queries.

[Repository inventory](SOURCES.md)

## Recursive crawl

Set WORKER_URL to your own HTTPS deployment and WORKER_TOKEN to its secret. From the repository root run `node tools/crawl.mjs https://www.iana.org/ > pages.jsonl`. Uses WORKER_TOKEN or the local user token. Each line contains a page or error. Stop with Ctrl+C. Dynamic calendars and query strings can create endless paths and incur usage charges.

API batches stop on time or response size. Pass returned pending URLs and already processed URL strings as seen with the same url and format to continue. The CLI handles this automatically and deduplicates results locally. Only links on the starting origin enter the queue. HTTP redirects may change origin, so start at the canonical URL. Respect site rules and rate limits.
