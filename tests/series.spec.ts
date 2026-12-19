import { expect, test } from '@playwright/test';
import { citations } from './coverage';
import primaries from './primaries.json' with { type: 'json' };

test('the collection citation lists all eight Series in Publications', async ({ page }) => {
  await page.goto('/#series');
  await expect(page).toHaveURL('/publications/#series', { timeout: 1000 });
  const landings = citations.filter(row => row.family === 'landing');
  expect(landings).toHaveLength(8);
  await expect(page.locator('#series a')).toHaveCount(8);
  for (const { series, heading } of landings) {
    await expect(page.locator('#series').getByRole('link', { name: heading, exact: true }))
      .toHaveAttribute('href', `/publications/${series}/`);
  }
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
    test(`${slug} lists each primary in reading order with its own text and citation`, async ({ page }) => {
      const path = `/publications/${slug}/`;
      const source = `https://github.com/sutton-signwriting/${slug}`;
      const landing = citations.find(row => row.family === 'landing' && row.series === slug)!;
      await page.goto(path);
      await expect(page).toHaveTitle(landing.heading + ' · Steve Slevinski');
      await expect(page.locator('main')).toContainText(introductions[slug as keyof typeof introductions]);
      await expect(page.locator('main')).toContainText('v1.0.0 · CC BY 4.0');
      await expect(page.getByRole('link', { name: landing.doi! }))
        .toHaveAttribute('href', 'https://doi.org/' + landing.doi);
      await expect(page.getByRole('link', { name: 'Series source' })).toHaveAttribute('href', source);
      expect(await page.locator('ol a').evaluateAll(links => links.map(link => link.getAttribute('href'))))
        .toEqual(entries.map(([entry]) => path + entry + '/'));

      for (const [entry, excerpt, doi] of entries) {
        const row = citations.find(item => item.address.endsWith(`#series/${slug}/${entry}`))!;
        await page.goto(path + entry + '/');
        await expect(page).toHaveTitle(row.entry + ' · ' + landing.heading);
        await expect(page.locator('main h1')).toHaveText(row.entry!, { timeout: 500 });
        await expect(page.locator('article h1, article h2').first()).toHaveText(row.heading);
        for (const image of await page.locator('article img').all()) {
          expect(await image.evaluate((img: HTMLImageElement) =>
            (img.src.startsWith('data:image/') || new URL(img.src).origin === location.origin) && img.naturalWidth > 0
          )).toBe(true);
        }
        await expect(page.locator('article')).toContainText(excerpt, { timeout: 500 });
        const citation = page.locator('main section');
        await expect(citation).toContainText('v1.0.0');
        await expect(citation).toContainText('CC BY 4.0');
        await expect(citation).toContainText(doi === landing.doi ? 'Series DOI' : 'Artifact DOI');
        await expect(citation.getByRole('link', { name: doi })).toHaveAttribute('href', 'https://doi.org/' + doi);
        const file = entry === 'start-here' ? 'orientation.md' : 'essay.md';
        await expect(citation.getByRole('link', { name: 'GitHub source' }))
          .toHaveAttribute('href', `${source}/blob/main/entries/${entry}/${file}`);
      }
    });
  }

  test('an embedded Legacy Link returns to the local router from a nested paper', async ({ page }) => {
    await page.goto('/publications/unicode-and-signwriting/facial-orthography-boundary/');
    await expect(page.getByRole('link', { name: 'ISWA 2010 Alphabet Viewer' }))
      .toHaveAttribute('href', '/#page/iswa-alphabet', { timeout: 500 });
  });
});
