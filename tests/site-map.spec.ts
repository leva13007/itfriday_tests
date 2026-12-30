import { test, expect } from './fixtures';
import { counterpart, crawlSite, internalHrefs, isEnglish, links, normalisePath, type SitePage } from './support/site-map';
import { expectedStreams, todayInKyiv } from './support/test-data';

/**
 * Checks that run over EVERY page of the site, found by crawling (see support/site-map.ts).
 * Cheap HTTP-level checks cover all pages instead of a sample: the cycle 1 report showed
 * that two of seven bugs were only found this way.
 *
 * Soft assertions (expect.soft) let one test report every failing page, not just the first.
 */

const ORIGIN = 'https://itfriday.community';

/** Timecode links ("0:35:23" → youtube.com/watch?v=…&t=2123s), in page order. */
function timecodes(html: string) {
  return links(html).flatMap(({ href, text }) => {
    const match = /^\d+:\d\d:\d\d$/.test(text) && href.match(/youtube\.com\/watch\?v=([\w-]+)&t=(\d+)s$/);
    return match ? [{ label: text, video: match[1], seconds: Number(match[2]) }] : [];
  });
}

/** The "Timecodes" section of a stream page, up to the next heading of the same level. */
function timecodeSection(html: string): string {
  return html.split(/<h2/).find((section) => /^[^>]*>(Таймкоди|Timecodes)/.test(section)) ?? '';
}

