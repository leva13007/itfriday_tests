import type { Locator, Page } from '@playwright/test';

/** /schedule and /en/schedule: when the next stream happens. */
export class SchedulePage {
  /** The "next stream" card. A plain <div> without a role, so it is located by class. */
  readonly nextStream: Locator;

  constructor(private readonly page: Page) {
    this.nextStream = page.locator('.schedule-next');
  }

  async goto(language: 'ua' | 'en' = 'ua'): Promise<void> {
    await this.page.goto(language === 'en' ? '/en/schedule' : '/schedule');
  }

  /**
   * Links in the "next stream" card to the page of stream `number` (e.g. "022") in `language`.
   * Matched by href, not by role and name: the link text is free-form ("#022", the topic, "details").
   * The whole path is compared, because "/streams/022" is also a part of "/en/streams/022".
   */
  streamLinks(number: string, language: 'ua' | 'en'): Locator {
    const path = `${language === 'en' ? '/en' : ''}/streams/${number}`;
    return this.nextStream.locator(`a[href="${path}"], a[href="${path}.html"]`);
  }
}
