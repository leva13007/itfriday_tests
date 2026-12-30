# TC-STR-013: Next stream card shows the right state

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-022 |
| Priority | High |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- Card on `/`, `/schedule` and their EN versions
- Browser dates: 2026-12-24 (stream #033 is announced), 2026-12-25 19:30 London (on air), 2030-01-05 (nothing announced)

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open the pages the day before an announced stream | Date, time in London and Kyiv, title, "add to calendar" with the right start time |
| 2 | Open them during the stream | "Live now" and a link to the broadcast, no calendar button |
| 3 | Open them when no stream is announced | The next Friday with the time, and a link to Telegram; no calendar button |

## Postconditions

- None (read-only test).

## Notes

The card works out its state from the visitor's clock, so the test sets the browser date. The third date is far in the future to keep real announcements out of the way.

TC-STR-007 checks the link to the stream page.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · 3 states × 4 pages | — | automated |
