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

type Project = {
  name: string;
  href: string;
  role: 'created' | 'maintains' | 'developing';
};

const projects: Record<string, Project[]> = {
  'Writing and dictionary tools': [
    { name: 'SignPuddle', href: 'https://signbank.org/sp20/', role: 'maintains' },
    { name: 'SignMaker', href: 'https://www.sutton-signwriting.io/signmaker/', role: 'created' },
    { name: 'SignPuddle rewrite', href: 'https://github.com/sutton-signwriting/signpuddle', role: 'developing' }
  ],
  'Software foundations': [
    { name: 'Sutton SignWriting fonts', href: 'https://github.com/sutton-signwriting/font-ttf', role: 'created' },
    { name: 'Core for JavaScript', href: 'https://github.com/sutton-signwriting/core', role: 'created' },
    { name: 'Core for Python', href: 'https://github.com/sutton-signwriting/core-py', role: 'maintains' },
    { name: 'Web components', href: 'https://github.com/sutton-signwriting/sgnw-components', role: 'created' },
    { name: 'Font database', href: 'https://github.com/sutton-signwriting/font-db', role: 'created' }
  ],
  'Sites and preservation': [
    { name: 'SignWriting Library', href: 'https://www.signwriting.org/library/', role: 'maintains' },
    { name: 'Sutton SignWriting Office', href: 'https://office.signwriting.org/', role: 'maintains' },
    { name: 'SignPuddle dictionary export', href: 'https://signbank.org/sp20/export.php?ui=1&sgn=4', role: 'maintains' }
  ],
  'Encoding and compatibility': [
    { name: 'Formal SignWriting Analyzer', href: '/analyzer/', role: 'created' },
    { name: 'International SignWriting Alphabet 2010', href: '/alphabet/', role: 'maintains' },
    { name: 'FSW and SWU', href: '/publications/formal-signwriting/fsw-and-swu/', role: 'created' },
    { name: 'Unicode 8 library', href: 'https://github.com/sutton-signwriting/unicode8', role: 'created' }
  ]
};

test('readers can choose by purpose and see Steve’s role beside each project', async ({ page }) => {
  await page.goto('/infrastructure/');
  const main = page.getByRole('main');
  for (const [group, items] of Object.entries(projects)) {
    const heading = main.getByRole('heading', { name: group, level: 2 });
    await expect(heading).toBeVisible();
    const rows = heading.locator('+ ul').getByRole('listitem');
    await expect(rows).toHaveCount(items.length);
    for (const { name, href, role } of items) {
      const link = page.getByRole('link', { name, exact: true });
      const item = rows.filter({ has: link });
      await expect(item.getByRole('link')).toHaveAttribute('href', href);
      await expect(item.getByText(role, { exact: true })).toBeVisible();
      await expect(item).toContainText(/(created|maintains|developing)\s*.+\./);
    }
  }
});

for (const width of [360, 1280]) {
  test(`home links to working software, the dictionary export and three tools at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/#infrastructure');
    const software = page.getByRole('region', { name: 'Software and Infrastructure' });
    await expect(software.getByRole('heading', { level: 2 })).toBeInViewport();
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
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alphabet');
  });
}

test('home and Infrastructure show the same dated Current Work without scripts', async ({ page }) => {
  await page.goto('/');
  const box = page.getByRole('complementary', { name: 'Current Work' });
  await expect(box).toBeVisible();
  const date = (await box.locator('time').getAttribute('datetime'))!;
  expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(Date.parse(date)).toBeGreaterThanOrEqual(Date.parse('2026-12-19'));
  const visibleDate = await box.locator('time').innerText();
  expect(Date.parse(visibleDate + ' UTC')).toBe(Date.parse(date));
  await expect(box.getByRole('heading', { level: 3 })).toHaveCount(4);
  const update = await box.textContent();
  for (const topic of ['Flagship', 'Legacy', 'Nexus', 'SignWriting Platform V3', 'ISWA 2027', 'FSW', 'SWU']) {
    expect(update).toContain(topic);
  }
  const destinations = () => box.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')));
  const links = await destinations();
  expect(links).toEqual(expect.arrayContaining([
    '/infrastructure/', '/alphabet/', 'mailto:slevinski@signwriting.org?subject=Testing%20SignPuddle',
    ...['signpuddle', 'core', 'font-ttf', 'font-db', 'sgnw-components'].map(repo => 'https://github.com/sutton-signwriting/' + repo)
  ]));

  await box.getByRole('link', { name: /services/i }).click();
  await expect(page).toHaveURL('/infrastructure/');
  await expect(box).toHaveText(update!);
  await expect(box.locator('time')).toHaveAttribute('datetime', date);
  expect(await destinations()).toEqual(links);
});
