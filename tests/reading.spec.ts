import { expect, test } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };

test.use({ javaScriptEnabled: false });

const patreon = 'https://www.patreon.com/signwriting';

test('the last main navigation link opens Support from Publications', async ({ page }) => {
  await page.goto('/publications/');
  const last = page.getByRole('navigation', { name: 'Main' }).getByRole('link').last();
  await expect(last).toHaveText('Support');
  await last.click();
  await expect(page).toHaveURL('/support/');
});

for (const width of [360, 1280]) {
  test(`the home invitation leads to Support and Steve’s Patreon without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main).toContainText('Patreon');
    await main.getByRole('link', { name: /support/i }).click();

    await expect(page).toHaveURL('/support/');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Support');
    await expect(page).toHaveTitle('Support · Steve Slevinski');
    const preview = page.locator('meta[property="og:description"]');
    await expect(preview).toHaveAttribute('content', /Patreon/);
    await expect(main).toContainText((await preview.getAttribute('content'))!);
    await expect(main).toContainText(/can’t pay/);
    await expect(main).toContainText(/higher daily limits/);
    for (const region of [main, page.getByRole('contentinfo')]) {
      await expect(region.getByRole('link', { name: /Patreon/ })).toHaveAttribute('href', patreon);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });

  test(`the home teaser and first navigation link open My Story without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main).toContainText('my son');
    await main.getByRole('link', { name: /my story/i }).click();
    await expect(page).toHaveURL('/my-story/');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('My Story');
    await expect(main).toContainText(/1998.*Baby Signs.*Valerie Sutton.*SignPuddle/s);
    await expect(main.getByRole('heading', { name: 'Timeline' })).toBeVisible();
    await expect(main.getByRole('list')).toContainText(/1998.*2004/s);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.goto('/publications/');
    const first = page.getByRole('navigation', { name: 'Main' }).getByRole('link').first();
    await expect(first).toHaveText('My Story');
    await first.click();
    await expect(page).toHaveURL('/my-story/');
  });

  test(`reading and navigation without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const previews = new Set();
    const titles = new Set();

    for (const heading of ['Steve Slevinski', 'Publications']) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      const title = await page.title();
      expect(title).toContain(heading);
      titles.add(title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
      const preview = await page.locator('meta[property="og:description"]').getAttribute('content');
      expect(preview).toBeTruthy();
      previews.add(preview);
      await expect(page.locator('main')).toContainText(preview!);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

      const footer = page.getByRole('contentinfo');
      for (const [name, href] of Object.entries({
        'slevinski@signwriting.org': 'mailto:slevinski@signwriting.org',
        GitHub: 'https://github.com/Slevinski',
        'Sutton SignWriting Office': 'https://office.signwriting.org/',
        'sutton-signwriting.io': 'https://www.sutton-signwriting.io/',
        Patreon: patreon
      })) {
        await expect(footer.getByRole('link', { name })).toHaveAttribute('href', href);
      }

      if (heading === 'Steve Slevinski') {
        await page.getByRole('navigation').getByRole('link', { name: 'Publications' }).click();
      }
    }

    expect(titles.size).toBe(2);
    expect(previews.size).toBe(2);
    await expect(page.getByText(links.publications.record.doi)).toBeVisible();
    await page.getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
  });
}
