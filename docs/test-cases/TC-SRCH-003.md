# TC-SRCH-003: Search says when nothing is found

| Field | Value |
|---|---|
| Module | SRCH |
| Requirement | REQ-024 |
| Priority | Low |
| Type | Functional |
| Automation | automated ([`tests/search.spec.ts`](../../tests/search.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- "qqzzxx"

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Search for the text on `/` | "Нічого не знайдено за запитом", no results |
| 2 | Repeat on `/en/` | "No results for", no results |

## Postconditions

- None (read-only test).

## Notes

The texts are in the language of the page (see BUG-002).

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · UA and EN | — | automated |
