import { expect, test } from '@playwright/test';

const entry = 'foundations/language-without-sound';

test('a Science citation opens the original cover and its synopsis', async ({ page }) => {
  await page.goto('/#series/the-science-of-sutton-signwriting/language-without-sound/presentation');
  await expect(page.locator('main h1')).toHaveText('Language Without Sound', { timeout: 1000 });
  await expect(page.locator('article')).toContainText('Slide 0');
  await expect(page.locator('article')).toContainText('Language is not tied to sound.');
});

for (const width of [360, 1280]) {
  test(`step, select and share a slide at ${width}px`, async ({ page, browser }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/publications/' + entry + '/');
    await page.getByRole('link', { name: 'Presentation' }).click();
    const previous = page.getByRole('link', { name: 'Previous' });
    const next = page.getByRole('link', { name: 'Next' });
    await expect(previous).toHaveCount(0);
    await next.click({ timeout: 1000 });
    await expect(page.locator('article')).toContainText('Language is a distributed network');
    await page.getByText('Speaker notes').click();
    await expect(page.locator('article')).toContainText('Keep the emphasis on convergence');
    await expect(page.locator('article')).toContainText('We often talk as if language lives');
    await previous.click();
    await page.getByRole('link', { name: '14', exact: true }).click();
    await expect(next).toHaveCount(0);
    await page.reload();
    await expect(page.locator('article')).toContainText('Slide 14');
    const share = await page.getByRole('link', { name: 'Share slide' }).getAttribute('href');
    const reader = await browser.newPage();
    await reader.goto(new URL(share!, page.url()).href);
    await expect(reader.locator('article')).toHaveText(await page.locator('article').innerText(), { useInnerText: true });
    await reader.close();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('the first numbered slide includes its language network diagram', async ({ page }) => {
  await page.goto('/#series/' + entry + '/1');
  await expect(page.locator('article svg')).toContainText('Shared Language Network', { timeout: 600 });
  await expect(page.locator('article svg')).toContainText('Visual Pattern Analysis');
  await expect(page.locator('article svg').getByText('class', { exact: true })).toHaveCount(0);
});
