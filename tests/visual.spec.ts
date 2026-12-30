import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

/**
 * Visual regression (TC-VIS-001 / TC-VIS-002).
 *
 * The first run with `npm run test:visual:update` captures the baseline (TC-VIS-001);
 * every later run compares against it (TC-VIS-002). Baselines live next to this file in
 * visual.spec.ts-snapshots/ and are committed.
 *
 * The site changes every week, so the pages are first brought to a state that new content doesn't change:
 * - the browser date is fixed. The home page works out the next stream, the latest streams and most
 *   counters from the date, so it always looks as it did the day before stream #033;
 * - what doesn't depend on the date is hidden or cut with CSS (`stableCss` below).
 * The newest stream page is not used: stream #001 stands in for the stream page type.
 * Baselines depend on the OS and browser build; CI on Linux will need its own set (phase 5).
 */

/** Tables with the newest stream first: only the three oldest rows stay, and those never change. */
const OLDEST_ROWS_ONLY = '.vp-doc table tbody tr:not(:nth-last-child(-n+3)) { display: none !important; }';

const HOME_STABLE = `
  /* YouTube subscribers and number of speakers */
  .home-hero .stat:nth-child(n+3) dt { visibility: hidden !important; }
  /* Latest posts: three empty rows of the same height, however long the titles are */
  .home-section .post { height: 100px !important; box-sizing: border-box; overflow: hidden !important; }
  .home-section .post > * { visibility: hidden !important; }
  /* Temporary announcements in the "become a speaker" block */
  .home-section .cta .note { display: none !important; }`;

const STREAMS_LIST_STABLE = `
  ${OLDEST_ROWS_ONLY}
  /* Number of streams: per topic and in total */
  .archive .count { display: inline-block; width: 2ch; visibility: hidden !important; }
  .archive .summary { visibility: hidden !important; }`;

const pages = [
  { name: 'home', path: '/', stableCss: HOME_STABLE },
  { name: 'about', path: '/about' },
  { name: 'streams-list', path: '/streams/', stableCss: STREAMS_LIST_STABLE },
  { name: 'stream-001', path: '/streams/001' },
  { name: 'speaker', path: '/speakers/oleh-levchenko', stableCss: OLDEST_ROWS_ONLY },
  { name: 'post', path: '/posts/2026-06-22-web-push-api' },
  { name: 'wiki', path: '/wiki/mission' },
  { name: 'speak', path: '/speak' },
  { name: 'not-found', path: '/does-not-exist' },
];

/** Wait until web fonts and every image on the page are loaded, so the screenshot is final. */
async function waitForPageToSettle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    const images = [...document.images];
    images.forEach((img) => (img.loading = 'eager'));
    await Promise.all(images.map((img) => (img.complete ? null : new Promise((resolve) => img.addEventListener('load', resolve, { once: true })))));
  });
}

async function expectToMatchBaseline(page: Page, path: string, screenshot: string, stableCss = '') {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00+02:00'));
  await page.goto(path);
  if (stableCss) await page.addStyleTag({ content: stableCss });
  await waitForPageToSettle(page);
  // A small fixed number of pixels, not a share of the page: one missing word in the menu is
  // about 95 pixels, while 1% of the home page is 41,000. Repeated runs differ by 0.
  await expect(page).toHaveScreenshot(screenshot, { fullPage: true, animations: 'disabled', maxDiffPixels: 20 });
}

test.describe('Visual @visual', () => {
  for (const { name, path, stableCss } of pages) {
    test(`TC-VIS-002 ${name} matches the visual baseline`, async ({ page }) => {
      await expectToMatchBaseline(page, path, `${name}.png`, stableCss);
    });
  }
});

test.describe('Visual mobile @visual @mobile', () => {
  // One mobile engine is enough for screenshots: WebKit (iPhone) differs most from desktop Chrome.
  test.skip(({ browserName }) => browserName !== 'webkit', 'mobile screenshots run on mobile-safari only');

  for (const { name, path, stableCss } of pages) {
    test(`TC-VIS-002 ${name} (mobile) matches the visual baseline`, async ({ page }) => {
      await expectToMatchBaseline(page, path, `${name}-mobile.png`, stableCss);
    });
  }
});
