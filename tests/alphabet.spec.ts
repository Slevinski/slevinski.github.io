import { expect, test } from '@playwright/test';

for (const width of [360, 1280]) {
  test(`Alphabet opens the Index hand at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await nav.getByRole('button', { name: 'Tools' }).click();
    await nav.getByRole('link', { name: 'Alphabet Viewer' }).click();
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
      const keys = await page.locator('button[name=base]').evaluateAll(
        buttons => buttons.map(button => (button as HTMLButtonElement).value));
      for (const base of keys) bases.add(base);
    }
  }
  expect(groups.size).toBe(30);
  expect(bases.size).toBe(652);
});

test('browse by representative glyph and share the illustrated form', async ({ page, browser }) => {
  await page.goto('/alphabet/');
  const circle = page.getByRole('button', { name: /Index on Circle · S10110/ });
  await expect(circle.locator('svg')).toBeVisible({ timeout: 2000 });
  await circle.click();
  const shared = await page.getByRole('link', { name: 'Share selection' }).getAttribute('href');
  const reader = await browser.newPage();
  await reader.goto(new URL(shared!, page.url()).href);
  await expect(reader.getByRole('region', { name: 'Selected symbol' })).toContainText('S10110');
  await expect(reader.getByRole('img', { name: /hand reference/i })).toHaveAttribute('src', '/iswa-hands/bw/S10110.png');
  await reader.close();
});

test('an unavailable variant keeps the last visible glyph', async ({ page }) => {
  await page.goto('/alphabet/');
  const lookup = page.getByRole('searchbox');
  await lookup.fill('Five Fingers Spread Heel');
  await lookup.press('Enter');
  const selected = page.getByRole('region', { name: 'Selected symbol' });
  await expect(selected).toContainText('S14d10');
  await lookup.fill('S2055f');
  await lookup.press('Enter');
  await expect(page.getByRole('alert')).toContainText('No match');
  await expect(selected).toContainText('S14d10');
  await expect(selected.locator('.sym-line')).toBeVisible();
});

test('the Alphabet explanation leads to the complete reference without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/alphabet/');
  await page.getByRole('link', { name: 'About ISWA 2010' }).click({ timeout: 1500 });
  await expect(page).toHaveTitle(/About ISWA 2010/);
  await expect(page.getByRole('main')).toContainText('S10000');
  await page.getByRole('link', { name: 'Browse All Base Symbols' }).click();
  await expect(page).toHaveTitle(/Base Symbol Reference/);
  await expect(page.getByRole('listitem')).toHaveCount(652);
  await expect(page.getByRole('link', { name: /Index on Circle/ }).first()).toHaveAttribute('href', '/alphabet/#key/hands/S100/S10110');
  await page.close();
});

test('find a hand from the explanation and open its representative on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#page/iswa-about');
  await expect(page.locator('h1')).toHaveText('About ISWA 2010');
  await page.getByRole('link', { name: 'Browse All Base Symbols' }).click();
  await page.getByLabel('Category').selectOption('hands', { timeout: 2000 });
  await expect(page.getByRole('listitem')).toHaveCount(261);
  await page.getByLabel('Group').selectOption('S100');
  await page.getByRole('searchbox').fill('circle S101');
  const result = page.getByRole('listitem');
  await expect(result).toHaveCount(1);
  await expect(result.locator('svg')).toBeVisible();
  await result.getByText('Hand examples').click();
  await expect(result.getByRole('img')).toHaveCount(6);
  await expect(result.getByRole('img', { name: /S10110/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await result.getByRole('link', { name: /Index on Circle/ }).click();
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S10110');
});

test('a saved reference opens the exact variant in its original display mode', async ({ page }) => {
  await page.goto('/#page/iswa-reference/swu/hands/S100/S10012');
  await expect(page.getByLabel('Display mode')).toHaveValue('swu', { timeout: 2000 });
  await expect(page.getByLabel('Category')).toHaveValue('hands');
  await expect(page.getByLabel('Group')).toHaveValue('S100');
  const result = page.getByRole('listitem');
  await expect(result).toHaveCount(1);
  await expect(result).toContainText('U+40013');
  await expect(result.locator('.sym-line')).toHaveText('\u{f0013}');
  await result.getByRole('link').click();
  await expect(page.getByLabel('Display mode')).toHaveValue('swu');
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S10012');
});

test('reference lookup never offers an unavailable glyph as a viewer selection', async ({ page }) => {
  await page.goto('/alphabet/reference/');
  const filter = page.getByRole('searchbox');
  await filter.fill('S2055f');
  await expect(page.getByRole('status')).toHaveText('0 of 652 bases', { timeout: 1500 });
  await filter.fill('S14d00');
  await expect(page.getByRole('listitem').getByRole('link')).toContainText('S14d10');
  await filter.fill('U+40013');
  await expect(page.getByRole('listitem').getByRole('link')).toContainText('S10012');
});
