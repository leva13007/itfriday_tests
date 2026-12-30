# TC-VIS-002: Representative pages match the visual baseline

| Field | Value |
|---|---|
| Module | VIS |
| Requirement | REQ-011 |
| Priority | Medium |
| Type | Visual |
| Automation | automated ([`tests/visual.spec.ts`](../../tests/visual.spec.ts)) |
| Author | |
| Created | 2026-10-07 |

## Preconditions

- The site is available (`/` returns 200).
- A baseline from TC-VIS-001 exists. Same configurations, theme and viewport as the baseline.

## Test data

- Baseline: `tests/visual.spec.ts-snapshots/` (automated), or the screenshots in the cycle folder (manual)

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Capture new screenshots exactly as in TC-VIS-001 | New set of screenshots |
| 2 | Compare each one with its baseline (side by side or overlay) | No differences, except expected content changes (e.g. a new stream row) |
| 3 | For every unexpected difference | Report a bug with both screenshots |
| 4 | For every expected change | Replace the baseline screenshot and note why |

## Postconditions

- None (read-only test).

## Notes

Not executed in cycle 1 (no baseline yet). Automated in phase 4 with Playwright `toHaveScreenshot`.

The automated version keeps weekly content out of the comparison: the browser date is fixed to 2026-12-24, tables show only their three oldest rows, and the latest posts, temporary notes and growing counters are hidden. A difference therefore means a layout or style change, or an edit of the page itself. Up to 20 pixels may differ.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-10-07 | — | Not run · Excluded in cycle 1 (needs baseline) | — | automation (supervised) |
| 2026-10-07 | Chromium + WebKit emulation (Playwright 1.63) | Pass · 18/18 screenshots match the baseline, 3 runs in a row | — | automated |
| 2026-12-29 | Chromium + WebKit emulation (Playwright 1.63) | Fail · 18/18 differ, expected: the site was redesigned, the baseline was from before it | — | automated |
| 2026-12-30 | Chromium + WebKit emulation (Playwright 1.63) | Pass · 18/18 match the new baseline. Also compared with a local build that has one more stream and post: no differences | — | automated |
