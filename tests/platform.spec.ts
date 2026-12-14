import { expect, test } from '@playwright/test';
import { citations } from './coverage';

const source = 'https://github.com/sutton-signwriting/platform-record';

test.use({ javaScriptEnabled: false });

test('Publications identifies the archived release and its sources', async ({ page }) => {
  await page.goto('/publications/');
  const record = page.locator('article');
  expect(await record.innerText()).toContain('2026-05-15');
  await expect(record).toContainText('Steve Slevinski');
  await expect(record).toContainText('CC BY 4.0');
  await expect(record.getByRole('link', { name: 'Release manifest' }))
    .toHaveAttribute('href', source + '/blob/v1.0.0/platform-manifest.json');
});

const endings: Record<string, string> = {
  'ai-orientation': 'Preserve the signbox as the written unit.',
  'how-to-read-the-platform': 'when it is aimed at the right layer.',
  'layer-aware-evaluation': 'without claiming that all future work has already been done.',
  'technical-claim-routing': 'implementation evidence, standards source, or external scholarship.',
  'claims-and-evidence-map': 'what neighboring claims should not be inferred from it.',
  'the-inevitable-text': 'Now the hands will carry text.'
};

for (const { address, heading } of citations.filter(row => row.family === 'platform')) {
  const slug = address.split('/').at(-1)!;
  test(heading, async ({ page, request }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/publications/');
    await page.getByRole('link', { name: heading, exact: true }).click();
    await expect(page.locator('main h1')).toHaveText(heading);
    await expect(page).toHaveTitle(new RegExp(heading));
    await expect(page.locator('article')).toContainText(endings[slug]);
    const href = await page.getByRole('link', { name: 'Markdown' }).getAttribute('href');
    expect(await (await request.get(new URL(href!, page.url()).href)).text()).toContain('# ' + heading);
    for (const media of ['screen', 'print'] as const) {
      await page.emulateMedia({ media });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    }
    await page.emulateMedia({ media: 'screen' });
    await page.locator('main').getByRole('link', { name: 'Publications' }).click();
    await expect(page).toHaveURL('/publications/');
  });
}

test('Publications links to attribution and reuse terms', async ({ page }) => {
  await page.goto('/publications/');
  await page.getByRole('link', { name: 'Licensing and Reuse' }).click();
  await expect(page.locator('main')).toContainText('credit');
  await expect(page.getByRole('link', { name: /CC BY 4.0/ }))
    .toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
});
