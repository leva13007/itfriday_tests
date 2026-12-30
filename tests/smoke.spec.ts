import { test, expect } from './fixtures';
import { channels, headerItems, urlFor } from './support/site-nav';

/**
 * Smoke checklist (docs/checklists/smoke.md), automated.
 * Each test title starts with the check ID from the checklist.
 * Run only these with: npm run test:smoke
 */

test.describe('Smoke @smoke', () => {
  test('S-01 Home page (UA) loads', async ({ homePage }) => {
    const response = await homePage.goto();
    expect(response?.status()).toBe(200);
    await expect(homePage.heading).toContainText('Живий стрім про IT');
    await expect(homePage.nextStream).toBeVisible();
  });

  test('S-02 Home page (EN) loads', async ({ homePage }) => {
    const response = await homePage.goto('en');
    expect(response?.status()).toBe(200);
    await expect(homePage.heading).toContainText('A live IT stream');
    await expect(homePage.nextStream).toBeVisible();
  });

  test('S-03 Header shows logo, nav items, language switcher and theme toggle', async ({ page, header }) => {
    await page.goto('/');
    await expect(header.logo).toBeVisible();
    await expect(header.nav.getByRole('link')).toHaveText(headerItems.map((item) => item.ua));
    await expect(header.languageButton).toBeVisible();
    await expect(header.themeToggle).toBeVisible();
  });

  test('S-04 Every header nav item opens its page', async ({ page, header }) => {
    await page.goto('/');
    for (const item of headerItems) {
      await header.navLink(item.ua).click();
      await expect(page).toHaveURL(urlFor(item.path));
      await expect(page.locator('.vp-doc h1')).toBeVisible();
    }
  });

  test('S-05 Language switch on the streams list keeps the page', async ({ page, header, streamsList }) => {
    await streamsList.goto();
    await header.switchLanguage('English');
    await expect(page).toHaveURL(/\/en\/streams\/$/);
  });

  test('S-06 Streams list shows the newest stream first', async ({ streamsList }) => {
    await streamsList.goto();
    const numbers = await streamsList.streamNumbers();
    expect(numbers.length).toBeGreaterThan(0);
    expect(numbers[0]).toBe(Math.max(...numbers));
  });

  test('S-07 Newest stream page shows title, date, cover and YouTube link', async ({ streamsList, streamPage }) => {
    await streamsList.goto();
    await streamsList.openNewest();
    await expect(streamPage.heading).toContainText('#');
    await expect(streamPage.content).toContainText('Дата:');
    await expect(streamPage.cover).toBeVisible();
    // toBeVisible() waits for the <img> element, not for the file behind it,
    // so poll until the browser has actually decoded the image.
    await expect.poll(() => streamPage.isCoverLoaded(), { timeout: 15_000 }).toBe(true);
    await expect(streamPage.youtubeLinks.first()).toBeVisible();
  });

  test('S-08 Speakers list and a speaker profile load', async ({ page, speakerPage }) => {
    await page.goto('/speakers');
    await expect(page.locator('.vp-doc h1')).toHaveText(/Спікери/);
    await page.locator('.vp-doc a[href^="/speakers/"]').first().click();
    await expect(page).toHaveURL(/\/speakers\/[a-z-]+(\.html)?$/);
    await expect(speakerPage.heading).toBeVisible();
  });

  test('S-09 Wiki page has a sidebar with 5 documents', async ({ page }) => {
    await page.goto('/wiki/mission');
    await expect(page.locator('.VPSidebar').getByRole('link')).toHaveCount(5);
  });

  test('S-10 Logo returns to the home page', async ({ page, header }) => {
    await page.goto('/wiki/mission');
    await header.logo.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('S-11 Theme toggle switches light and dark', async ({ page, header }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/dark/);
    await header.themeToggle.click();
    await expect(html).toHaveClass(/dark/);
    await header.themeToggle.click();
    await expect(html).not.toHaveClass(/dark/);
  });

  test('S-12 Mobile: hamburger menu opens with the nav items @mobile', async ({ page, mobileMenu }) => {
    await page.goto('/');
    await mobileMenu.open();
    await expect(mobileMenu.screen).toBeVisible();
    await expect(mobileMenu.links).toHaveText(headerItems.map((item) => item.ua));
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test('S-13 Unknown URL returns a 404 page with a home link', async ({ page, notFound }) => {
    const response = await page.goto('/does-not-exist');
    expect(response?.status()).toBe(404);
    await notFound.homeLink.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('S-14 No console errors on the home page and the newest stream page', async ({ page, streamsList }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/');
    await streamsList.goto();
    await streamsList.openNewest();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('S-15 Home page links point to the community channels', async ({ homePage }) => {
    await homePage.goto();
    await expect(homePage.joinTelegram).toHaveAttribute('href', channels.Telegram);
    for (const [name, href] of Object.entries(channels)) {
      await expect(homePage.channel(name)).toHaveAttribute('href', href);
    }
  });
});
