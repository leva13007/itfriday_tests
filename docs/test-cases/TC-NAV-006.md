# TC-NAV-006: Every footer link opens its page

| Field | Value |
|---|---|
| Module | NAV |
| Requirement | REQ-002 |
| Priority | High |
| Type | Functional |
| Automation | automated ([`tests/navigation.spec.ts`](../../tests/navigation.spec.ts)) |
| Author | |
| Created | 2026-12-29 |

## Preconditions

- The site is available (`/` returns 200).
- Desktop browser (C1).

## Test data

| UA link | UA target | EN link | EN target |
|---|---|---|---|
| Стріми | `/streams/` | Streams | `/en/streams/` |
| Публікації | `/posts/` | Posts | `/en/posts/` |
| Розклад | `/schedule` | Schedule | `/en/schedule` |
| Спікери | `/speakers` | Speakers | `/en/speakers` |
| Стати спікером | `/speak` | Become a speaker | `/en/speak` |
| Про нас | `/about` | About | `/en/about` |
| Вікі | `/wiki/` | Wiki | `/en/wiki/` |
| Повідомити про проблему | `/issues` | Report a problem | `/en/issues` |

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/` and click each footer link in turn, returning to `/` each time | Each click opens the target from the test data; the page has a heading, no 404 or blank page |
| 2 | Repeat from `/en/` | Same behaviour; no link leads into the UA version |

## Postconditions

- None (read-only test).

## Notes

The schedule, "become a speaker", wiki and issues pages are not in the header menu, so the footer is their main entry point. Wiki pages have no footer (they show a sidebar instead), which is why every click starts from the home page.

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-12-29 | Chromium (Playwright 1.63) | Pass | — | automated |
