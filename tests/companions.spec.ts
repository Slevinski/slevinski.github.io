import { expect, test } from '@playwright/test';
import { citations, companionPath } from './coverage';
import excerpts from './companions.json' with { type: 'json' };

test('a citation opens Technical Notes with its own citation and a way back', async ({ page }) => {
  const entry = 'formal-signwriting/formal-signwriting';
  await page.goto('/#series/' + entry + '/technical-notes');
  await expect(page).toHaveURL('/publications/' + entry + '/technical-notes/', { timeout: 1000 });
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /The two-part word/, { timeout: 500 });
  await expect(page.locator('article')).toContainText('sequence-theory cautions');
  await expect(page.locator('main section')).toContainText('Series DOI 10.5281/zenodo.20074767');
  const documents = page.getByRole('navigation', { name: 'Documents' });
  await documents.getByRole('link', { name: 'Primary' }).click();
  await expect(page).toHaveURL('/publications/' + entry + '/');
  await documents.getByRole('link', { name: 'Technical Notes' }).click();
  await expect(page.locator('article h1')).toHaveText('Formal SignWriting Technical Notes');
});

test('unknown companions never open the primary paper', async ({ page }) => {
  const path = 'formal-signwriting/formal-signwriting/unknown';
  await page.goto('/#series/' + path);
  await expect(page).toHaveURL('/#series/' + path);
  expect((await page.goto('/publications/' + path + '/'))?.status()).toBe(404);
});

test('print retains the historical text and source without navigation', async ({ page }) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto('/publications/unicode-and-signwriting/facial-orthography-boundary/boundary-actions/');
  await expect(page.locator('nav:visible')).toHaveCount(0);
  await expect(page.locator('article h1')).toBeVisible();
  await expect(page.locator('main section')).toContainText('Historical companion');
  await expect(page.locator('main section')).not.toContainText('v1.0.0');
  await expect(page.getByRole('link', { name: 'GitHub source' })).toBeVisible();
});

test.describe('prerendered companions', () => {
  test.use({ javaScriptEnabled: false });

  test('each companion has its own title, text and Markdown', async ({ page, request }) => {
    for (const row of citations.filter(row => row.family === 'companion')) {
      const path = companionPath(row.address);
      const excerpt = excerpts[path as keyof typeof excerpts];
      expect(excerpt, path).toBeTruthy();
      await page.goto('/publications/' + path + '/');
      await expect(page.locator('article h1'), path).toHaveText(row.heading, { timeout: 500 });
      await expect(page.locator('article'), path).toContainText(excerpt, { timeout: 500 });
      const documents = page.getByRole('navigation', { name: 'Documents' });
      await expect(documents.getByRole('link', { name: 'Primary · ' + row.entry, exact: true }))
        .toHaveAttribute('href', '/publications/' + path.slice(0, path.lastIndexOf('/') + 1));
      const href = await page.getByRole('link', { name: 'Markdown', exact: true }).getAttribute('href', { timeout: 500 });
      const source = await request.get(new URL(href!, page.url()).href);
      expect(await source.text()).toContain('# ' + row.heading);
      expect(await source.text()).toContain(excerpt);
    }
  });
});
