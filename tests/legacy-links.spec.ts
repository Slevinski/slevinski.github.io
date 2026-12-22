import { expect, test } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };

for (const link of Object.values(links)) {
  const { address, path, heading } = link;
  test(`cold arrival at ${address}`, async ({ page }) => {
    await page.goto('/' + new URL(address).hash);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    expect(new URL(page.url()).pathname).toBe(path);
    if ('record' in link) {
      const { record } = link;
      await expect(page.getByRole('heading', { name: record.title })).toBeVisible();
      await expect(page.getByText(record.version)).toBeVisible();
      await expect(page.getByRole('link', { name: record.doi })).toHaveAttribute('href', 'https://doi.org/' + record.doi);
      await expect(page.getByRole('link', { name: 'Public source' })).toHaveAttribute('href', record.source);
    }
  });
}

test('changing the fragment replaces only the Legacy Link in history', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { location.hash = 'contact'; });
  await expect(page.locator('footer:target')).toBeVisible();

  await page.evaluate(() => { location.hash = 'section/publications'; });
  await expect(page).toHaveURL('/publications/');
  await page.reload();
  await expect(page.getByText(links.publications.record.doi)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/#contact');
  await expect(page.locator('footer:target')).toBeVisible();
});

test('changing the home fragment to #page/about opens About and preserves Back', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { location.hash = 'page/about'; });
  await expect(page).toHaveURL('/my-story/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Steve Slevinski');
  await expect(page.getByRole('main')).toContainText('Baby Signs');
  await expect(page.getByRole('heading', { name: 'My history with SignWriting' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/');
});

test('an unknown fragment leaves home usable', async ({ page }) => {
  await page.goto('/#section/unknown');
  await expect(page).toHaveURL('/#section/unknown');
  await page.getByRole('navigation').getByRole('link', { name: 'Publications' }).click();
  await expect(page).toHaveURL('/publications/');
});
