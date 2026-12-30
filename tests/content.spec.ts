import { test, expect } from './fixtures';
import { channels } from './support/site-nav';
import { expectedStreams } from './support/test-data';

/**
 * Content test cases: lists, stream and speaker pages, wiki, 404, external links.
 * Each test title starts with the TC ID (docs/test-cases/).
 */

test.describe('Lists link to every detail page', () => {
  test('TC-STR-001 Streams list links to every published stream page', async ({ streamsList }) => {
    for (const language of ['ua', 'en'] as const) {
      await streamsList.goto(language);
      const numbers = await streamsList.streamNumbers();
      const newest = Math.max(...numbers);
      // Every number from 1 to the newest appears exactly once, newest first.
      expect(numbers, language).toEqual(Array.from({ length: newest }, (_, i) => newest - i));
      const prefix = language === 'en' ? '/en/streams/' : '/streams/';
      for (const href of await streamsList.rows.locator('td:first-child a').evaluateAll((links) => links.map((a) => a.getAttribute('href')))) {
        expect.soft(href, language).toMatch(new RegExp(`^${prefix}\\d{3}`));
      }
    }
  });

  test('TC-SPK-001 Speakers list links to every speaker profile', async ({ page }) => {
    for (const prefix of ['', '/en']) {
      await page.goto(`${prefix}/speakers`);
      const cards = page.locator(`.vp-doc a[href^="${prefix}/speakers/"]`);
      const hrefs = [...new Set(await cards.evaluateAll((links) => links.map((a) => a.getAttribute('href'))))];
      expect(hrefs.length, prefix || '/').toBeGreaterThan(0);
      const photos = page.locator('.vp-doc img');
      for (const photo of await photos.all()) {
        await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      }
      for (const href of hrefs) {
        const response = await page.request.get(href!);
        expect.soft(response.status(), href!).toBe(200);
      }
    }
  });

  test('TC-PST-001 Posts list links to every post', async ({ page }) => {
    for (const prefix of ['', '/en']) {
      await page.goto(`${prefix}/posts/`);
      const links = page.locator('.vp-doc table tbody tr a');
      const count = await links.count();
      expect(count, prefix || '/').toBeGreaterThan(0);
      for (let i = 0; i < count; i++) {
        const listTitle = (await links.nth(i).innerText()).trim();
        await links.nth(i).click();
        // The list may show a shortened title, so the heading only has to start with it.
        await expect(page.locator('.vp-doc h1')).toContainText(listTitle);
        await page.goBack();
      }
    }
  });
});

test.describe('Topic filter', () => {
  for (const language of ['ua', 'en'] as const) {
    test(`TC-STR-012 Topic filter shows only the streams of the chosen topic (${language})`, async ({ page, streamsList }) => {
      await streamsList.goto(language);
      // The unfiltered table names the topic of every stream: that is what the filter must agree with.
      const all = await streamsList.rows.evaluateAll((rows) =>
        rows.map((row) => ({ number: row.querySelectorAll('td')[0].textContent!.trim(), topic: row.querySelectorAll('td')[3].textContent!.trim() })),
      );
      const chips = (await streamsList.topicChips.allInnerTexts()).map((text) => {
        const [, label, count] = text.trim().match(/^(.+?)\s+(\d+)$/)!;
        return { label, count: Number(count) };
      });
      expect(chips[0].count, 'the "All" chip counts every stream').toBe(all.length);
      expect(chips.slice(1).map((chip) => chip.label).sort(), 'one chip per topic').toEqual([...new Set(all.map((s) => s.topic))].sort());

      for (const [i, { label, count }] of chips.entries()) {
        if (i === 0) continue;
        await streamsList.topicChips.nth(i).click();
        await expect(streamsList.topicChips.nth(i)).toHaveAttribute('aria-pressed', 'true');
        const expected = all.filter((s) => s.topic === label).map((s) => s.number);
        await expect(streamsList.rows.locator('td:first-child'), label).toHaveText(expected);
        expect.soft(count, `count on "${label}"`).toBe(expected.length);
      }
      await streamsList.topicChips.first().click();
      await expect(streamsList.rows).toHaveCount(all.length);
      await expect(page).toHaveURL(/\/streams\/$/);
    });

    test(`TC-STR-014 Topic links on the home page open the filtered streams list (${language})`, async ({ page, homePage, streamsList }) => {
      await homePage.goto(language);
      const topics = await homePage.topicLinks.evaluateAll((links) =>
        links.map((a) => ({ href: a.getAttribute('href')!, label: a.textContent!.replace(/\s*\d+\s*$/, '').trim() })),
      );
      expect(topics.length).toBeGreaterThan(1);
      for (const { href, label } of topics) {
        await page.goto(href);
        const pressed = streamsList.topicChips.and(page.locator('[aria-pressed="true"]'));
        await expect(pressed, href).toHaveCount(1);
        await expect(pressed, href).toContainText(label);
      }
    });
  }
});

