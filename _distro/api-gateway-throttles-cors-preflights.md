# Distribution Template: API Gateway throttles CORS preflights

**Source**: 2026-12-03-api-gateway-throttles-cors-preflights.md
**Words**: ~280 | **Code blocks**: 0 | **Tone**: short debugging note
**Original research**: No (observed in our own e2e runs)
**Priority**: high
**Status**: Ready for review

## Hacker News

HN: skip. The post is a short single finding; it fits better as a Reddit text post.

## Reddit

### r/aws

**Text post:**

Title: Stage throttling on API Gateway counts CORS preflights too

An e2e test failed on a settings page: no "Saved" confirmation, the field empty after reload, then a click timeout on a disabled Save button. The day's code changes had touched that page, so the change looked guilty.

The access logs showed the request never reached the backend. API Gateway answered 429 to the OPTIONS preflight, with routeKey "-" and no integration. The stage throttle (50 requests per second, burst 100) was already spent.

The scenario before it opened a screen that fired 124 parallel GET requests to a list endpoint, and each one needed its own preflight. Stage throttling counts the preflights as well, so a fan-out of N requests can cost 2N against the limit.

Run alone, the failing scenario passed 9 out of 9. Earlier runs already had the same bursts and preflight 429s; that day one landed on a Save.

When an e2e failure sits next to code you just changed, the access log fields status, routeKey and integration tell you whether the request arrived at all. The fix belongs in the client: cap the concurrency or read once. Raising the gateway limit only moves the budget.

### r/webdev

**Text post:**

Title: A 429 on the CORS preflight shows up as a broken button

The browser sends an OPTIONS preflight before a cross-origin request with custom headers. If the gateway throttles that preflight, the app never gets a status it can show. Our e2e test saw a Save button that stayed disabled and a field that came back empty after reload.

The cause was a screen opened earlier in the run that fired 124 parallel GETs to one list endpoint. With the preflights that was about 250 requests in the same second against a limit of 50 per second, burst 100. The next request to arrive, a Save, got the 429.

The test passed 9 out of 9 when run alone. Reading the gateway access logs before the diff found it: the OPTIONS call had no route and no integration.

The fix belongs in the client: cap the number of parallel requests, or load the list once.

## LinkedIn

**Post:**

An e2e test failed on a page we had just changed, so everyone looked at the change. The gateway access logs showed the request never reached the backend: API Gateway had answered 429 to the CORS preflight.

A screen opened earlier in the run fired 124 parallel requests, plus 124 preflights. Stage throttling counts both, so a fan-out of N requests can cost 2N. The 429 then lands on whatever runs next, and that test looks broken.

Run alone, the test passed 9 out of 9. Read the access logs before the diff: status, routeKey and integration show whether the request ever arrived.

#AWS #APIGateway #CORS #Testing

**First comment**: "[link]"

## Contextual Notes

- Side-project post, no employer context.
- The only post of this batch that also fits a general web audience.
