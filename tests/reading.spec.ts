import { expect, test, type Page } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };

test.use({ javaScriptEnabled: false, hasTouch: true });

const patreon = 'https://www.patreon.com/signwriting';

test('the last main navigation link opens Support from Publications', async ({ page }) => {
  await page.goto('/publications/');
  const last = page.getByRole('navigation', { name: 'Main' }).getByRole('link').last();
  await expect(last).toHaveText('Support');
  await last.click();
  await expect(page).toHaveURL('/support/');
});

async function openHome(page: Page, width: number) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto('/');
}

for (const width of [360, 1280]) {
  test(`home pairs the two written signs with their captions without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    const figures = page.getByRole('figure');
    const captions = ['SIGN', 'WRITING'];
    await expect(figures.locator('figcaption')).toHaveText(captions);
    for (const caption of captions) {
      const sign = figures.filter({ hasText: caption }).locator('svg');
      await expect(sign).toBeInViewport({ ratio: 1 });
      const bounds = await sign.evaluate((svg: SVGSVGElement) => {
        const { width, height } = svg.getBBox();
        return { width, height };
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.height).toBeGreaterThan(0);
      // In the selected dictionary spellings, SIGN is taller and WRITING is wider.
      expect(bounds.height > bounds.width).toBe(caption === 'SIGN');
    }
  });

  test(`home introduces Steve and offers both starting links without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    const main = page.getByRole('main');
    const portrait = page.getByRole('banner').getByRole('link', { name: 'Steve Slevinski' }).locator('img');
    await expect(portrait).toBeInViewport({ ratio: 1 });
    expect(await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(main.getByRole('paragraph').first()).toContainText(/I .*Sutton SignWriting/);
    await expect(main.getByRole('link', { name: /About/ })).toBeInViewport({ ratio: 1 });
    const alphabet = main.getByRole('link', { name: /Alphabet/ });
    await expect(alphabet).toBeInViewport({ ratio: 1 });
    await alphabet.click();
    await expect(page).toHaveURL('/alphabet/');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Alphabet');
  });

  test(`the home invitation leads to Support and Steve’s Patreon without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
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

  test(`About opens directly and from home without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    await page.reload();
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('About');
    await expect(main).toContainText('Valerie Sutton');
    await expect(main).toContainText('SignPuddle');
    await expect(main.getByRole('heading', { name: 'Timeline' })).toBeVisible();
    await expect(main.getByRole('list')).toContainText(/1998.*2004.*2012.*2017/s);
    const preview = await page.locator('meta[name=description]').getAttribute('content');
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', preview!);
    await expect(main.getByRole('paragraph').first()).toHaveText(preview!);

    const banner = page.getByRole('banner');
    await banner.getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
    await expect(main).not.toContainText(/my son|Baby Signs/);
    await main.getByRole('link', { name: /About/ }).click();
    await expect(page).toHaveURL('/my-story/');
    await banner.getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL('/#contact');
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'slevinski@signwriting.org' })).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL('/my-story/');
    await banner.getByRole('link', { name: 'Search' }).click();
    await expect(page).toHaveURL('/search/');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('Search');
  });

  test(`About links open readable pages with a way back at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    const main = page.getByRole('main');
    const links = main.getByRole('link');
    await expect(links).not.toHaveCount(0);
    for (const link of await links.all()) {
      const destination = await link.evaluate((anchor: HTMLAnchorElement) => anchor.href);
      await link.click();
      await expect(page).toHaveURL(destination);
      await expect(main.getByRole('heading', { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), destination).toBeLessThanOrEqual(width);
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About' }).click();
      await expect(page).toHaveURL('/my-story/');
    }
  });

  test(`Tools opens every destination without scripts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/my-story/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    const tools = nav.getByRole('button', { name: 'Tools' });
    const destinations = [
      ['Alphabet Viewer', '/alphabet/', 'Alphabet'],
      ['Browse All Base Symbols', '/alphabet/reference/', 'Base Symbol Reference'],
      ['Formal SignWriting Analyzer', '/analyzer/', 'Formal SignWriting Analyzer']
    ];
    await tools.click();
    await expect(nav.getByRole('link')).toHaveText([
      'About', 'Publications', 'Infrastructure', ...destinations.map(([name]) => name), 'Support'
    ]);
    await tools.click({ timeout: 1500 });
    await expect(nav.getByRole('link', { name: 'Alphabet Viewer' })).toBeHidden();
    for (const [index, [name, route, heading]] of destinations.entries()) {
      const link = nav.getByRole('link', { name, exact: true });
      if (width === 360) {
        await tools.tap();
        await expect(link).toBeInViewport({ ratio: 1 });
        await link.tap();
      } else {
        await nav.getByRole('link', { name: 'Infrastructure' }).press('Tab');
        await expect(tools).toBeFocused();
        await page.keyboard.press('Enter');
        for (let step = 0; step <= index; step++) await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await page.keyboard.press('Enter');
      }
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.getByRole('banner').getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
  });

  test(`tabbing beyond Tools keeps the next page links unobstructed at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/alphabet/');
    await page.getByRole('button', { name: 'Tools' }).press('Enter');
    await page.getByRole('banner').getByRole('link', { name: 'Contact' }).press('Tab');
    const alphabet = page.getByRole('navigation', { name: 'Alphabet' });
    const viewer = alphabet.getByRole('link', { name: 'Alphabet Viewer' });
    await expect(viewer).toBeFocused();
    await page.keyboard.press('Tab');
    const browse = alphabet.getByRole('link', { name: 'Browse All Base Symbols' });
    await expect(browse).toBeFocused();
    expect(await browse.evaluate(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    })).toBe(true);
  });

  test(`reading and navigation without scripts at ${width}px`, async ({ page }) => {
    await openHome(page, width);
    const previews = new Set();
    const titles = new Set();

    const destinations = ['About', 'Publications', 'Infrastructure', 'Support'];
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveText(destinations);
    for (const heading of ['Steve Slevinski', ...destinations]) {
      if (heading !== 'Steve Slevinski') await nav.getByRole('link', { name: heading }).click();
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

      if (heading === 'Publications') await expect(page.getByText(links.publications.record.doi)).toBeVisible();
    }

    expect(titles.size).toBe(destinations.length + 1);
    expect(previews.size).toBe(destinations.length + 1);
    await page.getByRole('link', { name: 'Steve Slevinski' }).click();
    await expect(page).toHaveURL('/');
  });
}
