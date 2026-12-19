import { expect, test } from '@playwright/test';

const series = 'Sutton SignWriting Foundations';
const path = '/publications/foundations/';

test('Publications and the Series citation open the ordered Foundations overview', async ({ page }) => {
  await page.goto('/publications/');
  const link = page.getByRole('link', { name: series });
  await expect(link).toBeVisible({ timeout: 1000 });
  await link.click();
  await expect(page).toHaveURL(path);
  await page.goto('/#series/foundations');
  await expect(page).toHaveURL(path);
  await expect(page.locator('main h1')).toHaveText(series);
  await expect(page.locator('main')).toContainText('writing is not inherently linear');
  await expect(page.getByRole('main').getByRole('heading', { level: 2 }).getByRole('link')).toHaveText(['Start Here', 'Language Without Sound', 'The Shape of Writing']);
  await expect(page.locator('main')).toContainText('CC BY 4.0');
  await expect(page.locator('main')).toContainText('v1.0.0');
  await expect(page.getByRole('link', { name: '10.5281/zenodo.20041560' }))
    .toHaveAttribute('href', 'https://doi.org/10.5281/zenodo.20041560');
});

test('Start Here opens the complete orientation without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto(path);
  await expect(page.getByRole('link', { name: 'Start Here' })).toHaveAttribute('href', path + 'start-here/', { timeout: 500 });
  await page.getByRole('link', { name: 'Start Here' }).click();
  await page.reload();
  await expect(page.locator('article')).toContainText('Sutton SignWriting is one serious answer to that need.');
  await expect(page.locator('main')).toContainText('Orientation');
  await expect(page.locator('main')).toContainText('Series DOI');
  await expect(page.getByRole('link', { name: 'GitHub source' }))
    .toHaveAttribute('href', 'https://github.com/sutton-signwriting/foundations/blob/main/entries/start-here/orientation.md');
  await page.close();
});

test('bare, primary and orientation citations open Start Here', async ({ page }) => {
  for (const suffix of ['', '/primary', '/orientation']) {
    await page.goto('/#series/foundations/start-here' + suffix);
    await expect(page).toHaveURL(path + 'start-here/', { timeout: 1000 });
    await expect(page.locator('article')).toContainText('Sutton SignWriting is one serious answer to that need.');
  }
});

for (const [slug, body, doi] of [
  ['language-without-sound', 'The human brain does not require speech', '10.5281/zenodo.20213918'],
  ['the-shape-of-writing', 'Letters proceed one after another.', '10.5281/zenodo.20214678']
]) {
  test(`both generations of citations open the paper ${slug}`, async ({ page }) => {
    for (const collection of ['the-science-of-sutton-signwriting', 'foundations']) {
      for (const suffix of ['', '/primary', '/essay', '/handout']) {
        await page.goto(`/#series/${collection}/${slug}${suffix}`);
        await expect(page).toHaveURL(path + slug + '/', { timeout: 1000 });
        await expect(page.locator('article')).toContainText(body);
        await expect(page.getByRole('link', { name: doi })).toHaveAttribute('href', 'https://doi.org/' + doi);
        await expect(page.locator('main')).toContainText('Working Paper');
        await expect(page.getByRole('link', { name: 'GitHub source' }))
          .toHaveAttribute('href', `https://github.com/sutton-signwriting/foundations/blob/main/entries/${slug}/essay.md`);
      }
    }
  });
}
