import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';
import { representativePages } from './support/representative-pages';
import { headerItems } from './support/site-nav';

/**
 * Accessibility test cases (docs/test-cases/TC-A11Y-*.md), automated.
 * Each test title starts with the TC ID.
 */

for (const theme of ['light', 'dark'] as const) {
  test(`TC-A11Y-001 Representative pages have no critical or serious axe violations (${theme} theme)`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ colorScheme: theme });

    for (const { name, path } of representativePages) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const blocking = results.violations
        .filter((v) => v.impact === 'critical' || v.impact === 'serious')
        .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
      expect.soft(blocking, `${name} ${path}`).toEqual([]);
    }
  });
}

test('TC-A11Y-002 Skip link moves focus to the main content', async ({ page, header }) => {
  await page.goto('/streams/022');
  await page.keyboard.press('Tab');
  await expect(header.skipLink).toBeFocused();
  // The link is visually hidden until it gets focus.
  const box = await header.skipLink.boundingBox();
  expect(box && box.width > 1 && box.height > 1).toBe(true);

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const focusedInContent = await page.evaluate(() => !!document.activeElement?.closest('#VPContent'));
  const focusedInHeader = await page.evaluate(() => !!document.activeElement?.closest('.VPNav'));
  expect(focusedInContent).toBe(true);
  expect(focusedInHeader).toBe(false);
});

test('TC-A11Y-003 Header is fully operable with the keyboard', async ({ page, header }) => {
  await page.goto('/');

  // Tab through the whole header, until focus moves on to the page, and record what gets focus, in order.
  const focusOrder: string[] = [];
  const maxTabs = 40; // only a stop for a focus trap; the header has far fewer elements
  let leftHeader = false;
  for (let i = 0; i < maxTabs && !leftHeader; i++) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      // The logo link is named by its image; only one of the two (light/dark) is shown.
      const image = [...el.querySelectorAll('img')].find((img) => img.offsetParent !== null);
      return {
        name: el.getAttribute('aria-label') || el.textContent?.trim() || image?.alt || el.getAttribute('title') || `no name: ${el.outerHTML.slice(0, 80)}`,
        inHeader: !!el.closest('.VPNav'),
        visibleFocus: style.outlineStyle !== 'none' || style.boxShadow !== 'none',
      };
    });
    if (focused.inHeader) {
      focusOrder.push(focused.name);
      expect.soft(focused.visibleFocus, `focus indicator on "${focused.name}"`).toBe(true);
    } else {
      // Before the header there is only the skip link.
      leftHeader = focusOrder.length > 0;
    }
  }
  test.info().attach('header-focus-order.json', { body: JSON.stringify(focusOrder, null, 2), contentType: 'application/json' });
  expect(leftHeader, 'focus leaves the header').toBe(true);
  // The full list, so that an element Tab skips is noticed too.
  const expectedOrder = [
    "ІТ П'ятниця",
    'Пошук по сайту',
    ...headerItems.map((item) => item.ua),
    'Змінити мову',
    'Увімкнути темну тему',
    'YouTube',
    'Twitch',
    'LinkedIn',
    'Discord',
    'Telegram',
  ];
  // Case doesn't matter: the site writes some channel names in lower case ("youtube").
  const lowerCase = (names: string[]) => names.map((name) => name.toLowerCase());
  expect(lowerCase(focusOrder), 'every header element, in visual order').toEqual(lowerCase(expectedOrder));

  // Language switcher: open with Enter, move to "English", activate it.
  await header.languageButton.focus();
  await page.keyboard.press('Enter');
  const english = page.locator('.VPNavBarTranslations').getByRole('link', { name: 'English' });
  await expect(english).toBeVisible();
  await english.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/$/);

  // Theme toggle: Space switches the theme. On a freshly opened page, because after a language switch
  // the site moves focus to the top of the page, and the key press could miss the toggle.
  await page.goto('/');
  await header.themeToggle.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('TC-A11Y-004 Images have a text alternative', async ({ page }) => {
  const problems: string[] = [];
  for (const path of ['/', '/speakers', '/speakers/serhii-lytvyn', '/streams/022']) {
    await page.goto(path);
    const found = await page.locator('img').evaluateAll((imgs) =>
      imgs.flatMap((img) => {
        const src = img.getAttribute('src');
        if (!img.hasAttribute('alt')) return [`${src}: no alt`];
        // An image that is the only content of a link names that link, so its alt must not be empty.
        const link = img.closest('a');
        const linkHasOtherName = !!link && (link.getAttribute('aria-label') || link.textContent?.trim());
        if (link && !linkHasOtherName && !img.getAttribute('alt')) return [`${src}: empty alt inside a link without a name`];
        return [];
      }),
    );
    problems.push(...[...new Set(found)].map((problem) => `${path}: ${problem}`));
  }
  expect(problems).toEqual([]);
});

test('TC-A11Y-005 Text has sufficient colour contrast in code blocks and the hero button', async ({ page }) => {
  // The pages and themes where BUG-004 was found: kept as a regression check on exactly those.
  const scans = [
    { path: '/', theme: 'light' },
    { path: '/posts/2026-06-22-web-push-api', theme: 'light' },
    { path: '/posts/2026-06-22-web-push-api', theme: 'dark' },
  ] as const;

  for (const { path, theme } of scans) {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    const lowContrast = results.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')));
    expect.soft(lowContrast, `${path} (${theme} theme)`).toEqual([]);
  }
});
