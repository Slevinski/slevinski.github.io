import { expect, test } from '@playwright/test';
import { citations } from './coverage';
import primaries from './primaries.json' with { type: 'json' };

test('the collection citation lists all eight Series in Publications', async ({ page }) => {
  await page.goto('/#series');
  await expect(page).toHaveURL('/publications/#series', { timeout: 1000 });
  const landings = citations.filter(row => row.family === 'landing');
  expect(landings).toHaveLength(8);
  // primaries.json follows the archived manifest, while citations are sorted by URL.
  const rows = page.getByRole('region', { name: 'Series', exact: true }).getByRole('listitem');
  await expect(rows).toHaveCount(8);
  for (const [index, series] of Object.keys(primaries).entries()) {
    const { heading } = landings.find(item => item.series === series)!;
    await expect(rows.nth(index).getByRole('link', { name: heading, exact: true }))
      .toHaveAttribute('href', `/publications/${series}/`);
    await expect(rows.nth(index).getByRole('paragraph')).toHaveText(/\S/);
  }
});

test('a saved Unicode and SignWriting series opens the published description and local reader on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#series/unicode-and-signwriting');
  await expect(page).toHaveURL('/publications/unicode-and-signwriting/');
  await page.reload();
  await page.getByText('Series description', { exact: true }).press('Enter');
  await expect(page.getByText(/The standards and compatibility series/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole('link', { name: 'Facial Orthography Boundary', exact: true }).press('Enter');
  await expect(page).toHaveURL('/publications/unicode-and-signwriting/facial-orthography-boundary/');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unicode and SignWriting');
});

test('the released encoding slug opens the current paper, distinct from the Formal SignWriting landing', async ({ page }) => {
  await page.goto('/#series/formal-signwriting/encoding-authority-and-stability/primary');
  await expect(page).toHaveURL('/publications/formal-signwriting/encoding-stewardship-and-stability/', { timeout: 1000 });
  await page.getByRole('link', { name: 'Formal SignWriting', exact: true }).click();
  await expect(page).toHaveURL('/publications/formal-signwriting/');
  await page.getByRole('link', { name: 'Formal SignWriting', exact: true }).click();
  await expect(page).toHaveURL('/publications/formal-signwriting/formal-signwriting/');
  await expect(page.locator('article h1')).toHaveText('Formal SignWriting');
});

const introductions = {
  foundations: 'The conceptual foundation for Sutton SignWriting',
  'evidence-and-adoption': 'The empirical evidence and adoption series',
  'formal-signwriting': 'The technical text-model series',
  'infrastructure-and-program': 'The stewardship and program-design series',
  'language-and-literacy-research': 'The language and literacy research-program series',
  'signed-language-writing-critical-review': 'The critical-method and review series',
  'unicode-and-signwriting': 'The standards and compatibility series',
  'writing-and-representation': 'The writing-system theory series'
};

test.describe('static Series readers', () => {
  test.use({ javaScriptEnabled: false });

  for (const [slug, entries] of Object.entries(primaries)) {
    test(`${slug} lists each primary in reading order with its own text and citation`, async ({ page, request }) => {
      const path = `/publications/${slug}/`;
      const source = `https://github.com/sutton-signwriting/${slug}`;
      const landing = citations.find(row => row.family === 'landing' && row.series === slug)!;
      await page.goto('/publications/');
      const directory = page.getByRole('region', { name: 'Series', exact: true });
      await directory.getByRole('link', { name: landing.heading, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(page).toHaveTitle(landing.heading + ' · Steve Slevinski');
      await expect(page.locator('main')).toContainText(introductions[slug as keyof typeof introductions]);
      const series = page.getByRole('region', { name: 'Citation' });
      await expect(series).toBeInViewport();
      for (const field of ['Steve Slevinski', 'v1.0.0', 'CC BY 4.0', 'Series DOI']) {
        await expect(series).toContainText(field);
      }
      await expect(series.getByRole('link', { name: landing.doi! }))
        .toHaveAttribute('href', 'https://doi.org/' + landing.doi);
      await expect(series.getByRole('link', { name: 'Series source' })).toHaveAttribute('href', source);
      await expect(page.getByRole('link', { name: /citation register/i }))
        .toHaveAttribute('href', source + '/blob/main/publishing.md');

      const works = page.getByRole('main').getByRole('listitem');
      await expect(works).toHaveCount(entries.length);
      for (const [index, [entry, excerpt, doi]] of entries.entries()) {
        const work = works.nth(index);
        const row = citations.find(item => item.address.endsWith(`#series/${slug}/${entry}`))!;
        const level = doi === landing.doi ? 'Series DOI' : 'Artifact DOI';
        const reader = work.getByRole('link', { name: row.entry!, exact: true });
        await expect(reader).toHaveAttribute('href', path + entry + '/');
        await expect(work).toContainText(level);
        if (level === 'Artifact DOI') {
          await expect(work.getByRole('link', { name: doi })).toHaveAttribute('href', 'https://doi.org/' + doi);
        }

        await reader.click();
        await expect(page).toHaveURL(path + entry + '/');
        await expect(page).toHaveTitle(row.entry + ' · ' + landing.heading);
        await expect(page.locator('main h1')).toHaveText(row.entry!, { timeout: 500 });
        await expect(page.locator('article h1, article h2').first()).toHaveText(row.heading);
        for (const image of await page.locator('article img').all()) {
          expect(await image.evaluate((img: HTMLImageElement) =>
            (img.src.startsWith('data:image/') || new URL(img.src).origin === location.origin) && img.naturalWidth > 0
          )).toBe(true);
        }
        await expect(page.locator('article')).toContainText(excerpt, { timeout: 500 });
        const citation = page.getByRole('region', { name: 'Citation' });
        const href = await citation.getByRole('link', { name: 'Markdown' }).getAttribute('href');
        const markdown = await (await request.get(new URL(href!, page.url()).href)).text();
        expect(markdown).toContain('# ' + row.heading);
        expect(markdown.replace(/\s+/g, ' ')).toContain(excerpt);
        await expect(citation).toContainText('v1.0.0');
        await expect(citation).toContainText('CC BY 4.0');
        await expect(citation).toContainText(level);
        await expect(citation.getByRole('link', { name: doi })).toHaveAttribute('href', 'https://doi.org/' + doi);
        const file = entry === 'start-here' ? 'orientation.md' : 'essay.md';
        await expect(citation.getByRole('link', { name: 'GitHub source' }))
          .toHaveAttribute('href', `${source}/blob/main/entries/${entry}/${file}`);
        await page.goBack();
      }
    });
  }

  test('an embedded Legacy Link returns to the local router from a nested paper', async ({ page }) => {
    await page.goto('/publications/unicode-and-signwriting/facial-orthography-boundary/');
    await expect(page.getByRole('link', { name: 'ISWA 2010 Alphabet Viewer' }))
      .toHaveAttribute('href', '/#page/iswa-alphabet', { timeout: 500 });
  });
});
