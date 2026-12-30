# Traceability Matrix

Links requirements to test cases and bugs, so you can see at a glance what is covered and what isn't.

Update it whenever a REQ, TC or bug is added.

| REQ | Requirement (short) | Test cases | Checklists | Bugs | Coverage |
|---|---|---|---|---|---|
| REQ-001 | All pages return 200 | [TC-LNK-001](test-cases/TC-LNK-001.md), [TC-STR-002](test-cases/TC-STR-002.md) | smoke, links (A), seo (C03) |  | ✅ passed |
| REQ-002 | Header and footer nav works | [TC-NAV-001](test-cases/TC-NAV-001.md), [TC-NAV-002](test-cases/TC-NAV-002.md), [TC-NAV-006](test-cases/TC-NAV-006.md) | smoke, cross-browser, links (B) |  | ✅ passed |
| REQ-003 | Language switch keeps page | [TC-I18N-001](test-cases/TC-I18N-001.md), [TC-I18N-002](test-cases/TC-I18N-002.md), [TC-I18N-003](test-cases/TC-I18N-003.md), [TC-I18N-004](test-cases/TC-I18N-004.md), [TC-I18N-007](test-cases/TC-I18N-007.md) | smoke, cross-browser |  | ✅ passed |
| REQ-004 | UA/EN parity | [TC-I18N-005](test-cases/TC-I18N-005.md), [TC-I18N-006](test-cases/TC-I18N-006.md), [TC-I18N-008](test-cases/TC-I18N-008.md), [TC-I18N-009](test-cases/TC-I18N-009.md) | links (A03, C08) | [BUG-002](defects/BUG-002.md) (closed), [BUG-009](defects/BUG-009.md), [BUG-010](defects/BUG-010.md) | ❌ failed |
| REQ-005 | Logo → home | [TC-NAV-003](test-cases/TC-NAV-003.md) | smoke, links (B04) |  | ✅ passed |
| REQ-006 | Wiki sidebar | [TC-WIKI-001](test-cases/TC-WIKI-001.md), [TC-WIKI-002](test-cases/TC-WIKI-002.md), [TC-WIKI-003](test-cases/TC-WIKI-003.md) | smoke, cross-browser, links (B03) |  | ✅ passed |
| REQ-007 | No internal 404s | [TC-LNK-001](test-cases/TC-LNK-001.md), [TC-SPK-002](test-cases/TC-SPK-002.md), [TC-STR-003](test-cases/TC-STR-003.md) | links (A–C) |  | ✅ passed |
| REQ-008 | External links reachable | [TC-LNK-002](test-cases/TC-LNK-002.md), [TC-LNK-003](test-cases/TC-LNK-003.md), [TC-LNK-004](test-cases/TC-LNK-004.md), [TC-LNK-005](test-cases/TC-LNK-005.md), [TC-STR-008](test-cases/TC-STR-008.md) | smoke, links (D) | [BUG-005](defects/BUG-005.md) (closed) | ✅ passed (retest 2026-12-29) |
| REQ-009 | Theme toggle | [TC-NAV-004](test-cases/TC-NAV-004.md), [TC-NAV-005](test-cases/TC-NAV-005.md) | smoke, cross-browser |  | ✅ passed |
| REQ-010 | Mobile layout | [TC-RSP-001](test-cases/TC-RSP-001.md), [TC-RSP-002](test-cases/TC-RSP-002.md), [TC-RSP-003](test-cases/TC-RSP-003.md), [TC-WIKI-003](test-cases/TC-WIKI-003.md) | smoke, cross-browser, a11y (D04) |  | ✅ passed |
| REQ-011 | No visual regressions | [TC-VIS-001](test-cases/TC-VIS-001.md), [TC-VIS-002](test-cases/TC-VIS-002.md) |  |  | ✅ passed (automated baseline 2026-12-30) |
| REQ-012 | Title/description/lang | [TC-SEO-001](test-cases/TC-SEO-001.md), [TC-SEO-002](test-cases/TC-SEO-002.md), [TC-SEO-003](test-cases/TC-SEO-003.md) | seo (A), a11y (C01, C06) | [BUG-001](defects/BUG-001.md) (closed) | ✅ passed (retest 2026-12-29) |
| REQ-013 | OG tags | [TC-SEO-004](test-cases/TC-SEO-004.md) | seo (A) |  | ✅ passed |
| REQ-014 | a11y | [TC-A11Y-001](test-cases/TC-A11Y-001.md), [TC-A11Y-002](test-cases/TC-A11Y-002.md), [TC-A11Y-003](test-cases/TC-A11Y-003.md), [TC-A11Y-004](test-cases/TC-A11Y-004.md), [TC-A11Y-005](test-cases/TC-A11Y-005.md) | a11y (A–E) | [BUG-003](defects/BUG-003.md), [BUG-004](defects/BUG-004.md) (both closed) | ✅ passed (retest 2026-12-29) |
| REQ-015 | Performance | [TC-PERF-001](test-cases/TC-PERF-001.md), [TC-PERF-002](test-cases/TC-PERF-002.md) |  | [SUG-003](defects/SUG-003.md) (suggestion) | ✅ passed (baseline recorded) |
| REQ-016 | Lists link to all detail pages | [TC-PST-001](test-cases/TC-PST-001.md), [TC-SPK-001](test-cases/TC-SPK-001.md), [TC-STR-001](test-cases/TC-STR-001.md), [TC-STR-005](test-cases/TC-STR-005.md), [TC-STR-006](test-cases/TC-STR-006.md), [TC-SPK-003](test-cases/TC-SPK-003.md) | smoke, links (C02, C04, C06) |  | ✅ passed |
| REQ-017 | 404 page | [TC-ERR-001](test-cases/TC-ERR-001.md) | smoke, seo (C05) |  | ✅ passed |
| REQ-022 | Next stream | [TC-STR-007](test-cases/TC-STR-007.md), [TC-STR-013](test-cases/TC-STR-013.md) |  | [BUG-007](defects/BUG-007.md) (closed) | ✅ passed (2026-12-30) |
| REQ-024 | Search | [TC-SRCH-001](test-cases/TC-SRCH-001.md), [TC-SRCH-002](test-cases/TC-SRCH-002.md), [TC-SRCH-003](test-cases/TC-SRCH-003.md) |  |  | ✅ passed (2026-12-30) |
| REQ-026 | Topic filter | [TC-STR-012](test-cases/TC-STR-012.md), [TC-STR-014](test-cases/TC-STR-014.md) |  |  | ✅ passed (2026-12-30) |
| REQ-027 | Transcripts and chats | [TC-STR-009](test-cases/TC-STR-009.md), [TC-STR-011](test-cases/TC-STR-011.md) |  |  | ✅ passed (2026-12-30) |
| REQ-028 | Timecodes | [TC-STR-010](test-cases/TC-STR-010.md) |  |  | ✅ passed (2026-12-30) |

