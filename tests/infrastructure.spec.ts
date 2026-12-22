import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('Infrastructure opens after Publications from a reading page', async ({ page }) => {
  await page.goto('/my-story/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  expect((await nav.getByRole('link').allTextContents()).slice(1, 3))
    .toEqual(['Publications', 'Infrastructure']);
  await nav.getByRole('link', { name: 'Infrastructure' }).click();
  await expect(page).toHaveURL('/infrastructure/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Infrastructure');
});

const repositories = 'https://github.com/sutton-signwriting/';

for (const width of [360, 1280]) {
  test(`readers can find services, data, tools and source code at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/infrastructure/');
    const main = page.getByRole('main');
    const preview = await page.locator('meta[property="og:description"]').getAttribute('content');
    await expect(main.getByRole('paragraph').first()).toHaveText(preview!);

    const directory = main.getByRole('region', { name: 'Infrastructure' });
    const resources: [RegExp, string][] = [
      [/SignPuddle/, 'https://signbank.org/sp20/'],
      [/US dictionary/i, 'https://signbank.org/sp20/index.php?ui=1&sgn=4'],
      [/export|download|SPML/i, 'https://signbank.org/sp20/export.php?ui=1&sgn=4'],
      [/SignMaker/, 'https://www.sutton-signwriting.io/signmaker/'],
      [/SignWriting Library/, 'https://www.signwriting.org/library/'],
      [/SignWriting Office/, 'https://office.signwriting.org/'],
      [/documentation|sutton-signwriting.io/i, 'https://www.sutton-signwriting.io/'],
      [/fonts/i, 'https://github.com/Slevinski/signwriting_2010_fonts'],
      [/FSW.*SWU/, '/publications/formal-signwriting/fsw-and-swu/'],
      [/Alphabet Viewer/, '/alphabet/'],
      [/Browse All Base Symbols/, '/alphabet/reference/'],
      [/Formal SignWriting Analyzer/, '/analyzer/'],
      [/JavaScript/i, repositories + 'core'],
      [/Python/i, repositories + 'core-py'],
      [/font-ttf/, repositories + 'font-ttf'],
      [/font-db/, repositories + 'font-db'],
      [/sgnw-components/, repositories + 'sgnw-components'],
      [/unicode ?8/i, repositories + 'unicode8'],
      [/SignPuddle/i, repositories + 'signpuddle']
    ];
    for (const [name, href] of resources) {
      const link = directory.locator(`a[href="${href}"]`);
      await expect(link, href).toBeVisible();
      await expect(link, href).toHaveAccessibleName(name);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await directory.getByRole('link', { name: /FSW.*SWU/ }).click();
    await expect(page).toHaveURL('/publications/formal-signwriting/fsw-and-swu/');
    await expect(main.getByRole('heading', { level: 1 })).toContainText(/FSW.*SWU/);
  });

  test(`home links to working software, the dictionary export and three tools at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#infrastructure');
    const software = page.getByRole('region', { name: 'Software and Infrastructure' });
    await expect(software.getByRole('heading', { level: 2 })).toBeInViewport();
    const technology = software.getByRole('link', { name: 'technology and software behind Sutton SignWriting' });
    await expect(technology).toBeVisible();
    await expect(technology).toHaveAttribute('href', 'https://www.sutton-signwriting.io/');
    for (const href of [
      'https://signbank.org/sp20/', 'https://signbank.org/sp20/export.php?ui=1&sgn=4',
      '/publications/formal-signwriting/fsw-and-swu/',
      'https://github.com/sutton-signwriting/font-ttf', 'https://github.com/sutton-signwriting/core'
    ]) {
      await expect(software.locator(`a[href="${href}"]`)).toBeVisible();
    }
    const tools = software.getByRole('navigation');
    await expect(tools.getByRole('link')).toHaveText([
      'Alphabet Viewer', 'Browse All Base Symbols', 'Formal SignWriting Analyzer'
    ]);
    expect(await tools.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))))
      .toEqual(['/alphabet/', '/alphabet/reference/', '/analyzer/']);
    await tools.getByRole('link', { name: 'Alphabet Viewer' }).click();
    await expect(page).toHaveURL('/alphabet/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alphabet Viewer');
  });

  test(`Current Work connects the same dated projects to services and libraries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const work = page.getByRole('complementary', { name: 'Current Work' });
    const date = (await work.locator('time').getAttribute('datetime'))!;
    expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Date.parse(date)).toBeGreaterThanOrEqual(Date.parse('2026-12-19'));
    const visibleDate = await work.locator('time').innerText();
    expect(Date.parse(visibleDate + ' UTC')).toBe(Date.parse(date));
    await expect(work.getByRole('heading', { level: 3 })).toHaveCount(4);
    const update = (await work.textContent())!;
    for (const topic of ['Flagship', 'Legacy', 'Nexus', 'SignWriting Platform V3', 'ISWA 2010', 'ISWA 2027', 'FSW', 'SWU']) {
      expect(update).toContain(topic);
    }

    const destinations = () => work.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')));
    const links = await destinations();
    await expect(work.getByRole('link', { name: /ISWA 2010/ })).toHaveAttribute('href', '/alphabet/');
    for (const repo of ['signpuddle', 'core', 'font-ttf', 'font-db', 'sgnw-components']) {
      await expect(work.getByRole('link', { name: new RegExp(`^${repo}$`, 'i') }))
        .toHaveAttribute('href', repositories + repo);
    }

    await work.getByRole('link', { name: /services/i }).click();
    const directory = page.getByRole('region', { name: 'Infrastructure' });
    await expect(directory.locator('a[href="https://signbank.org/sp20/"]')).toBeInViewport();
    await expect(directory.getByRole('link', { name: /Sutton SignWriting Platform/ })).toHaveAttribute('href', '/publications/');
    await expect(work).toHaveText(update);
    await expect(work.locator('time')).toHaveAttribute('datetime', date);
    expect(await destinations()).toEqual(links);
    const invitation = work.getByRole('link', { name: /test.*SignPuddle/i });
    await expect(invitation).toBeVisible();
    await expect(invitation).toHaveAttribute('href', 'mailto:slevinski@signwriting.org?subject=Testing%20SignPuddle');

    await page.goBack();
    await work.getByRole('link', { name: /software/i }).click();
    await expect(directory.locator(`a[href="${repositories}core"]`)).toBeInViewport();
  });
}
