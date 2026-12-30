import { test, expect } from './fixtures';

/**
 * Internationalisation test cases (docs/test-cases/TC-I18N-*.md), automated.
 * Each test title starts with the TC ID.
 * TC-I18N-005 (UA/EN parity of every page) lives in site-map.spec.ts.
 */

const pageTypes = [
  { id: 'TC-I18N-001', label: 'home page', ua: '/', en: '/en/', uaUrl: /itfriday\.community\/$/, enUrl: /\/en\/$/ },
  { id: 'TC-I18N-002', label: 'streams list', ua: '/streams/', en: '/en/streams/', uaUrl: /\/streams\/$/, enUrl: /\/en\/streams\/$/ },
  { id: 'TC-I18N-003', label: 'stream page', ua: '/streams/022', en: '/en/streams/022', uaUrl: /\/streams\/022(\.html)?$/, enUrl: /\/en\/streams\/022(\.html)?$/ },
  { id: 'TC-I18N-004', label: 'wiki page', ua: '/wiki/values', en: '/en/wiki/values', uaUrl: /\/wiki\/values(\.html)?$/, enUrl: /\/en\/wiki\/values(\.html)?$/ },
];

for (const type of pageTypes) {
  test(`${type.id} Language switch UA → EN keeps the user on the same ${type.label}`, async ({ page, header }) => {
    await page.goto(type.ua);
    await header.switchLanguage('English');
    await expect(page).toHaveURL(type.enUrl);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

    await header.switchLanguage('Українська');
    await expect(page).toHaveURL(type.uaUrl);
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk-UA');
  });
}

test('TC-I18N-006 Interface texts on UA pages are in Ukrainian', async ({ page, header, wikiPage, notFound }) => {
  await wikiPage.goto('values');
  // The expected Ukrainian texts are on the page…
  await expect(header.skipLink).toHaveText('Перейти до вмісту');
  await expect(wikiPage.outline).toContainText('На цій сторінці');
  await expect(wikiPage.pager).toContainText('Попередня сторінка');
  await expect(wikiPage.pager).toContainText('Наступна сторінка');
  await expect(header.languageButton).toHaveAccessibleName('Змінити мову');
  await expect(header.themeToggle).toHaveAttribute('title', 'Увімкнути темну тему');
  // …and the theme's English defaults are not.
  for (const text of ['Skip to content', 'On this page', 'Previous page', 'Next page', 'Menu', 'Appearance']) {
    await expect(page.getByText(text, { exact: true }), text).toHaveCount(0);
  }

  await page.goto('/does-not-exist');
  await expect(notFound.title).toHaveText('СТОРІНКУ НЕ ЗНАЙДЕНО');
  await expect(notFound.homeLink).toHaveText('На головну');
});

// One test per button: in a shared test, the known bug on one button would hide a problem with the other.
const menuButtons = [
  { label: 'hamburger', button: 'hamburgerButton', knownLabel: 'mobile navigation' },
  { label: 'extra menu', button: 'extraMenuButton', knownLabel: 'extra navigation' },
] as const;

for (const { label, button, knownLabel } of menuButtons) {
  test(`TC-I18N-008 Menu button label on UA pages is in Ukrainian: ${label}`, async ({ page, header }) => {
    await page.goto('/');
    // The button is in the HTML at every width; CSS shows it on narrow screens only.
    await expect(header[button]).toHaveCount(1);
    const ariaLabel = await header[button].getAttribute('aria-label');

    // Known bug: VitePress hard-codes this label in English. Everything above and the next check must
    // still pass, so a page that doesn't load, a missing button or another wrong label turns the run red.
    const ukrainian = /[а-яіїєґ]/i;
    if (ariaLabel !== knownLabel) expect(ariaLabel, 'neither the label from BUG-009 nor a Ukrainian one').toMatch(ukrainian);
    test.info().annotations.push({ type: 'issue', description: 'BUG-009' });
    test.fail();
    expect(ariaLabel).toMatch(ukrainian);
  });
}
