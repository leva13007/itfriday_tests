import type { Locator, Page } from '@playwright/test';

/** VitePress 404 page, shown for any unknown URL. */
export class NotFoundPage {
  readonly title: Locator;
  /** Located by its accessible name (aria-label); the visible text is "На головну" / "Take me home". */
  readonly homeLink: Locator;

  constructor(page: Page) {
    this.title = page.locator('.NotFound .title');
    this.homeLink = page.getByRole('link', { name: /^(перейти на головну|go to home)$/ });
  }
}
