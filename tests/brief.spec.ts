import { expect, test } from '@playwright/test';

const series = '/publications/infrastructure-and-program/';
const brief = series + 'executive-brief/';

for (const width of [360, 1280]) {
  test.describe(`Executive Brief at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('a primary citation opens one titled work with its artifact and source', async ({ page }) => {
      await page.goto('/#series/infrastructure-and-program/executive-brief/primary');
      await expect(page).toHaveURL(brief);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Executive Brief');
      const trail = page.getByRole('navigation', { name: 'Publication' });
      await expect(trail.getByRole('link', { name: 'Publications' })).toHaveAttribute('href', '/publications/');
      await expect(trail.getByRole('link', { name: 'Sutton SignWriting Infrastructure and Program' }))
        .toHaveAttribute('href', series);
      const citation = page.getByRole('region', { name: 'Citation' });
      await expect(citation).toBeInViewport();
      for (const field of ['Steve Slevinski', 'Research Brief', 'v1.0.0', 'Artifact DOI', 'CC BY 4.0']) {
        await expect(citation).toContainText(field);
      }
      await expect(citation.getByRole('link', { name: '10.5281/zenodo.20275446' }))
        .toHaveAttribute('href', 'https://doi.org/10.5281/zenodo.20275446');
      await expect(citation.getByRole('link', { name: 'GitHub source' })).toHaveAttribute('href',
        'https://github.com/sutton-signwriting/infrastructure-and-program/blob/main/entries/executive-brief/essay.md');
    });

    test('continue from the brief to the reading path and presentation cover', async ({ page }) => {
      await page.goto(brief + '#executive-brief');
      await expect(page.locator(':target')).toHaveText('Executive Brief');
      await page.goto(brief + '#closing');
      await page.getByRole('link', { name: /Stewardship \/ Funder/ }).click();
      await expect(page).toHaveURL('/publications/reader-paths/stewardship-funder/');
      await page.goBack();
      await expect(page).toHaveURL(brief + '#closing');
      await page.getByRole('link', { name: 'Back to top' }).click();
      await expect(page.getByRole('banner')).toBeInViewport();
      await page.getByRole('link', { name: 'Presentation' }).click();
      await expect(page).toHaveURL(brief + 'presentation/0/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Executive Brief');
      await expect(page.getByRole('link', { name: 'Cover 0', exact: true })).toHaveAttribute('aria-current', 'step');
    });

    test.describe('without scripts', () => {
      test.use({ javaScriptEnabled: false });

      test('a reader can follow and reopen published sections from the primary', async ({ page }) => {
        await page.goto(brief + '#primary');
        const article = page.getByRole('article');
        await expect(page.locator(':target')).toHaveAttribute('id', 'primary');
        await expect(article).toBeInViewport();
        await expect(article).toContainText('integration with machine learning and computational');
        const sections = page.getByRole('navigation', { name: 'Sections' });
        const jump = sections.getByRole('link', { name: 'The continuity gap' });
        if (width === 360) {
          await expect(jump).toBeHidden();
          await sections.getByText('In this brief', { exact: true }).filter({ visible: true }).press('Enter');
        }
        await expect(jump).toBeVisible();
        await expect(sections.getByRole('link')).toHaveCount(11);
        await jump.click();
        await expect(page).toHaveURL(brief + '#the-continuity-gap');
        const section = page.getByRole('heading', { name: 'The continuity gap' });
        await expect(section).toBeInViewport();
        if (width === 1280) await expect(jump).toBeInViewport();
        await page.reload();
        await expect(section).toBeInViewport();
        await page.goBack();
        await expect(page).toHaveURL(brief + '#primary');
        await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      });
    });
  });
}
