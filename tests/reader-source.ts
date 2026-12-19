import { expect, type Page } from '@playwright/test';

export async function readerSource(page: Page, title: string) {
  const citation = page.getByRole('region', { name: 'Citation' });
  const href = await citation.getByRole('link', { name: 'Markdown', exact: true }).getAttribute('href');
  const url = new URL(href!, page.url());
  expect(url.href).toBe(new URL('source.md', page.url()).href);
  const response = await page.request.get(url.href);
  await expect(response).toBeOK();
  const markdown = await response.text();
  expect(markdown).toContain('# ' + title);
  return markdown;
}
