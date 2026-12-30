import type { Locator, Page } from '@playwright/test';

/** Home page, / and /en/. */
export class HomePage {
  readonly heading: Locator;
  /** The card with the next stream. A plain <div> without a role, so it is located by class. */
  readonly nextStream: Locator;
  /** The hero's main button. Scoped by class: the next stream card may link to Telegram too. */
  readonly joinTelegram: Locator;
  /** "What we talk about" chips: links to the streams list with a topic chosen. Matched by href, the block has no label. */
  readonly topicLinks: Locator;
  /** "Where to find us" block. No landmark or label of its own, so it is located by class. */
  private readonly channels: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.nextStream = page.locator('.home-hero .next');
    this.joinTelegram = page.locator('.home-hero .actions').getByRole('link', { name: /^(Приєднатись у Telegram|Join on Telegram)$/ });
    this.topicLinks = page.locator('a[href*="/streams/?topic="]');
    this.channels = page.locator('.home-section .channels');
  }

  async goto(language: 'ua' | 'en' = 'ua') {
    return this.page.goto(language === 'en' ? '/en/' : '/');
  }

  /** A channel's link starts with the channel name, followed by a short description. */
  channel(name: string): Locator {
    return this.channels.getByRole('link', { name: new RegExp(`^${name}`) });
  }

  get channelLinks(): Locator {
    return this.channels.getByRole('link');
  }
}
