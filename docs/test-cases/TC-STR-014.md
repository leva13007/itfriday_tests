# TC-STR-014: Topic links on the home page open the filtered streams list

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-026 |
| Priority | Low |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- "What we talk about" block on `/` and `/en/`

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Follow each topic link | The streams list opens with that topic chosen |

## Postconditions

- None (read-only test).

## Notes

The filter itself is checked by TC-STR-012.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · 6 topics, UA and EN | — | automated |
