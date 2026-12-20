import { expect, test, type Page } from '@playwright/test';
import { citations, topicReadings } from './coverage';
import paths from './reader-paths.json' with { type: 'json' };

const recommendations = {
  science: 'new-reader',
  evidence: 'researcher',
  review: 'shared-core',
  'formal-signwriting': 'ai-technical',
  unicode: 'standards',
  stewardship: 'stewardship-funder'
} as const;

async function orderedWorks(page: Page, order: string[]) {
  const links = page.getByRole('article').getByRole('listitem').getByRole('link');
  expect(await links.evaluateAll(items => items.map(a => a.getAttribute('href'))))
    .toEqual(order.map(work => '/publications/' + work + '/'));
  return links;
}

async function expectWork(page: Page, work: string) {
  const citation = citations.find(row => row.address.endsWith('#series/' + work))!;
  await expect(page).toHaveURL('/publications/' + work + '/');
  await expect(page.getByRole('article').getByRole('heading', { name: citation.heading, exact: true })).toBeVisible();
}

for (const { address, heading, family } of citations) {
  if (family !== 'reader' && family !== 'topic') continue;
  const key = address.split('/').at(-1)!;
  if (family === 'topic' && !topicReadings[key]) continue;
  const order = family === 'reader' ? paths[key as keyof typeof paths] : undefined;
  test(`resume ${heading} and open its first document`, async ({ page }) => {
    await page.goto('/' + new URL(address).hash);
    const title = page.getByRole('heading', { level: 1 });
    await expect(page).toHaveURL(`/publications/${order ? 'reader-paths' : 'topics'}/${key}/`);
    await expect(title).toHaveText(heading, { timeout: 1000 });
    const saved = page.url();
    await page.reload();
    await expect(title).toHaveText(heading);
    const links = order ? await orderedWorks(page, order) : page.getByRole('article').getByRole('link');
    const first = order?.[0] ?? topicReadings[key];
    await expect(links.first()).toHaveAttribute('href', '/publications/' + first + '/');
    await links.first().click();
    await expectWork(page, first);
    await page.goBack();
    await expect(page).toHaveURL(saved);
    await expect(title).toHaveText(heading);
  });
}

test('the saved licensing fragment opens the reuse terms after refresh', async ({ page }) => {
  await page.goto('/#page/licensing');
  await expect(page).toHaveURL('/publications/licensing/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Licensing and Reuse');
  await expect(page.getByRole('link', { name: /CC BY 4.0/ }))
    .toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
});

test.describe('reading without scripts', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [360, 1280]) {
    test(`open the recommended reading sequence from each topic at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const [topic, path] of Object.entries(recommendations)) {
        await page.goto('/publications/topics/' + topic + '/');
        const main = page.getByRole('main');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        const heading = citations.find(row => row.address.endsWith('/reader-paths/' + path))!.heading;
        await main.getByRole('link', { name: heading }).press('Enter');
        await expect(page).toHaveURL('/publications/reader-paths/' + path + '/');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
        await orderedWorks(page, paths[path]);
        await expect(main.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href',
          'https://github.com/sutton-signwriting/platform-record/blob/main/reader-paths.md');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    });

    test(`follow the Stewardship / Funder path from the brief at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/publications/infrastructure-and-program/executive-brief/');
      await page.getByRole('link', { name: /Stewardship \/ Funder/ }).click();
      await expect(page).toHaveURL('/publications/reader-paths/stewardship-funder/');
      const main = page.getByRole('main');
      const order = paths['stewardship-funder'];
      const works = await orderedWorks(page, order);
      for (const [index, work] of order.entries()) {
        await works.nth(index).click();
        await expectWork(page, work);
        await page.goBack();
      }
      await main.getByRole('link', { name: 'Licensing and Reuse' }).click();
      await expect(page).toHaveURL('/publications/licensing/');
      await expect(main.getByRole('link', { name: /CC BY 4.0/ }))
        .toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
      await expect(main.getByRole('link', { name: /legal code/i }))
        .toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/legalcode.en');
      await expect(main.getByRole('link', { name: /repository license/i }))
        .toHaveAttribute('href', 'https://github.com/sutton-signwriting/platform-record#license');
      await expect(main.getByRole('link', { name: /release manifest/i }))
        .toHaveAttribute('href', 'https://github.com/sutton-signwriting/platform-record/blob/v1.0.0/platform-manifest.json');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
});
