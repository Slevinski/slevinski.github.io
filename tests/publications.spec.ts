import { expect, test, type Page } from '@playwright/test';

async function forthcomingArticle(page: Page) {
  await expect(page).toHaveURL('/publications/');
  const main = page.getByRole('main');
  const listing = main.getByText(/Written Language & Literacy 29\.2/);
  await expect(listing).toBeVisible();
  await expect(listing).toContainText('Forthcoming');
  await expect(listing).toContainText('Plane-based writing');
  await expect(listing.getByRole('link')).toHaveCount(0);
  await expect(main.getByRole('link', { name: /author version|my copy/i })).toHaveCount(0);
  return listing.innerText();
}

test('the prerendered home introduction and Legacy Link open the same Forthcoming listing', async ({ page, browser }) => {
  const home = await browser.newPage({ javaScriptEnabled: false });
  await home.goto('/');
  await home.getByRole('main').getByRole('link', { name: 'Publications' }).click();
  const article = await forthcomingArticle(home);
  await home.close();

  await page.goto('/#section/publications');
  expect(await forthcomingArticle(page)).toBe(article);
});