test.describe('Next stream card', () => {
  // The site works out the state of the card from the browser's clock, so each state gets a fixed time.
  const streamed = expectedStreams.find((stream) => stream.number === '033')!; // Friday 25 December 2026, 19:00 London
  const states = [
    { name: 'announced', now: '2026-12-24T12:00:00Z' },
    { name: 'live', now: '2026-12-25T19:30:00Z' },
    // A Saturday far in the future, so that no announced stream gets in the way.
    { name: 'not announced', now: '2030-01-05T12:00:00Z' },
  ] as const;

  for (const { name, now } of states) {
    test(`TC-STR-013 Next stream card shows the right state: ${name}`, async ({ page, homePage, schedulePage }) => {
      await page.clock.setFixedTime(new Date(now));
      for (const language of ['ua', 'en'] as const) {
        const ua = language === 'ua';
        for (const { where, open, card } of [
          { where: 'home', open: () => homePage.goto(language), card: homePage.nextStream },
          { where: 'schedule', open: () => schedulePage.goto(language), card: schedulePage.nextStream },
        ]) {
          await open();
          const calendar = card.locator('a[href*="calendar.google.com"]');
          const video = card.locator(`a[href*="${streamed.youtubeId}"]`);
          const label = `${language} ${where}`;
          if (name === 'announced') {
            await expect.soft(card, label).toContainText(ua ? 'пт, 25 грудня' : 'Fri, December 25');
            await expect.soft(card, label).toContainText('19:00 London / 21:00 Kyiv');
            await expect.soft(card, label).toContainText(streamed.title[language]);
            await expect.soft(calendar, `${label}: calendar event at 19:00 London`).toHaveAttribute('href', /dates=20261225T190000Z/);
          } else if (name === 'live') {
            await expect.soft(card, label).toContainText(ua ? 'Зараз в ефірі' : 'Live now');
            await expect.soft(video, `${label}: link to the broadcast`).toBeVisible();
            await expect.soft(calendar, `${label}: too late for a calendar event`).toHaveCount(0);
          } else {
            await expect.soft(card, label).toContainText(ua ? 'пт, 11 січня' : 'Fri, January 11');
            await expect.soft(card, label).toContainText('19:00 London / 21:00 Kyiv');
            await expect.soft(card.locator(`a[href="${channels.Telegram}"]`), `${label}: link to the announcements`).toBeVisible();
            await expect.soft(calendar, `${label}: nothing to add to a calendar`).toHaveCount(0);
          }
        }
      }
    });
  }
});

