import { expect, test } from '@playwright/test';
import { citations } from './coverage';
import paths from './reader-paths.json' with { type: 'json' };

const topics: Record<string, string> = {
  science: 'foundations/start-here',
  evidence: 'evidence-and-adoption/what-the-current-evidence-base-shows',
  review: 'signed-language-writing-critical-review/overview',
  'formal-signwriting': 'formal-signwriting/the-shape-of-a-sign',
  unicode: 'foundations/language-without-sound',
  stewardship: 'infrastructure-and-program/infrastructure-and-stewardship'
};

for (const { address, heading, family } of citations) {
  if (family !== 'reader' && family !== 'topic') continue;
  const key = address.split('/').at(-1)!;
  if (family === 'topic' && key === 'iswa') continue;
  const order = paths[key as keyof typeof paths];
  test(`resume ${heading} and open its first document`, async ({ page }) => {
    await page.goto('/' + new URL(address).hash);
    const title = page.locator('main h1');
    await expect(title).toHaveText(heading, { timeout: 1000 });
    const saved = page.url();
    await page.reload();
    await expect(title).toHaveText(heading);
    const links = page.locator(order ? 'main ol a' : 'main ul a');
    if (order) {
      expect(await links.evaluateAll(items => items.map(a => a.getAttribute('href'))))
        .toEqual(order.map(work => '/publications/' + work + '/'));
    }
    const first = order?.[0] ?? topics[key];
    await expect(links.first()).toHaveAttribute('href', '/publications/' + first + '/');
    await links.first().click();
    const document = citations.find(row => row.address.endsWith('#series/' + first))!;
    await expect(page.locator('article :is(h1,h2)').first()).toHaveText(document.heading);
    await page.goBack();
    await expect(page).toHaveURL(saved);
    await expect(title).toHaveText(heading);
  });
}
