import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { citations, topicReadings } from './coverage';
import primaries from './primaries.json' with { type: 'json' };
import companions from './companions.json' with { type: 'json' };

test('the public index covers the reading pages and each published document once', () => {
  const { records, counts } = JSON.parse(readFileSync('build/site-index.json', 'utf8')) as {
    records: { id: string; kind: string; route: string; title: string; text: string }[];
    counts: Record<string, number>;
  };
  expect(new Set(records.map(record => record.id)).size).toBe(records.length);
  const routes = new Map(records.map(record => [record.route, record]));
  expect(routes.size).toBe(records.length);
  expect(counts).toEqual({
    section: 7, page: 22, series: 8, entry: 57, 'primary-document': 57,
    'companion-document': 27, total: 178
  });
  expect(records).toHaveLength(counts.total);
  for (const [kind, total] of Object.entries(counts)) {
    if (kind !== 'total') expect(records.filter(record => record.kind === kind), kind).toHaveLength(total);
  }
  expect(routes.get('/')?.kind).toBe('page');
  expect(routes.get('/my-story/')).toMatchObject({ kind: 'page', title: 'About' });
  expect(routes.get('/infrastructure/')).toMatchObject({ kind: 'page', title: 'Infrastructure' });
  expect(routes.get('/support/')).toMatchObject({ kind: 'page', title: 'Support' });
  expect(routes.get('/support/institutional-stewardship/')).toMatchObject({
    kind: 'page', title: 'Institutional Stewardship'
  });
  expect(routes.get('/publications/')?.kind).toBe('section');
  for (const slug of Object.keys(topicReadings)) {
    expect(routes.get('/publications/topics/' + slug + '/')?.kind, slug).toBe('section');
  }
  for (const { family, address } of citations) {
    if (!['platform', 'licensing', 'reader'].includes(family)) continue;
    const slug = address.split('/').at(-1);
    const path = family === 'reader' ? 'reader-paths/' + slug : slug;
    expect(routes.get('/publications/' + path + '/')?.kind, address).toBe('page');
  }
  for (const [series, entries] of Object.entries(primaries)) {
    const base = '/publications/' + series + '/';
    expect(routes.get(base)?.kind).toBe('series');
    const landing = citations.find(row => row.family === 'landing' && row.series === series)!;
    expect(routes.get(base)?.text, base).toContain(landing.doi);
    for (const [slug, excerpt] of entries) {
      const path = base + slug + '/';
      expect(routes.get(path)?.kind).toBe('entry');
      const primary = routes.get(path + '#primary');
      const citation = citations.find(row => row.address.endsWith('#series/' + series + '/' + slug));
      expect(primary?.title, path).toBe(citation?.heading);
      expect(primary?.kind, path).toBe('primary-document');
      expect(primary?.text, path).toContain(excerpt);
    }
  }
  for (const [slug, excerpt] of Object.entries(companions)) {
    const companion = routes.get('/publications/' + slug + '/');
    expect(companion?.kind, slug).toBe('companion-document');
    expect(companion?.text, slug).toContain(excerpt);
  }
});

test('narrow a saved search, reopen it and follow a companion text match', async ({ page, browser }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto('/#page/site-index/signed%20text');
  const query = page.getByRole('searchbox');
  await expect(query).toHaveValue('signed text', { timeout: 1500 });
  await expect(page.getByRole('link', { name: 'Searching Signed Text', exact: true }).first()).toBeVisible();
  await query.fill('sequence-theory cautions');
  await page.getByRole('combobox').selectOption('companion-document');
  const fresh = await browser.newPage();
  await fresh.goto(page.url());
  await expect(fresh.getByRole('searchbox')).toHaveValue('sequence-theory cautions');
  await expect(fresh.getByRole('combobox')).toHaveValue('companion-document');
  await fresh.getByRole('link', { name: 'Formal SignWriting Technical Notes', exact: true }).click();
  await expect(fresh.locator('article h1')).toHaveText('Formal SignWriting Technical Notes');
  await expect(fresh.locator('article')).toContainText('sequence-theory cautions');
  await fresh.close();
});

test('a filtered search shows only companions and clears stale results on a miss', async ({ page }) => {
  await page.goto('/#page/site-index/k%3Acompanion-document/q%3Atechnical%20notes');
  const results = page.getByRole('list', { name: 'Search results' });
  await expect(results.getByRole('link', { name: 'Searching Signed Text Technical Notes' })).toBeVisible();
  for (const link of await results.getByRole('link').all()) {
    const path = (await link.getAttribute('href'))!.slice('/publications/'.length, -1);
    expect(Object.hasOwn(companions, path), path).toBe(true);
  }
  await page.getByRole('searchbox').fill('absentwordxyz');
  await expect(page.getByRole('status')).toContainText('No results', { timeout: 1000 });
  await expect(results.getByRole('link')).toHaveCount(0);
});

test('a saved SignWriting symbol finds the documents containing it', async ({ page }) => {
  await page.goto('/#page/site-index/q%3A' + encodeURIComponent('𝠀'));
  const links = page.getByRole('list', { name: 'Search results' }).getByRole('link');
  await expect(links).toHaveCount(3, { timeout: 1500 });
  expect((await links.allTextContents()).sort()).toEqual([
    'FSW and SWU', 'FSW and SWU Technical Notes', 'Human Writing and Machine Encoding'
  ]);
});
