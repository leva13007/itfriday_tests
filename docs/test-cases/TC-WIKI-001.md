# TC-WIKI-001: Wiki sidebar lists all documents in order

| Field | Value |
|---|---|
| Module | WIKI |
| Requirement | REQ-006 |
| Priority | Medium |
| Type | Functional |
| Automation | automated ([`tests/content.spec.ts`](../../tests/content.spec.ts)) |
| Author | |
| Created | 2026-10-07 |

## Preconditions

- The site is available (`/` returns 200).
- Desktop browser, window ≥ 960px wide, so the sidebar is shown next to the content.

## Test data

- UA: Огляд, Місія, Цінності, Формати стрімів, Управління
- EN: Overview, Mission, Values, Stream Formats, Governance

## Steps

| # | Action | Expected result |
|---|---|---|
| 1 | Open `/wiki/mission` | Page loads with a sidebar on the left |
| 2 | Read the sidebar | Group "Документи" with 5 items in this order: Огляд, Місія, Цінності, Формати стрімів, Управління |
| 3 | Open `/en/wiki/mission` | Sidebar group "Documents" with Overview, Mission, Values, Stream Formats, Governance |

## Postconditions

- None (read-only test).

## Execution history

| Date | Browser / device | Result | Bug | Tester |
|---|---|---|---|---|
| 2026-10-07 | Chrome 154 / macOS (C1) | Pass | — | automation (supervised) |
