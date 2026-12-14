import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

test.use({ javaScriptEnabled: false });

test('Infrastructure opens between Alphabet and Publications from a reading page', async ({ page }) => {
  await page.goto('/my-story/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  expect((await nav.getByRole('link').allTextContents()).slice(1, 4))
    .toEqual(['Alphabet', 'Infrastructure', 'Publications']);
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
  test(`home features the same four linked projects and roles at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const featured = page.getByRole('region', { name: 'Infrastructure' });
    const rows = featured.getByRole('listitem');
    const names = Object.values(projects).map(([first]) => first.name);
    await expect(rows.getByRole('link')).toHaveText(names);
    const items = await rows.allInnerTexts();
    const links = await rows.getByRole('link').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await featured.getByRole('link', { name: 'Infrastructure' }).click();
    await expect(page).toHaveURL('/infrastructure/');
    const directory = page.getByRole('main').getByRole('listitem');
    for (const [i, href] of links.entries()) {
      const match = directory.filter({ has: page.locator(`a[href="${href}"]`) });
      await expect(match).toHaveText(items[i], { useInnerText: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('home and Infrastructure show the same dated Current Work without scripts', async ({ page }) => {
  await page.goto('/');
  const box = page.getByRole('complementary', { name: 'Current Work' });
  await expect(box).toBeVisible();
  const date = readFileSync('src/content/current-work.md', 'utf8').split(/\s/)[0];
  expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  await expect(box.locator('time')).toHaveAttribute('datetime', date);
  const visibleDate = await box.locator('time').innerText();
  expect(Date.parse(visibleDate + ' UTC')).toBe(Date.parse(date));
  const update = await box.innerText();
  for (const topic of ['login', 'SignPuddle', 'nexus server']) expect(update).toContain(topic);

  await page.goto('/infrastructure/');
  await expect(box).toHaveText(update, { useInnerText: true });
  await expect(box.locator('time')).toHaveAttribute('datetime', date);
});
