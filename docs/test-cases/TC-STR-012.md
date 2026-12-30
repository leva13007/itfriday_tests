# TC-STR-012: Topic filter shows only the streams of the chosen topic

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-026 |
| Priority | Medium |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- `/streams/` and `/en/streams/`, every topic

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Note the "Topic" column of the full table | A stream → topic map |
| 2 | Choose each topic | The table shows exactly the streams of that topic; the number on the chip equals the number of rows |
| 3 | Choose "All" | The full table is back |

## Postconditions

- None (read-only test).

## Notes

The expected result comes from the unfiltered table, so new streams and topics need no change in the test.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · 6 topics, UA and EN | — | automated |
