import { expect, test } from '@playwright/test';

for (const width of [360, 1280]) {
  test(`Alphabet opens the Index hand at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    await page.getByRole('navigation', { name: 'Main' }).getByText('Alphabet').click({ timeout: 2000 });
    const selected = page.getByRole('region', { name: 'Selected symbol' });
    await expect(selected.getByRole('heading')).toHaveText('Index');
    await expect(selected.locator('svg')).toBeVisible();
    await expect(selected).toContainText('U+40001');
    await expect(selected.getByRole('img', { name: /hand/i })).toHaveAttribute('src', '/iswa-hands/bw/S10000.png');
  });
}

for (const width of [360, 1280]) {
  test(`browse the matrix and reopen a shared variant at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#page/iswa-alphabet/swu/hands/S100');
    const selected = page.getByRole('region', { name: 'Selected symbol' });
    await expect(page.getByLabel('Display mode')).toHaveValue('swu');
    await expect(page.getByRole('radio')).toHaveCount(96);
    await page.getByRole('radio', { name: 'U+40013' }).check();
    await expect(selected.locator('.sym-line')).toHaveText('\u{f0013}');
    await expect(selected.locator('img')).toHaveAttribute('src', '/iswa-hands/bw/S10010.png');
    await page.reload();
    await expect(selected).toContainText('S10012');
    await page.getByLabel('Category').selectOption('movement');
    await expect(selected.getByRole('heading')).toHaveText('Touch Single');
    await expect(selected.locator('img')).toHaveCount(0);
    await expect(selected.locator('.sym-line')).toHaveText('\u{f61e1}');
    await expect(selected).toContainText('U+461E1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('look up names, keys, SWU characters and code points without losing the selection on a miss', async ({ page }) => {
  await page.goto('/#section/iswa');
  await expect(page.locator('h1')).toHaveText('ISWA 2010');
  const lookup = page.getByRole('searchbox');
  const selected = page.getByRole('region', { name: 'Selected symbol' });
  for (const [input, key] of [['Touch Single', 'S20500'], ['S10012', 'S10012'], ['\u{461e1}', 'S20500'], ['U+40013', 'S10012']]) {
    await lookup.fill(input);
    await lookup.press('Enter');
    await expect(selected).toContainText(key);
  }
  await lookup.fill('no such hand');
  await lookup.press('Enter');
  await expect(page.getByRole('alert')).toContainText('No match');
  await expect(selected).toContainText('S10012');
});

test('a missing fill illustration falls back to the same base', async ({ page }) => {
  await page.goto('/#page/iswa-alphabet/S15b40');
  const image = page.getByRole('img', { name: /hand reference for flat/i });
  await expect(image).toHaveAttribute('src', '/iswa-hands/bw/S15b00.png');
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

test('browse every category and group from a partial Legacy Link', async ({ page }) => {
  await page.goto('/#page/iswa-alphabet/swu/movement');
  const category = page.getByLabel('Category');
  const group = page.getByLabel('Group');
  await expect(category).toHaveValue('movement');
  await expect(page.getByRole('link', { name: 'Share selection' })).toHaveAttribute('href', '/alphabet/#swu/movement');
  const groups = new Set<string>();
  const bases = new Set<string>();
  const values = (name: string) => page.locator(`select[name="${name}"] option`).evaluateAll(
    options => options.map(option => (option as HTMLOptionElement).value));
  const categories = await values('category');
  expect(categories).toHaveLength(7);
  for (const id of categories) {
    await category.selectOption(id);
    for (const key of await values('group')) {
      groups.add(key);
      await group.selectOption(key);
      for (const base of await values('base')) bases.add(base);
    }
  }
  expect(groups.size).toBe(30);
  expect(bases.size).toBe(652);
});
