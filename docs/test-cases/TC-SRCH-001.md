# TC-SRCH-001: Search finds pages by title

| Field | Value |
|---|---|
| Module | SRCH |
| Requirement | REQ-024 |
| Priority | Medium |
| Type | Functional |
| Automation | automated ([`tests/search.spec.ts`](../../tests/search.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- UA: "Web Push API", "Каюнко", "Temporal"
- EN: "Web Push API", "Kaiunko", "Temporal"

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open the home page, open the search and type each query | The results include the post, the speaker and stream #028, in the language of the page |
| 2 | Follow the result for stream #028 | The stream page opens |

## Postconditions

- None (read-only test).

## Notes

The search runs in the browser, on an index built together with the site.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · UA and EN | — | automated |