test.describe('Stream and speaker pages', () => {
  test('TC-STR-002 Stream page shows its key information', async ({ streamPage }) => {
    await streamPage.goto('022');
    await expect(streamPage.heading).toHaveText(/^#022 — /);
    await expect(streamPage.cover).toBeVisible();
    await expect.poll(() => streamPage.isCoverLoaded(), { timeout: 15_000 }).toBe(true);
    for (const label of ['Дата:', 'Формат:', 'Гість:']) {
      await expect(streamPage.content).toContainText(label);
    }
    await expect(streamPage.youtubeLinks.first()).toHaveAttribute('href', /youtube\.com/);
    await expect(streamPage.speakerLinks.first()).toBeVisible();
  });

  test('TC-STR-003 Speaker link on a stream page opens the right profile', async ({ page, streamPage, speakerPage }) => {
    await streamPage.goto('022');
    await streamPage.speakerLinks.filter({ hasText: 'Сергій Литвин' }).first().click();
    await expect(page).toHaveURL(/\/speakers\/serhii-lytvyn(\.html)?$/);
    await expect(speakerPage.heading).toHaveText(/Сергій Литвин/);
  });

  test('TC-STR-008 Video cover plays the recording on the stream page', async ({ page, streamPage }) => {
    // YouTube is blocked, so that runs don't add views to the recording: the test checks that the
    // right player is put on the page, not YouTube itself. Routing turns off the browser cache,
    // which is acceptable here because the test opens only two pages.
    await page.route(/youtube(-nocookie)?\.com|ytimg\.com/, (route) => route.abort());
    const { number, youtubeId } = expectedStreams.find((stream) => stream.number === '022')!;

    for (const language of ['ua', 'en'] as const) {
      await streamPage.goto(number, language);
      const url = page.url();
      // Without JavaScript the cover is a plain link to the same video.
      await expect(streamPage.videoCover, `${language}: cover`).toHaveAttribute('href', new RegExp(`youtube\\.com/watch\\?v=${youtubeId}$`));
      await expect(streamPage.videoPlayer, `${language}: no player before the click`).toHaveCount(0);

      await streamPage.videoCover.click();
      await expect(streamPage.videoPlayer, `${language}: player`).toHaveAttribute('src', new RegExp(`/embed/${youtubeId}\\b`));
      await expect(streamPage.videoCover, `${language}: cover is replaced`).toHaveCount(0);
      expect(page.url(), `${language}: the visitor stays on the page`).toBe(url);
    }
  });

  test('TC-SPK-002 Speaker profile links to the speaker\'s streams', async ({ page, speakerPage }) => {
    await speakerPage.goto('serhii-lytvyn');
    await expect.poll(() => speakerPage.photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.locator('.vp-doc a[href*="linkedin.com"]')).toBeVisible();
    await speakerPage.streamLinks.filter({ hasText: '#022' }).click();
    await expect(page).toHaveURL(/\/streams\/022(\.html)?$/);
    await page.goBack();
    await speakerPage.backToSpeakers.click();
    await expect(page).toHaveURL(/\/speakers(\.html)?$/);
  });

  test('TC-STR-004 Stream list, stream pages and speaker profiles agree on who spoke where', async ({ page, streamsList }) => {
    test.setTimeout(120_000);

    for (const language of ['ua', 'en'] as const) {
      const prefix = language === 'en' ? '/en' : '';
      // 1. Who spoke at which stream, according to the streams list.
      await streamsList.goto(language);
      const listed = await streamsList.rows.evaluateAll((rows) =>
        rows.map((row) => ({
          number: row.querySelector('td')!.textContent!.trim(),
          speakers: [...row.querySelectorAll('a[href*="/speakers/"]')].map((a) => a.getAttribute('href')!.match(/speakers\/([a-z-]+)/)![1]),
        })),
      );

      // 2. Each stream page links the same speakers.
      const bySpeaker = new Map<string, Set<string>>();
      for (const { number, speakers } of listed) {
        await page.goto(`${prefix}/streams/${number}`);
        const onPage = await page.locator('.vp-doc a[href*="/speakers/"]').evaluateAll((links) =>
          links.map((a) => a.getAttribute('href')!.match(/speakers\/([a-z-]+)/)![1]),
        );
        for (const speaker of speakers) {
          expect.soft(onPage, `${language} #${number}: stream page links ${speaker}`).toContain(speaker);
          if (!bySpeaker.has(speaker)) bySpeaker.set(speaker, new Set());
          bySpeaker.get(speaker)!.add(number);
        }
      }

      // 3. Each speaker profile lists exactly the streams the list says they spoke at.
      for (const [speaker, numbers] of bySpeaker) {
        await page.goto(`${prefix}/speakers/${speaker}`);
        const onProfile = await page.locator('.vp-doc table a[href*="/streams/"]').evaluateAll((links) =>
          links.map((a) => a.getAttribute('href')!.match(/streams\/(\d{3})/)![1]),
        );
        expect.soft(onProfile.sort(), `${language} ${speaker}: streams on profile`).toEqual([...numbers].sort());
      }
    }
  });
});

test.describe('Wiki', () => {
  const documents = {
    ua: ['Огляд', 'Місія', 'Цінності', 'Формати стрімів', 'Управління'],
    en: ['Overview', 'Mission', 'Values', 'Stream Formats', 'Governance'],
  };

  test('TC-WIKI-001 Wiki sidebar lists all documents in order', async ({ wikiPage }) => {
    await wikiPage.goto('mission');
    await expect(wikiPage.groupTitle).toHaveText('Документи');
    await expect(wikiPage.items).toHaveText(documents.ua);
    await wikiPage.goto('mission', 'en');
    await expect(wikiPage.groupTitle).toHaveText('Documents');
    await expect(wikiPage.items).toHaveText(documents.en);
  });

  test('TC-WIKI-002 Wiki sidebar links open the right document and highlight it', async ({ page, wikiPage }) => {
    await wikiPage.goto('mission');
    await expect(wikiPage.item('Місія')).toHaveClass(/is-active/);
    for (const [name, slug] of [['Огляд', ''], ['Цінності', 'values'], ['Формати стрімів', 'formats'], ['Управління', 'governance']]) {
      await wikiPage.link(name).click();
      await expect(page).toHaveURL(new RegExp(`/wiki/${slug}(\\.html)?$`));
      await expect(wikiPage.item(name)).toHaveClass(/is-active/);
      await expect(wikiPage.activeItems).toHaveCount(1);
    }
  });

  test('TC-WIKI-003 Wiki sidebar is reachable on mobile @mobile', async ({ page, wikiPage }) => {
    await wikiPage.goto('mission');
    await expect(wikiPage.sidebar).not.toHaveClass(/open/);
    await wikiPage.mobileMenuButton.click();
    await expect(wikiPage.sidebar).toHaveClass(/open/);
    await wikiPage.link('Управління').click();
    await expect(page).toHaveURL(/\/wiki\/governance(\.html)?$/);
    await expect(wikiPage.sidebar).not.toHaveClass(/open/);
  });
});

test.describe('Errors and external links', () => {
  test('TC-ERR-001 Unknown URL shows a 404 page with a way back home', async ({ page, notFound }) => {
    for (const [url, home] of [['/does-not-exist', /itfriday\.community\/$/], ['/streams/999', /itfriday\.community\/$/], ['/en/does-not-exist', /\/en\/$/]] as const) {
      const response = await page.goto(url);
      expect(response?.status(), url).toBe(404);
      await expect(page.locator('.VPNav')).toBeVisible();
      await expect(notFound.title).toBeVisible();
      await notFound.homeLink.click();
      await expect(page, url).toHaveURL(home);
    }
  });

  test('TC-ERR-002 Repo files are not published as pages', async ({ request }) => {
    // Not linked anywhere, so the crawled site map can't find them: checked by URL.
    for (const url of ['/README', '/README.html', '/CLAUDE', '/CLAUDE.html', '/AGENTS', '/CHANGELOG', '/notes/README']) {
      const response = await request.get(url);
      expect.soft(response.status(), url).toBe(404);
    }
  });

  test('TC-LNK-002 Home page links point to the community channels', async ({ page, homePage }) => {
    for (const language of ['ua', 'en'] as const) {
      await homePage.goto(language);
      await expect(homePage.joinTelegram).toHaveAttribute('href', channels.Telegram);
      await expect(homePage.channelLinks).toHaveCount(Object.keys(channels).length);
      for (const [name, href] of Object.entries(channels)) {
        await expect(homePage.channel(name), `${language}: ${name}`).toHaveAttribute('href', href);
      }
    }
    // Only the invite pages are checked over HTTP; LinkedIn blocks automated requests (see TC-LNK-005).
    const telegram = await page.request.get(channels.Telegram);
    expect(await telegram.text()).toContain('tgme_page');
    const discord = await page.request.get('https://discord.com/api/v10/invites/ZpWpDQq2EP');
    expect(discord.status(), 'Discord invite is valid').toBe(200);
  });

  test('TC-LNK-003 Header social icons point to the community channels', async ({ page }) => {
    const expected = [channels.YouTube, channels.Twitch, channels.LinkedIn, channels.Discord, channels.Telegram];
    for (const home of ['/', '/en/']) {
      await page.goto(home);
      const hrefs = await page.locator('.VPNavBarSocialLinks a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
      expect(hrefs, home).toEqual(expected);
    }
  });

  test('TC-LNK-004 External links open in a new tab', async ({ page }) => {
    for (const path of ['/', '/streams/022', '/speakers/serhii-lytvyn']) {
      await page.goto(path);
      // The video cover on a stream page is a link only as a fallback: a click plays the video in place (TC-STR-008).
      const external = page.locator('.VPContent a[href^="http"]:not([href*="//itfriday.community"]):not(.facade)');
      expect(await external.count(), path).toBeGreaterThan(0);
      for (const link of await external.all()) {
        await expect.soft(link, `${path}: ${await link.getAttribute('href')}`).toHaveAttribute('target', '_blank');
      }
    }
  });
});