## Defects without a requirement

Found by exploratory testing with the consistency oracle (see the strategy §7). Each proposes a new requirement.

| Bug | Found in | Proposed requirement |
|---|---|---|
| [BUG-006](defects/BUG-006.md) (closed) | Exploratory: global UI; now covered by [TC-STR-004](test-cases/TC-STR-004.md) | Speaker profiles list every stream the speaker took part in |
| [BUG-007](defects/BUG-007.md) (closed) | Exploratory: global UI; now covered by [TC-STR-007](test-cases/TC-STR-007.md) | REQ-022, accepted in v1.2 |
| [BUG-008](defects/BUG-008.md) (closed) | Ad hoc, while working on the site (2026-10-08); covered by [TC-ERR-002](test-cases/TC-ERR-002.md) | REQ-025: only site content is published, repo files (README, CLAUDE) are not served |

Coverage after cycle 1, test case execution on C1 (2026-10-07):
✅ passed: all linked TCs passed · ❌ failed: at least one linked TC failed · 🟡 partly executed: some TCs blocked or not run · ⏳ not executed

Rows marked "retest 2026-12-29" were updated after BUG-001…008 were fixed and retested.

Checklist runs on 2026-10-07 (links, SEO, a11y) are included. The cross-browser checklist is still to run.
