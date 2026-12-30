# TC-STR-008: Video cover plays the recording on the stream page

| Field | Value |
|---|---|
| Module | STR |
| Requirement | REQ-008 |
| Priority | Medium |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)) |
| Author | |
| Created | 2026-12-30 |

## Preconditions

- The site is available.
- JavaScript is enabled.

## Test data

- Stream #022: `/streams/022` and `/en/streams/022`. The video ID comes from [`test-data/streams.json`](../../test-data/streams.json).

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/streams/022` | The cover with a play button is shown. It links to the stream's video on YouTube; there is no YouTube player on the page yet |
| 2 | Click the cover | The YouTube player with the same video replaces the cover. The stream page stays open in the same tab |
| 3 | Repeat on `/en/streams/022` | Same results |

## Postconditions

- None (read-only test).

## Notes

The cover is a link only as a fallback for browsers without JavaScript. If the click handler is lost, the click takes the visitor from the site to YouTube in the same tab. TC-LNK-004 (external links open in a new tab) leaves the cover out for this reason, so this case covers it.

The automated version blocks YouTube, so that test runs don't add views to the recording. It checks that the right player appears, not that YouTube plays the video.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-30 | Chromium (Playwright 1.63) | Pass | — | automated |
