# TC-STR-010: Timecodes open the right moment of the right video

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-028 |
| Priority | Medium |
| Type | Functional (data consistency) |
| Automation | automated ([`tests/site-map.spec.ts`](../../tests/site-map.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.

## Test data

- Timecodes on every UA and EN stream page and in every UA transcript
- Video IDs from [`test-data/streams.json`](../../test-data/streams.json)

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Compare each timecode with its link | "0:35:23" links to second 2123 (`t=2123s`) |
| 2 | Check the video in the link | It is the stream's own video |
| 3 | Check the order in the "Timecodes" section and in the transcript | Timecodes go up |
| 4 | Compare the "Timecodes" sections of the UA and EN page | Same number of timecodes |

## Postconditions

- None (read-only test).

## Notes

The check is about the links. Whether the description matches what is said at that moment needs a person.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Playwright 1.63 | Pass · 33 streams | — | automated |
