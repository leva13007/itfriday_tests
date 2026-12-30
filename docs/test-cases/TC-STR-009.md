# TC-STR-009: Every stream has a transcript

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-027 |
| Priority | Medium |
| Type | Functional (content) |
| Automation | automated ([`tests/site-map.spec.ts`](../../tests/site-map.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- Streams from [`test-data/streams.json`](../../test-data/streams.json) that are at least 7 days old

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open the stream page and follow the transcript link | The transcript page of the same stream opens (`#NNN` in the heading) |
| 2 | Check the UA transcript | It is a full text with timecodes |
| 3 | Check the EN transcript page | It links to the Ukrainian original |

## Postconditions

- None (read-only test).

## Notes

A new stream has no transcript right after the broadcast. The 7 days are an assumption, to be confirmed by the site owner.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · streams #001–#032 | — | automated |
