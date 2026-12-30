import type { Locator, Page } from '@playwright/test';

export type Language = 'Українська' | 'English';

/** Desktop header: logo, main navigation, language switcher, theme toggle. */
export class Header {
  readonly nav: Locator;
  /** Scoped to the header by class, because the footer has a logo link with the same name. */
  readonly logo: Locator;
  readonly languageButton: Locator;
  readonly themeToggle: Locator;
  /** Only one of the two logo images is shown, depending on the theme. */
  readonly visibleLogoImage: Locator;

  /*
   * The links and buttons below are located by class on purpose: their accessible names are what the
   * tests check. The two menu buttons are also hidden by CSS at some widths, so getByRole can't find them.
   */
  readonly skipLink: Locator;
  /** Opens the full-screen menu under 768px. */
  readonly hamburgerButton: Locator;
  /** The "⋯" button at 768–1279px. A direct child: the menu it opens has a button of its own. */
  readonly extraMenuButton: Locator;

  constructor(private readonly page: Page) {
    this.nav = page.getByRole('navigation', { name: 'Main Navigation' });
    this.logo = page.locator('.VPNavBarTitle').getByRole('link', { name: /^(ІТ П'ятниця|IT Friday)$/ });
    this.languageButton = page.getByRole('button', { name: /^(Змінити мову|Change language)$/ });
    this.themeToggle = page.locator('.VPNavBarAppearance').getByRole('switch');
    this.skipLink = page.locator('.VPSkipLink');
    this.hamburgerButton = page.locator('.VPNavBarHamburger');
    this.extraMenuButton = page.locator('.VPNavBarExtra > button');
    this.visibleLogoImage = page.locator('.VPNavBarTitle img:visible');
  }

  navLink(name: string): Locator {
    return this.nav.getByRole('link', { name, exact: true });
  }

  async switchLanguage(language: Language): Promise<void> {
    await this.languageButton.click();
    await this.page.locator('.VPNavBarTranslations').getByRole('link', { name: language }).click();
  }
}
