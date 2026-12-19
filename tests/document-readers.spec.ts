import { expect, test } from '@playwright/test';
import { readerSource } from './reader-source';

const series = '/publications/unicode-and-signwriting/';
const paper = series + 'facial-orthography-boundary/';

test('the explicit primary citation opens Facial Orthography Boundary and its supporting material', async ({ page }) => {
  await page.goto('/#series/unicode-and-signwriting/facial-orthography-boundary/primary');
  await expect(page).toHaveURL(paper);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Facial Orthography Boundary');
  const citation = page.getByRole('region', { name: 'Citation' });
  await expect(citation).toBeInViewport();
  await expect(citation).toContainText('Artifact DOI');
  await expect(citation.getByRole('link', { name: '10.5281/zenodo.20548442' }))
    .toHaveAttribute('href', 'https://doi.org/10.5281/zenodo.20548442');
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Verdict', exact: true }).click();
  await expect(page).toHaveURL(paper + '#verdict');
  await page.getByRole('navigation', { name: 'Documents' }).getByRole('link', { name: 'Compatibility Matrix' }).click();
  await expect(page).toHaveURL(paper + 'compatibility-matrix/');
  await expect(citation).toContainText('Series DOI');
  await expect(citation.getByRole('link', { name: '10.5281/zenodo.20075119' }))
    .toHaveAttribute('href', 'https://doi.org/10.5281/zenodo.20075119');
  await page.goBack();
  await expect(page.locator(':target')).toHaveText('Verdict');
});

test.describe('script-free reading on a phone', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 780 } });

  test('living guides link to their own sections and source without a release citation', async ({ page }) => {
    const guide = '/publications/how-to-read-the-platform/';
    await page.goto(guide + '#common-layer-confusions');
    await expect(page.locator(':target')).toHaveText('Common Layer Confusions');
    await expect(page.locator(':target')).toBeInViewport();
    const citation = page.getByRole('region', { name: 'Citation' });
    await expect(citation).not.toContainText(/DOI|v1\.0\.0/);
    await expect(citation.getByRole('link', { name: 'GitHub source' }))
      .toHaveAttribute('href', 'https://github.com/sutton-signwriting/platform-record/blob/main/how-to-read-the-platform.md');
    const sections = page.getByRole('navigation', { name: 'Sections' });
    const link = sections.getByRole('link', { name: 'The Evidence Posture' });
    await expect(link).toBeHidden();
    await sections.getByText('In this guide', { exact: true }).filter({ visible: true }).press('Enter');
    await link.click();
    await expect(page).toHaveURL(guide + '#the-evidence-posture');
    await page.reload();
    await expect(page.locator(':target')).toBeInViewport();
    await page.goto('/publications/the-inevitable-text/');
    await expect(page.getByRole('navigation', { name: 'Sections' })).toHaveCount(0);
    await expect(citation.getByRole('link', { name: 'Markdown' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Licensing and Reuse' })).toBeVisible();
  });

  test('a wide matrix and an encoded example scroll within their pages', async ({ page }) => {
    const notes = '/publications/formal-signwriting/the-shape-of-a-sign/technical-notes/';
    for (const [url, content] of [
      [paper + 'compatibility-matrix/#companion', page.getByRole('columnheader', { name: 'Question' })],
      [notes + '#minimal-spatial-example', page.getByText('M525x535S2e748483x510')]
    ] as const) {
      await page.goto(url);
      await expect(page.locator(':target')).toBeInViewport();
      await content.hover({ position: { x: 8, y: 8 } });
      const left = async () => (await content.boundingBox())!.x;
      const before = await left();
      await page.mouse.wheel(100, 0);
      await expect.poll(left).toBeLessThan(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    }
  });

  test('the preserved Wikimedia companions link to each other and the primary source', async ({ page }) => {
    const brief = series + 'wikimedia-brief/';
    await page.goto(brief + 'wiki-writing/#a-proposed-contribution-workflow');
    await expect(page.locator(':target')).toBeInViewport();
    const citation = page.getByRole('region', { name: 'Citation' });
    await expect(citation).toContainText('13 October 2026');
    await expect(citation).not.toContainText(/DOI|v1\.0\.0/);
    await page.getByRole('link', { name: 'technical references', exact: true }).last().click();
    await expect(page).toHaveURL(brief + 'technical-references/#integration-and-hosting');
    await expect(page.locator(':target')).toHaveText('Integration and hosting');
    await page.getByRole('navigation', { name: 'Publication' }).getByRole('link', { name: 'Wikimedia Brief' }).click();
    await expect(page).toHaveURL(brief);
    await readerSource(page, 'Wikimedia Brief');
  });
});

test('the printed Sign Text Layout table fits its last column on the page', async ({ page }) => {
  await page.setViewportSize({ width: 698, height: 1024 });
  await page.emulateMedia({ media: 'print' });
  await page.goto('/publications/formal-signwriting/sign-text-layout/');
  await page.getByRole('columnheader', { name: 'Level', exact: true }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('columnheader', { name: 'Punctuation Bottom' })).toBeInViewport({ ratio: 1 });
});
