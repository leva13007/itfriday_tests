# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A QA project for https://itfriday.community, a VitePress static site on GitHub Pages in Ukrainian (default, `/`) and English (`/en/`). The repo has two halves that reference each other:

- **Test documentation** (`docs/`): requirements (REQ-xxx), strategy, test cases (TC-xxx), checklists, cycles, and the defect register (BUG-xxx / SUG-xxx).
- **Automation**: Playwright + TypeScript (`tests/`) and Lighthouse CI (`lighthouserc*.json`, `scripts/`).

The current phase and what's next are in `ROADMAP.md`. Phases run in order, and a phase starts only after the previous one is done.

## Commands

Requires Node ≥ 22.18, because the `.mjs` scripts import `.ts` files directly. Run `npx playwright install chromium webkit` once.

```bash
npm test                          # all projects
npm run test:smoke                # @smoke only
npm run test:desktop              # desktop-chrome project only
npm run test:visual               # @visual only
npm run test:visual:update        # re-capture screenshot baselines (only after an intended change)
npm run typecheck                 # tsc --noEmit
npx playwright test tests/i18n.spec.ts --project=desktop-chrome   # one file
npx playwright test -g "TC-NAV-003"                                # one test, by its ID
npm run lighthouse                # LHCI, 6 key pages, mobile, median of 3 vs lighthouse/baseline-mobile.json
npm run lighthouse:desktop
node scripts/lighthouse-summary.mjs mobile --save-baseline   # promote the last run to the baseline
npm run lighthouse:full -- --runs 1 --limit 5                # quick try of the every-page run (the full run takes ~40 min)
```

## Constraints

- **The only environment is production.** Every test is read-only and runs against the live site. Keep the load low: `workers: 2` and the 100 ms delay in the crawler are deliberate. Don't add load or stress loops. GitHub Pages answers 429 when a run makes too many requests, so don't start several full runs in a row.
- **Umami analytics must stay blocked in every automated run**, or test runs show up as visitor spikes. Playwright sets Umami's opt-out flag in the `context` fixture (`tests/fixtures.ts`); Lighthouse blocks the script in both `lighthouserc*.json` files and `scripts/lighthouse-full.mjs`. Don't use `page.route()`/`context.route()` in the suite for this: routing disables the browser cache and multiplies the requests. Any new script that opens the site in a browser needs the same block.
- The site source is a separate public repo, https://github.com/leva13007/itfriday.community. Read it to understand pages and config, but never change it from here.
- `retries: 1` covers occasional hosting hiccups. A test that fails twice is a real failure.

## Test architecture

- **Projects** (`playwright.config.ts`): `desktop-chrome` (1440×900) runs everything except `@mobile`. `mobile-chrome` (Pixel 7) and `mobile-safari` (iPhone 13 / WebKit) run **only** `@mobile`. Tags in the test title (`@smoke`, `@mobile`, `@visual`) select which projects run a test.
- **Always import `test`/`expect` from `./fixtures`, not from `@playwright/test`.** The fixture wraps `page.goto`/`page.reload` so they wait for Vue hydration (`#app.__vue_app__`). Without that wait, clicks made before hydration get lost and tests flake. The fixture also provides the page objects (`header`, `footer`, `homePage`, `mobileMenu`, `streamsList`, `streamPage`, `speakerPage`, `notFound`, `schedulePage`, `searchBox`, `wikiPage`) from `tests/pages/`. Locators belong in page objects; assertions stay in the specs.
- **Prefer role-based locators** (`getByRole`). Use a CSS class only when there's no accessible handle, and say why in a comment.
- **Two scales of checks:**
  - *Every page*: `tests/support/site-map.ts` crawls the live site from `/` and `/en/` and caches the result per worker, so new stream pages are picked up automatically. Use it for cheap checks (links, SEO, UA/EN parity via `counterpart()`, page weight). Slide decks and assets are excluded on purpose.
  - *Representative pages*: `tests/support/representative-pages.ts` has one page per page type, for expensive checks (axe, layout). Update `stream-newest` when a new stream is published.
- **Content oracle**: `test-data/streams.json` and `speakers.json` hold the expected content, loaded through `tests/support/test-data.ts`. `oracle.spec.ts` compares them with the site in both directions. Which streams a speaker took part in is derived from `streams.json` and never stored twice. If the site and the oracle disagree, decide which one is wrong. The site owner owns this data, so ask if unsure. **Never edit the oracle just to make a test pass.** It's still a draft (`"reviewed": false`), so oracle tests add a warning annotation.
- **Visual baselines** are in `tests/visual.spec.ts-snapshots/` and are macOS-specific, so Linux CI will need its own set. New content must not change them: the browser date is fixed (the day before stream #033), tables keep only their three oldest rows, and the rest of the weekly content is hidden with `stableCss` in the spec. If a new stream or post turns them red, extend `stableCss` instead of re-capturing. Mobile screenshots run on WebKit only. Re-capture only after an intended visual change, and look at every changed image before committing.

## Conventions linking code and docs

- Every test title starts with its checklist or TC ID (`S-07 …`, `TC-NAV-003 …`). When you automate a TC, set its `Automation` field in `docs/test-cases/TC-*.md` to `automated (link to spec)` and update `docs/traceability-matrix.md`.
- A known open bug is marked with `test.fail()` plus an `issue` annotation with the BUG ID. The run stays green while the bug is open and turns red once the bug is fixed, which is the signal to remove both and update the defect.
- In page objects, locators that work around a site bug name that bug (e.g. the hamburger button's English label, BUG-009).
- Docs rules (`docs/README.md`):
  - One folder per cycle, `docs/cycles/YYYY-MM-cycle-N/`. **A closed cycle is frozen**, so new findings go into the next cycle.
  - Defects live in `docs/defects/` across cycles, and cycles link to them.
  - Day-to-day automated runs are not documented in `docs/`.
  - Generated output (Playwright reports, traces, Lighthouse HTML in `.lighthouseci/` and `lighthouse-results/`) stays out of git. Only `lighthouse/baseline-*.json` is committed.
- New docs start from `docs/templates/`. New bug and suggestion reports use `.github/ISSUE_TEMPLATE/`.

## Rules

- All docs and READMEs are in **English**. Write them complete, not as placeholders, and say *why*, not just *what*.
- **No meta-commentary in the repo.** Docs and code must read as a normal professional QA project. Don't mention who the project is for, learning goals or portfolios.
- `docs/onboarding.md` is a normal project document: keep it current when the workflow, commands or structure change.
- **Never commit local paths** (`~/…`, `/Users/…`, temp folders). Refer to the site repo by its GitHub URL. Never read or commit `.env` files.
- IDs: test cases `TC-<MODULE>-<NNN>` (module codes in `docs/test-cases/README.md`), requirements `REQ-<NNN>`. Every TC links to at least one REQ and has an `Automation` field (`candidate` / `automated` / `manual-only`).
- When a TC, REQ or bug is added, update `docs/traceability-matrix.md` in the same change.
- When a milestone is finished, tick it in `ROADMAP.md` and update the current-phase line. Keep the README's "where I left off" and "next step" current (one next step only).
- Before committing: `npm run typecheck` and a full `npm test` run.
