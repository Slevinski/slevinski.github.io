import { expect, test } from '@playwright/test';

const entry = 'foundations/language-without-sound';

test('a Science citation opens the original cover and returns to it from the first slide', async ({ page }) => {
  await page.goto('/#series/the-science-of-sutton-signwriting/language-without-sound/presentation');
  async function checkCover() {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Language Without Sound');
    await expect(page.locator('main [aria-current=page]')).toHaveText('Presentation');
    await expect(page.locator('main [aria-current=step]')).toHaveText('Cover 0');
    await expect(page.getByRole('article')).toContainText('Slide 0');
    await expect(page.getByRole('article')).toContainText('Language is not tied to sound.');
  }
  await checkCover();
  await page.reload();
  await checkCover();
  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Language in the Brain');
  await page.goBack();
  await checkCover();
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Language Without Sound');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Conclusion');
    await expect(page.locator('main [aria-current=page]')).toHaveText('Presentation');
    await expect(page.locator('main [aria-current=step]')).toHaveText('14');
    await expect(page.locator('article')).toContainText('Slide 14');
    const share = await page.getByRole('link', { name: 'Link to slide 14' }).getAttribute('href');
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

test('the alternate entry identifier retains the cited slide and its source through history', async ({ page }) => {
  const work = 'Encoding Stewardship and Stability';
  const title = 'Voluntary And Forkable';
  const primary = '/publications/formal-signwriting/encoding-stewardship-and-stability/';
  await page.goto('/#series/formal-signwriting/encoding-authority-and-stability/5');
  async function checkCitation() {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(work);
    await expect(page.locator('main [aria-current=page]')).toHaveText('Presentation');
    await expect(page.locator('main [aria-current=step]')).toHaveText('5');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(title);
    await expect(page).toHaveTitle(new RegExp(title));
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', new RegExp(title));
  }
  await checkCitation();
  await page.reload();
  await checkCitation();
  await expect(page.getByRole('link', { name: /source/i })).toHaveAttribute('href',
    'https://github.com/sutton-signwriting/formal-signwriting/blob/main/entries/encoding-stewardship-and-stability/entry.json');
  await page.getByRole('link', { name: 'Previous' }).press('Enter');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Stable Supported Path');
  await page.goBack();
  await checkCitation();
  await page.getByRole('link', { name: /Primary work/ }).click();
  await expect(page).toHaveURL(primary);
  await expect(page.getByRole('article').getByRole('heading', { level: 1 })).toHaveText(work);
});

test.describe('slides without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 740 } });

  test('the cover and numbered slides stay reachable beside a wide diagram', async ({ page }) => {
    await page.goto('/publications/' + entry + '/presentation/1/');
    const slides = page.getByRole('navigation', { name: 'Slides' });
    const cover = slides.getByRole('link', { name: /Cover.*0/ });
    await expect(cover).toBeVisible();
    await expect(slides.getByRole('link')).toHaveCount(17);
    for (const link of await slides.getByRole('link').all()) {
      await expect(link).toBeInViewport({ ratio: 1 });
      const size = await link.boundingBox();
      expect(Math.min(size!.width, size!.height)).toBeGreaterThanOrEqual(24);
    }
    await expect(page.getByRole('heading', { name: 'Language in the Brain' })).toBeInViewport();
    const diagram = page.getByRole('figure', { name: /Language in the Brain/ });
    await diagram.press('ArrowRight');
    await expect.poll(() => diagram.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await cover.press('Enter');
    await expect(cover).toHaveAttribute('aria-current', 'step');
    await expect(page.getByRole('article')).toContainText('Language is not tied to sound.');
    await slides.getByRole('link', { name: '14' }).press('Enter');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Conclusion');
    await page.goBack();
    await expect(cover).toHaveAttribute('aria-current', 'step');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Language Without Sound');
  });
});
