import { expect, test, type Page } from '@playwright/test';

async function forthcomingArticle(page: Page) {
  await expect(page).toHaveURL('/publications/');
  const main = page.getByRole('main');
  const listing = main.getByText(/Written Language & Literacy 29\.2/);
  await expect(listing).toBeVisible();
  await expect(listing).toContainText('Forthcoming');
  await expect(listing).toContainText('Plane-based writing');
  const article = main.getByRole('paragraph').filter({ hasText: /Written Language & Literacy 29\.2|embargo/i });
  for (const link of await article.getByRole('link').all()) {
    await expect(link).toHaveAttribute('href', /^https:\/\/(www\.)?benjamins\.com\/catalog\/wll\.(29\.2|00106\.sle)$/);
  }
  await expect(main.getByRole('link', { name: /author version|my copy/i })).toHaveCount(0);
  return listing.innerText();
}

test('the prerendered home navigation and Legacy Link open the same Forthcoming listing', async ({ page, browser }) => {
  const home = await browser.newPage({ javaScriptEnabled: false });
  await home.goto('/');
  await home.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Publications' }).click();
  const article = await forthcomingArticle(home);
  await home.close();

  await page.goto('/#section/publications');
  expect(await forthcomingArticle(page)).toBe(article);
});

test('the reading path jump reaches the paths on a phone without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 640 } });
  await page.goto('/publications/');
  await page.getByRole('link', { name: /reading path/i }).click();
  await expect(page.getByRole('link', { name: 'Standards Reader' })).toBeInViewport();
  await page.getByRole('link', { name: 'Standards Reader' }).click();
  await expect(page).toHaveURL('/publications/reader-paths/standards/');
  await page.close();
});