test.describe('Site map @sitemap', () => {
  let pages: SitePage[];

  test.beforeAll(async ({ playwright }) => {
    // 200 pages took over a minute on 2026-12-30, and every stream adds up to six.
    test.setTimeout(300_000);
    const request = await playwright.request.newContext({ baseURL: ORIGIN });
    pages = await crawlSite(request, ORIGIN);
  });

  const meta = (html: string, attribute: string, name: string) =>
    html.match(new RegExp(`<meta ${attribute}="${name}" content="([^"]*)"`))?.[1];

  test('Crawl finds pages in both languages', async () => {
    test.info().attach('site-map.json', { body: JSON.stringify(pages.map((p) => p.path), null, 2), contentType: 'application/json' });
    expect(pages.filter((p) => isEnglish(p.path)).length).toBeGreaterThan(10);
    expect(pages.filter((p) => !isEnglish(p.path)).length).toBeGreaterThan(10);
  });

  test('TC-LNK-001 Every page in the site map returns HTTP 200', async () => {
    for (const page of pages) {
      expect.soft(page.status, page.path).toBe(200);
    }
  });

  test('TC-I18N-005 Every UA page has an EN counterpart and vice versa', async () => {
    const paths = new Set(pages.map((p) => p.path));
    for (const page of pages) {
      expect.soft(paths.has(counterpart(page.path)), `${page.path} → ${counterpart(page.path)}`).toBe(true);
    }
  });

  test('TC-SEO-001 Every page has a unique, descriptive title', async () => {
    for (const language of ['ua', 'en'] as const) {
      const group = pages.filter((p) => isEnglish(p.path) === (language === 'en'));
      const suffix = language === 'en' ? ' | IT Friday' : " | ІТ П'ятниця";
      const titles = group.map((p) => ({ path: p.path, title: p.html.match(/<title>([^<]*)<\/title>/)?.[1]?.replace(/&#39;/g, "'") ?? '' }));
      for (const { path, title } of titles) {
        expect.soft(title, `${path}: title present`).not.toBe('');
        if (path !== '/' && path !== '/en/') expect.soft(title.endsWith(suffix), `${path}: "${title}" ends with "${suffix}"`).toBe(true);
      }
      const duplicates = titles.filter((t, i) => titles.findIndex((u) => u.title === t.title) !== i);
      expect.soft(duplicates, `${language}: duplicate titles`).toEqual([]);
    }
  });

  test('TC-SEO-002 Every page has its own meta description', async () => {
    for (const language of ['ua', 'en'] as const) {
      const group = pages.filter((p) => isEnglish(p.path) === (language === 'en'));
      const descriptions = new Set(group.map((p) => meta(p.html, 'name', 'description')));
      expect(descriptions.size, `${language}: distinct descriptions across ${group.length} pages`).toBe(group.length);
    }
  });

  test('TC-SEO-003 Page language attribute matches the content language', async () => {
    for (const page of pages) {
      const lang = page.html.match(/<html lang="([^"]+)"/)?.[1];
      expect.soft(lang, page.path).toBe(isEnglish(page.path) ? 'en-US' : 'uk-UA');
    }
  });

  test('TC-SEO-004 Open Graph type and image are present on every page', async ({ request }) => {
    const images = new Set<string>();
    for (const page of pages) {
      expect.soft(meta(page.html, 'property', 'og:type'), `${page.path}: og:type`).toBeTruthy();
      const image = meta(page.html, 'property', 'og:image');
      expect.soft(image, `${page.path}: og:image`).toMatch(/^https:\/\//);
      if (image) images.add(image);
    }
    for (const image of images) {
      const response = await request.get(image);
      expect.soft(response.status(), image).toBe(200);
      expect.soft(response.headers()['content-type'], image).toMatch(/^image\//);
    }
  });

  test('L-C09 Every #anchor link points to an existing heading', async () => {
    const byPath = new Map(pages.map((p) => [p.path, p.html]));
    for (const page of pages) {
      for (const href of internalHrefs(page.html)) {
        const hash = href.indexOf('#');
        if (hash < 0 || href.startsWith('http')) continue;
        const fragment = decodeURIComponent(href.slice(hash + 1));
        if (!fragment) continue;
        const target = hash === 0 ? page.path : normalisePath(href.slice(0, hash), page.path, ORIGIN);
        const html = target && byPath.get(target);
        if (!html) continue;
        expect.soft(html.includes(`id="${fragment}"`), `${page.path} → ${href}`).toBe(true);
      }
    }
  });

  test('L-C10 Every linked image, slide and PDF file responds', async ({ request }) => {
    const files = new Set<string>();
    for (const page of pages) {
      const sources = [...page.html.matchAll(/<img\s[^>]*src="([^"]+)"/g)].map((m) => m[1]);
      for (const href of [...internalHrefs(page.html), ...sources]) {
        const url = new URL(href, ORIGIN + page.path);
        if (url.origin === ORIGIN && normalisePath(href, page.path, ORIGIN) === null) files.add(url.pathname);
      }
    }
    expect(files.size).toBeGreaterThan(0);
    for (const file of files) {
      const response = await request.head(file);
      expect.soft(response.status(), file).toBe(200);
    }
  });

  test('L-C12 No links use a scheme that browsers block (e.g. chrome://)', async () => {
    const blocked = pages.flatMap((page) =>
      internalHrefs(page.html)
        .filter((href) => /^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?|mailto|tel):/i.test(href))
        .map((href) => `${page.path} → ${href}`),
    );
    expect(blocked).toEqual([]);
  });

  test('TC-I18N-009 Links lead to pages in the same language', async () => {
    const wrong: { link: string; href: string }[] = [];
    for (const page of pages) {
      for (const { href, text } of links(page.html)) {
        const target = normalisePath(href, page.path, ORIGIN);
        if (!target || isEnglish(target) === isEnglish(page.path)) continue; // null: another site, or a file shared by both languages
        if (target === counterpart(page.path)) {
          // Links that name the other language: the header switcher, the footer, "Ukrainian version of this page"…
          if (/English|Ukrainian|англійськ|українськ/i.test(text)) continue;
          // …and the Ukrainian original of a transcript or a chat, which are not translated.
          if (/\/(transcript|chat)$/.test(page.path)) continue;
        }
        wrong.push({ link: `${page.path} → ${href} ("${text}")`, href });
      }
    }
    const known = wrong.filter(({ href }) => href === ORIGIN);
    expect(wrong.filter((link) => !known.includes(link)).map(({ link }) => link)).toEqual([]);

    // Known bug: "itfriday.community" in the host's details on EN pages opens the Ukrainian home page.
    test.info().annotations.push({ type: 'issue', description: 'BUG-010' });
    test.fail();
    expect(known.map(({ link }) => link)).toEqual([]);
  });

  test('TC-STR-009 Every stream has a transcript', async () => {
    const byPath = new Map(pages.map((p) => [p.path, p]));
    // A new stream gets its transcript some time after the broadcast.
    const weekAgo = new Date(Date.parse(todayInKyiv()) - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    for (const { number } of expectedStreams.filter((stream) => stream.date <= weekAgo)) {
      for (const prefix of ['', '/en']) {
        const streamPath = `${prefix}/streams/${number}`;
        const targets = internalHrefs(byPath.get(streamPath)?.html ?? '').map((href) => normalisePath(href, streamPath, ORIGIN));
        expect.soft(targets, `${streamPath} links to its transcript`).toContain(`${streamPath}/transcript`);
        const transcript = byPath.get(`${streamPath}/transcript`)?.html ?? '';
        expect.soft(transcript.match(/<h1[^>]*>([^<]*)/)?.[1], `${streamPath}/transcript heading`).toContain(`#${number}`);
        if (prefix) {
          expect.soft(internalHrefs(transcript), `${streamPath}/transcript links to the original`).toContain(`/streams/${number}/transcript`);
        } else {
          expect.soft(timecodes(transcript).length, `${streamPath}/transcript is a full text`).toBeGreaterThan(20);
        }
      }
    }
  });

  test('TC-STR-010 Timecodes open the right moment of the right video', async () => {
    // Thousands of links: problems are collected and compared once, which keeps the report readable.
    const problems: string[] = [];
    let checked = 0;
    for (const { number, youtubeId } of expectedStreams) {
      const counts: number[] = [];
      for (const path of [`/streams/${number}`, `/en/streams/${number}`, `/streams/${number}/transcript`]) {
        const html = pages.find((p) => p.path === path)?.html ?? '';
        for (const { label, video, seconds } of timecodes(html)) {
          checked++;
          const [h, m, s] = label.split(':').map(Number);
          if (seconds !== h * 3600 + m * 60 + s) problems.push(`${path}: ${label} opens second ${seconds}`);
          if (video !== youtubeId) problems.push(`${path}: ${label} opens video ${video}`);
        }
        // Key takeaways refer to any moment; the list of timecodes and the transcript go in order.
        const inOrder = timecodes(path.endsWith('/transcript') ? html : timecodeSection(html));
        inOrder.forEach(({ label, seconds }, i) => {
          if (i && seconds < inOrder[i - 1].seconds) problems.push(`${path}: ${label} is after ${inOrder[i - 1].label}`);
        });
        counts.push(inOrder.length);
      }
      if (counts[0] !== counts[1]) problems.push(`#${number}: ${counts[0]} timecodes in UA, ${counts[1]} in EN`);
    }
    expect(problems).toEqual([]);
    expect(checked, 'timecodes checked').toBeGreaterThan(1000);
  });

  test('TC-STR-011 Chat pages show the messages of their stream', async () => {
    const chats = pages.filter((p) => /^\/streams\/\d{3}\/chat$/.test(p.path));
    expect(chats.length).toBeGreaterThan(0);
    for (const { path, html } of chats) {
      const number = path.match(/\d{3}/)![0];
      expect.soft(html.match(/<h1[^>]*>([^<]*)/)?.[1], `${path} heading`).toContain(`#${number}`);
      expect.soft((html.match(/<strong>@/g) ?? []).length, `${path}: messages`).toBeGreaterThan(4);
      expect.soft(internalHrefs(html), `${path} links back to the stream`).toContain(`/streams/${number}`);
      const english = pages.find((p) => p.path === counterpart(path))?.html ?? '';
      expect.soft(internalHrefs(english), `${counterpart(path)} links to the original`).toContain(path);
    }
  });

  test('TC-I18N-007 Language switcher points to the counterpart on every page', async ({ page }) => {
    test.setTimeout(180_000);
    for (const { path } of pages) {
      await page.goto(path);
      // The switcher's links are rendered in the browser (not in the static HTML), hidden until opened.
      const href = await page.locator('.VPNavBarTranslations a').first().getAttribute('href');
      const target = href ? normalisePath(href, path, ORIGIN) : null;
      expect.soft(target, path).toBe(counterpart(path));
    }
  });
});
