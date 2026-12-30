# TC-STR-011: Chat pages show the messages of their stream

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-027 |
| Priority | Low |
| Type | Functional (content) |
| Automation | automated ([`tests/site-map.spec.ts`](../../tests/site-map.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- Every page `/streams/NNN/chat` (6 on 2026-12-30: 006, 010, 011, 031, 032, 033)

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open the chat page | The heading names the stream (`#NNN`), messages are listed with their authors |
| 2 | Check the link back | It opens the page of the same stream |
| 3 | Open the EN chat page | It links to the Ukrainian original |

## Postconditions

- None (read-only test).

## Notes

Not every stream has a chat page, so a missing one is not a failure.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · 6 chats | — | automated |
