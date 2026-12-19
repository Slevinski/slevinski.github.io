import { expect, test } from '@playwright/test';
import links from './legacy-links.json' with { type: 'json' };
import { citations } from './coverage';

const source = 'https://github.com/sutton-signwriting/platform-record';

test.use({ javaScriptEnabled: false });

test('Publications identifies the archived release and its sources', async ({ page }) => {
  await page.goto('/publications/');
  const record = page.locator('article');
  const { title, version, doi } = links.publications.record;
  await expect(record.getByRole('heading', { name: title })).toBeVisible();
  await expect(record.getByRole('link', { name: 'GitHub', exact: true }))
    .toHaveAttribute('href', source + '/tree/' + version);
  await expect(record.getByRole('link', { name: 'Zenodo', exact: true }))
    .toHaveAttribute('href', 'https://doi.org/' + doi);
  await expect(record).toContainText('2026-05-15');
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

function titlesAndDestinations(anchors: Element[]) {
  return anchors.map(link => [link.textContent, link.getAttribute('href')]);
}

for (const width of [360, 768, 1280]) {
  test(`home pairs Current Work with the complete published directory at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/publications/');
    const published = await page.locator('#series a').evaluateAll(titlesAndDestinations);
    expect(published).toHaveLength(8);

    await page.goto('/');
    await page.getByRole('link', { name: 'Research publications' }).click();
    const directory = page.getByRole('region', { name: 'Sutton SignWriting Platform' });
    await expect(directory.getByRole('heading')).toBeInViewport();
    const work = (await page.getByRole('complementary', { name: 'Current Work' }).boundingBox())!;
    const research = (await directory.boundingBox())!;
    if (width === 1280) {
      expect(work.x + work.width).toBeLessThan(research.x);
      expect(work.y).toBeCloseTo(research.y);
      expect(work.width).toBeLessThan(research.width);
    } else {
      expect(work.y + work.height).toBeLessThanOrEqual(research.y);
    }

    const rows = directory.getByRole('listitem');
    const numbers = (await rows.allInnerTexts()).map(text => text.trim().slice(0, 2));
    expect(numbers).toEqual(['01', '02', '03', '04', '05', '06', '07', '08']);
    expect(await rows.getByRole('link').evaluateAll(titlesAndDestinations)).toEqual(published);
    await expect(rows.getByRole('paragraph')).toHaveText(published.map(() => /\S/));
    const { version, doi } = links.publications.record;
    await expect(directory).toContainText(version);
    await expect(directory.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', source + '/tree/' + version);
    await expect(directory.getByRole('link', { name: 'Zenodo' })).toHaveAttribute('href', 'https://doi.org/' + doi);
    await directory.getByRole('link', { name: 'Executive Brief' }).click();
    await expect(page).toHaveURL('/publications/infrastructure-and-program/executive-brief/');
  });
}
