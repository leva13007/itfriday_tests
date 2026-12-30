# TC-LNK-002: Home page links point to the community channels

| Field | Value |
|---|---|
| Module | LNK |
| Requirement | REQ-008 |
| Priority | Medium |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)): targets, Telegram and Discord invites. LinkedIn is checked manually (blocks automated requests) |
| Author | |
| Created | 2026-10-07 |

## Preconditions

- The site is available (`/` returns 200).
- Desktop browser (C1), window ≥ 1280px wide, so the full header menu is visible.

## Test data

| Link in "Where to find us" | Expected target |
|---|---|
| YouTube | `https://youtube.com/@zloyleva` |
| Twitch | `https://www.twitch.tv/zloyleva` |
| Telegram | `https://t.me/+QRJNFfHaLxMwYzcy` |
| Discord | `https://discord.gg/ZpWpDQq2EP` |
| LinkedIn | `https://www.linkedin.com/company/it-friday/` |

The hero button "Приєднатись у Telegram" / "Join on Telegram" opens the same Telegram invite.

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/`, then `/en/` | The hero shows the Telegram button; the "Where to find us" block shows 5 channels |
| 2 | Hover each link and read the URL in the status bar | Each URL matches the test data |
| 3 | Click each link | The target site opens: the YouTube and Twitch channels, the company page, the Telegram invite and the Discord invite are valid (not expired or deleted) |

## Postconditions

- None (read-only test).

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-10-07 | Chrome 154 / macOS (C1) + curl | Pass · Telegram invite valid (124 members), Discord invite valid, no expiry | — | automation (supervised) |
