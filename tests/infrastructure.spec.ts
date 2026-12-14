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

const projects = {
  'Writing and dictionary tools': [
    ['SignPuddle', 'https://signbank.org/sp20/', 'maintains'],
    ['SignMaker', 'https://www.sutton-signwriting.io/signmaker/', 'created'],
    ['SignPuddle rewrite', 'https://github.com/sutton-signwriting/signpuddle', 'developing']
  ],
  'Software foundations': [
    ['Sutton SignWriting fonts', 'https://github.com/sutton-signwriting/font-ttf', 'created'],
    ['Core for JavaScript', 'https://github.com/sutton-signwriting/core', 'created'],
    ['Core for Python', 'https://github.com/sutton-signwriting/core-py', 'maintains'],
    ['Web components', 'https://github.com/sutton-signwriting/sgnw-components', 'created'],
    ['Font database', 'https://github.com/sutton-signwriting/font-db', 'created']
  ],
  'Sites and preservation': [
    ['SignWriting Library', 'https://www.signwriting.org/library/', 'maintains'],
    ['Sutton SignWriting Office', 'https://office.signwriting.org/', 'maintains'],
    ['SignPuddle dictionary export', 'https://signbank.org/sp20/export.php?ui=1&sgn=4', 'maintains']
  ],
  'Encoding and compatibility': [
    ['Formal SignWriting Analyzer', '/analyzer/', 'created'],
    ['International SignWriting Alphabet 2010', '/alphabet/', 'maintains'],
    ['FSW and SWU', '/publications/formal-signwriting/fsw-and-swu/', 'created'],
    ['Unicode 8 library', 'https://github.com/sutton-signwriting/unicode8', 'created']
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
    for (const [name, href, role] of items) {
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
    await expect(rows.getByRole('link')).toHaveText([
      'SignPuddle', 'Sutton SignWriting fonts', 'SignWriting Library', 'Formal SignWriting Analyzer'
    ]);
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
