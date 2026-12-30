import { test, expect } from './fixtures';

/** Site search (docs/test-cases/TC-SRCH-*.md). The index is built with the site and searched in the browser. */

const languages = [
  { code: 'ua', prefix: '', home: '/', speaker: 'Каюнко', noResults: 'Нічого не знайдено за запитом' },
  { code: 'en', prefix: '/en', home: '/en/', speaker: 'Kaiunko', noResults: 'No results for' },
];

for (const { code, prefix, home, speaker, noResults } of languages) {
  test(`TC-SRCH-001 Search finds pages by title (${code})`, async ({ page, searchBox }) => {
    await page.goto(home);
    for (const { query, path } of [
      { query: 'Web Push API', path: `${prefix}/posts/2026-06-22-web-push-api` },
      { query: speaker, path: `${prefix}/speakers/yuliia-kaiunko` },
      { query: 'Temporal', path: `${prefix}/streams/028` },
    ]) {
      await searchBox.searchFor(query);
      await expect(searchBox.resultsFor(path).first(), `"${query}" finds ${path}`).toBeVisible();
    }
    await searchBox.resultsFor(`${prefix}/streams/028`).first().click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/streams/028(\\.html)?(#.*)?$`));
    await expect(page.getByRole('heading', { level: 1 })).toContainText('#028');
  });

  test(`TC-SRCH-003 Search says when nothing is found (${code})`, async ({ page, searchBox }) => {
    await page.goto(home);
    await searchBox.searchFor('qqzzxx');
    await expect(searchBox.noResults).toContainText(noResults);
    await expect(searchBox.results).toHaveCount(0);
  });
}

test('TC-SRCH-002 Transcripts and chats are not in the search results', async ({ page, searchBox }) => {
  // Words that viewers and captions use, but no stream page does. First make sure they are still there,
  // otherwise "nothing found" would prove nothing.
  const onlyThere = [
    { word: 'мастадонт', source: '/streams/032/chat' },
    { word: 'дофіга', source: '/streams/001/transcript' },
  ];
  await page.goto('/');
  for (const { word, source } of onlyThere) {
    expect(await (await page.request.get(source)).text(), `${source} contains "${word}"`).toContain(word);
    await searchBox.searchFor(word);
    await expect(searchBox.noResults, word).toContainText(word);
  }
  // A common word gives many results; none of them is a transcript or a chat.
  await searchBox.searchFor('транскрипт');
  await expect(searchBox.results.first()).toBeVisible();
  const hrefs = await searchBox.results.evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(hrefs.filter((href) => /\/(transcript|chat)(#|$)/.test(href!))).toEqual([]);
});
