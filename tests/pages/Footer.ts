import type { Locator, Page } from '@playwright/test';

/** Site footer. Not shown on wiki pages, which have a sidebar instead. */
export class Footer {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('contentinfo');
  }

  link(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }
}
