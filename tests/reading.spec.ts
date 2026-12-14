import { expect, test } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };

test.use({ javaScriptEnabled: false });

for (const width of [360, 1280]) {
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
        Patreon: 'https://www.patreon.com/signwriting'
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
