# TC-SRCH-002: Transcripts and chats are not in the search results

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

- "мастадонт": only in the chat of #032
- "дофіга": in the transcript of #001, on no stream page
- "транскрипт": on many pages

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Search for a word that is only in a chat or a transcript | Nothing is found |
| 2 | Search for a common word | There are results, none of them is a transcript or a chat page |

## Postconditions

- None (read-only test).

## Notes

Transcripts are long automatic captions and would push useful results out. The test first checks that the words are still on those pages: otherwise "nothing found" proves nothing.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass | — | automated |
