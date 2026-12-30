import { test as base } from '@playwright/test';
import { Footer } from './pages/Footer';
import { Header } from './pages/Header';
import { HomePage } from './pages/HomePage';
import { MobileMenu } from './pages/MobileMenu';
import { NotFoundPage } from './pages/NotFoundPage';
import { SchedulePage } from './pages/SchedulePage';
import { SearchBox } from './pages/SearchBox';
import { SpeakerPage } from './pages/SpeakerPage';
import { StreamPage } from './pages/StreamPage';
import { StreamsListPage } from './pages/StreamsListPage';
import { WikiPage } from './pages/WikiPage';

type PageObjects = {
  header: Header;
  footer: Footer;
  homePage: HomePage;
  mobileMenu: MobileMenu;
  streamsList: StreamsListPage;
  streamPage: StreamPage;
  speakerPage: SpeakerPage;
  notFound: NotFoundPage;
  schedulePage: SchedulePage;
  searchBox: SearchBox;
  wikiPage: WikiPage;
};

/**
 * `test` with page objects as fixtures: a test asks for `header`, `streamPage`, …
 * by name and gets an instance bound to its own `page`.
 */
export const test = base.extend<PageObjects>({
  /**
   * The site counts visits with Umami. Test runs would show up there as spikes of fake visits,
   * so tracking is switched off with Umami's own opt-out flag, in every page of the context.
   * Not with context.route(): routing turns off the browser cache, so every page load would
   * download all scripts again, and GitHub Pages starts to answer 429 (too many requests).
   */
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      try {
        localStorage.setItem('umami.disabled', '1');
      } catch {
        // Pages without storage (about:blank, sandboxed frames) don't run the tracker either.
      }
    });
    await use(context);
  },
  /**
   * The site is a VitePress SPA: the server sends static HTML, then Vue "hydrates" it.
   * A click that lands before hydration can be lost (seen as a flaky TC-PST-001), so every
   * full page load waits until the Vue app is mounted on #app.
   */
  page: async ({ page }, use) => {
    const waitForHydration = () =>
      page.waitForFunction(() => !!(document.querySelector('#app') as { __vue_app__?: unknown } | null)?.__vue_app__);
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      // Without this, a rate limit looks like a hydration timeout.
      if (response?.status() === 429) throw new Error(`GitHub Pages rate limit (429) on ${url}: wait a few minutes and run again`);
      await waitForHydration();
      return response;
    };
    page.reload = async (options) => {
      const response = await reload(options);
      await waitForHydration();
      return response;
    };
    await use(page);
  },
  header: async ({ page }, use) => use(new Header(page)),
  footer: async ({ page }, use) => use(new Footer(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  mobileMenu: async ({ page }, use) => use(new MobileMenu(page)),
  streamsList: async ({ page }, use) => use(new StreamsListPage(page)),
  streamPage: async ({ page }, use) => use(new StreamPage(page)),
  speakerPage: async ({ page }, use) => use(new SpeakerPage(page)),
  notFound: async ({ page }, use) => use(new NotFoundPage(page)),
  schedulePage: async ({ page }, use) => use(new SchedulePage(page)),
  searchBox: async ({ page }, use) => use(new SearchBox(page)),
  wikiPage: async ({ page }, use) => use(new WikiPage(page)),
});

export { expect } from '@playwright/test';
