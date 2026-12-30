import type { Locator, Page } from '@playwright/test';

/** Site search: the button in the header and the box it opens. */
export class SearchBox {
  readonly button: Locator;
  readonly input: Locator;
  /** Located by class: the results are plain links without a named list around them. */
  readonly results: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    this.button = page.getByRole('button', { name: /^(Пошук по сайту|Search)$/ });
    this.input = page.getByRole('searchbox');
    this.results = page.locator('.VPLocalSearchBox .results a');
    this.noResults = page.locator('.VPLocalSearchBox .no-results');
  }

  async searchFor(text: string): Promise<void> {
    if (!(await this.input.isVisible())) await this.button.click();
    await this.input.fill(text);
  }

  /** Result links to the page at `path`. One page can give several results, one per section (#anchor). */
  resultsFor(path: string): Locator {
    return this.results.and(this.input.page().locator(`a[href^="${path}#"], a[href="${path}"]`));
  }
}
