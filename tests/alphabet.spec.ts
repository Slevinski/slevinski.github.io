import { expect, test, type Locator } from '@playwright/test';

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
    const matrix = page.getByRole('table');
    await expect(matrix.getByRole('radio')).toHaveCount(96);
    await expect(matrix.getByRole('rowheader')).toHaveCount(width === 360 ? 16 : 6);
    await expect(matrix.getByRole('columnheader')).toHaveCount(width === 360 ? 7 : 17);
    await page.getByRole('radio', { name: 'U+40013' }).check();
    await expect(selected.locator('.sym-line')).toHaveText('\u{f0013}');
    await expect(selected.locator('img')).toHaveAttribute('src', '/iswa-hands/bw/S10010.png');
    await page.reload();
    await expect(selected).toContainText('S10012');
    if (width === 360) await page.getByLabel('Category').selectOption('movement');
    else await page.getByRole('radio', { name: /Movement 242/ }).check();
    await expect(selected.getByRole('heading')).toHaveText('Touch Single');
    await expect(selected.locator('img')).toHaveCount(0);
    await expect(selected.locator('.sym-line')).toHaveText('\u{f61e1}');
    await expect(selected).toContainText('U+461E1');
    await expect(matrix.getByRole('radio', { name: 'U+46240' })).toBeDisabled();
    if (width === 360) await page.getByLabel('Group').selectOption('S2d5');
    else await page.getByRole('radio', { name: /Curves Parallel Floor Plane S2d5/ }).check();
    await expect(selected).toContainText('S2d500');
    await page.goBack();
    await expect(selected).toContainText('S20500');
    await page.goBack();
    await expect(matrix.getByRole('radio', { name: 'U+40013' })).toBeChecked();
    await expect(selected).toContainText(/Fill\s*1/);
    await expect(selected).toContainText(/Rotation\s*2/);
    await expect(selected.getByRole('img')).toHaveCSS('transform', 'matrix(0, -1, 1, 0, 0, 0)');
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
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(selected).toContainText('S10012');
});

for (const width of [360, 1280]) {
  test(`recover from a miss and share a suggested base at ${width}px`, async ({ page, browser }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/alphabet/#key/movement/S205');
    const lookup = page.getByRole('searchbox');
    await lookup.fill('S2055f');
    await lookup.press('Enter');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'S20500' })).toBeChecked();
    await lookup.fill('index on');
    await expect(page.getByRole('alert')).toHaveCount(0);
    const suggestion = page.getByRole('search').getByRole('button', { name: /Index on Circle.*S10110/ });
    await expect(suggestion.locator('svg')).toBeVisible();
    await suggestion.press('Enter');
    const selected = page.getByRole('region', { name: 'Selected symbol' });
    await expect(selected).toContainText('S10110');
    await page.getByLabel('Display mode').selectOption('swu');
    await page.getByRole('radio', { name: 'U+40073' }).check();
    const url = await page.getByRole('link', { name: 'Share selection' }).getAttribute('href');
    expect(url).toBe('/alphabet/#swu/hands/S100/S10112');
    const fresh = await browser.newPage();
    await fresh.goto(new URL(url!, page.url()).href);
    await expect(fresh.getByLabel('Display mode')).toHaveValue('swu');
    await expect(fresh.getByRole('radio', { name: 'U+40073' })).toBeChecked();
    await expect(fresh.getByRole('img', { name: /hand reference/i })).toHaveAttribute('src', '/iswa-hands/bw/S10110.png');
    await fresh.close();
  });
}

for (const width of [360, 1280]) {
  test(`a missing illustration identifies the fallback without changing the selected form at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/#page/iswa-alphabet/S15b40');
    const selected = page.getByRole('region', { name: 'Selected symbol' });
    const image = selected.getByRole('img', { name: /hand reference for flat/i });
    await expect(image).toHaveAttribute('src', '/iswa-hands/bw/S15b00.png');
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(selected).toContainText('S15b40');
    await expect(selected).toContainText('S15b00');
    await expect(page.getByRole('button', { pressed: true })).toBeInViewport();
    await page.getByRole('radio', { name: 'S15b18' }).check();
    await expect(image).toHaveAttribute('src', '/iswa-hands/bw/S15b10.png');
    await expect(image).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)');
    await expect(selected).not.toContainText('S15b00');

    // Simulate a lost image for a form that does have a glyph.
    await page.route('**/iswa-hands/bw/S15b20.png', route => route.abort());
    await page.getByRole('radio', { name: 'S15b22' }).check();
    await expect(image).toHaveAttribute('src', '/iswa-hands/bw/S15b00.png');
    await expect(selected.locator('svg')).toBeVisible();
    await expect(selected).toContainText('S15b22');
    await expect(selected).toContainText('S15b02');
    await expect(image).toHaveCSS('transform', 'matrix(0, -1, 1, 0, 0, 0)');
  });
}

test('the selected base stays visible when the panels reflow', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.goto('/alphabet/#S10310');
  const base = page.getByRole('button', { name: /Index on Oval/, pressed: true });
  await expect(base).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 360, height: 850 });
  await expect(page.getByLabel('Group')).toHaveValue('S100');
  await expect(base).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('radio', { name: 'S10310' })).toBeChecked();
});

test('browse every category and group from a partial Legacy Link', async ({ page }) => {
  await page.goto('/#page/iswa-alphabet/swu/movement');
  const categories = page.getByRole('radiogroup', { name: 'Categories' }).getByRole('radio');
  const choices = page.getByRole('radiogroup', { name: 'Groups' }).getByRole('radio');
  await expect(categories).toHaveCount(7);
  await expect(page.getByRole('radio', { name: /Movement 242/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: /Contact S205/ })).toBeChecked();
  await expect(page.getByRole('link', { name: 'Share selection' })).toHaveAttribute('href', '/alphabet/#swu/movement');
  const groups = new Set<string>();
  const bases = new Set<string>();
  for (const category of await categories.all()) {
    await category.check();
    for (const group of await choices.all()) {
      await group.check();
      groups.add(await group.inputValue());
      const buttons = page.getByRole('region', { name: /bases/i }).getByRole('button');
      for (const key of await buttons.evaluateAll(items => items.map(item => (item as HTMLButtonElement).value))) {
        bases.add(key);
      }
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
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(selected).toContainText('S14d10');
  await expect(selected.locator('.sym-line')).toBeVisible();
});

test('a missing font leaves the explanation available without marking valid forms unavailable', async ({ page }) => {
  await page.route('**/*SuttonSignWritingLine*.ttf', route => route.abort());
  await page.goto('/alphabet/#key/hands/S100/S10012');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
  await page.getByRole('link', { name: 'About ISWA 2010' }).click();
  await expect(page).toHaveTitle(/About ISWA 2010/);
});

async function expectViewerLinks(result: Locator, href: string) {
  const links = result.getByRole('link');
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', href);
}

test('the Alphabet explanation leads to the complete reference without scripts', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/alphabet/');
  await expect(page.getByRole('table')).toHaveCount(0);
  await page.getByRole('link', { name: 'About ISWA 2010' }).click({ timeout: 1500 });
  await expect(page).toHaveTitle(/About ISWA 2010/);
  const example = page.getByRole('link', { name: 'S10000' });
  await expect(example).toHaveAttribute('href', '/alphabet/#key/hands/S100/S10000');
  await example.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alphabet Viewer');
  await page.goBack();
  await page.getByRole('link', { name: 'Browse All Base Symbols' }).click();
  await expect(page).toHaveTitle(/Browse All Base Symbols/);
  const table = page.getByRole('table');
  await expect(table.getByRole('columnheader')).toHaveText(['Symbol', 'Name', 'Base', 'Category', 'Group', 'FSW']);
  const rows = table.locator('tbody tr');
  await expect(rows).toHaveCount(652);
  const keys = await rows.evaluateAll(rows => rows.map(row => row.children[2].textContent));
  expect(new Set(keys).size).toBe(652);
  const circle = rows.filter({ hasText: 'S10110' });
  await expect(circle.getByRole('cell').last()).toHaveText('S10110');
  await expectViewerLinks(circle, '/alphabet/#key/hands/S100/S10110');
  await expect(circle.getByRole('link', { name: 'Index on Circle', exact: true })).toBeVisible();
  await expect(circle.locator('svg')).toBeVisible();
  await expect(circle.locator('svg')).toContainText('\u{f0071}');
  await page.close();
});

test('find a hand from the explanation and open its representative on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/#page/iswa-about');
  await expect(page.locator('h1')).toHaveText('About ISWA 2010');
  await page.getByRole('link', { name: 'Browse All Base Symbols' }).click();
  await page.getByLabel('Category').selectOption('hands', { timeout: 10000 });
  await expect(page.getByRole('rowheader')).toHaveCount(261);
  await page.getByLabel('Group').selectOption('S100');
  await page.getByRole('searchbox').fill('circle S101');
  const result = page.getByRole('table').locator('tbody tr');
  await expect(result).toHaveCount(1);
  await expect(result.locator('svg')).toBeVisible();
  const name = result.getByRole('link', { name: 'Index on Circle', exact: true });
  await page.getByRole('status').evaluate(el => el.scrollIntoView());
  await expect(name).toBeInViewport({ ratio: 1, timeout: 1500 });
  const scroll = page.getByRole('region', { name: /base symbols/i });
  await scroll.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => scroll.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  const hand = page.getByLabel(/hand examples.*Index on Circle/i);
  await expect(hand.getByRole('img')).toHaveAttribute('src', '/iswa-hands/bw/S10110.png');
  await hand.press('Enter');
  const examples = page.getByRole('group', { name: /Index on Circle/ }).getByRole('img');
  await expect(examples).toHaveCount(6);
  await expect(examples.last()).toHaveAttribute('src', '/iswa-hands/bw/S10150.png');
  await examples.last().scrollIntoViewIfNeeded();
  await expect(examples.last()).toBeInViewport();
  await hand.press('Space');
  await expect(examples).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.getByLabel('Display mode').selectOption('swu');
  await name.click();
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S10110');
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('circle S101');
  await expect(page.getByLabel('Group')).toHaveValue('S100');
  await expect(page.getByLabel('Display mode')).toHaveValue('swu');
});

test('a saved reference opens the exact variant in its original display mode', async ({ page }) => {
  await page.goto('/#page/iswa-reference/swu/hands/S100/S10012');
  await expect(page.getByLabel('Display mode')).toHaveValue('swu', { timeout: 2000 });
  await expect(page.getByLabel('Category')).toHaveValue('hands');
  await expect(page.getByLabel('Group')).toHaveValue('S100');
  const result = page.getByRole('table').locator('tbody tr');
  await expect(result).toHaveCount(1);
  await expect(result).toContainText('U+40013');
  await expect(result.locator('svg')).toHaveText('\u{f0013}');
  const share = await page.getByRole('link', { name: 'Share filters' }).getAttribute('href');
  await page.goto(share!);
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('S10012');
  await expect(page.getByLabel('Category')).toHaveValue('hands');
  await expect(page.getByLabel('Group')).toHaveValue('S100');
  await result.getByRole('link', { name: /U\+40013/ }).press('Enter');
  await expect(page.getByLabel('Display mode')).toHaveValue('swu');
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S10012');
});

test('reference lookup never offers an unavailable glyph as a viewer selection', async ({ page }) => {
  await page.goto('/alphabet/reference/');
  const filter = page.getByRole('searchbox');
  await filter.fill('S2055f');
  await expect(page.getByRole('status')).toHaveText('0 of 652 bases', { timeout: 1500 });
  await filter.fill('S14d00');
  await expect(page.getByRole('cell', { name: 'S14d10', exact: true })).toBeVisible();
  await filter.fill('U+40013');
  await expect(page.getByRole('cell', { name: 'S10012', exact: true })).toBeVisible();
});

test('combine base filters, change category and reset after an empty result', async ({ page }) => {
  await page.goto('/alphabet/reference/#key/hands/S100');
  const category = page.getByLabel('Category');
  const group = page.getByLabel('Group');
  const filter = page.getByRole('searchbox');
  const count = page.getByRole('status');
  const table = page.getByRole('table');
  await expect(count).toHaveText('14 of 652 bases');
  await expect(group.getByRole('option')).toHaveCount(11);
  await category.selectOption('movement');
  await expect(group).toHaveValue('');
  await expect(group.getByRole('option', { name: 'Index' })).toHaveCount(0);
  await expect(count).toHaveText('242 of 652 bases');
  await group.selectOption('S205');
  await filter.fill('contact single touch');
  await expect(count).toHaveText('1 of 652 bases');
  await expect(table.getByRole('rowheader')).toHaveText('Touch Single');
  await expect(table.getByLabel(/hand examples/i)).toHaveCount(0);
  await page.getByLabel('Display mode').selectOption('swu');
  await expect(table.getByRole('columnheader').last()).toHaveText('SWU');
  await expect(table.getByRole('cell').last()).toHaveText('U+461E1');
  await filter.fill('\u{40013}');
  await expect(count).toHaveText('0 of 652 bases');
  await expect(table.getByRole('link')).toHaveCount(0);
  await expect(table.getByRole('cell')).toHaveText(/\S/);
  await page.getByRole('button', { name: /reset/i }).press('Enter', { timeout: 1500 });
  await expect(count).toHaveText('652 of 652 bases');
  await expect(group.getByRole('option')).toHaveCount(31);
  await expect(category).toHaveValue('');
  await expect(group).toHaveValue('');
  await expect(filter).toHaveValue('');
  await filter.fill('\u{461e1}');
  await expect(count).toHaveText('1 of 652 bases');
  await table.getByRole('link', { name: 'Touch Single' }).click();
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S20500');
});

test('missing hand images leave the available examples and exact viewer links intact', async ({ page }) => {
  await page.route('**/iswa-hands/bw/S15b10.png', route => route.abort());
  await page.goto('/alphabet/reference/#swu/hands/S14c/S15b12');
  const hand = page.getByLabel(/hand examples.*Flat, Between Palm Facings/i);
  const preview = hand.getByRole('img');
  await expect(preview).toHaveAttribute('src', '/iswa-hands/bw/S15b00.png');
  await expect(preview).toHaveCSS('transform', 'matrix(0, -1, 1, 0, 0, 0)');
  await hand.click();
  const examples = page.getByRole('group', { name: /Flat, Between Palm Facings/ }).getByRole('img');
  await expect(examples).toHaveCount(3);
  await expect(examples.last()).toHaveAttribute('src', '/iswa-hands/bw/S15b30.png');
  await expectViewerLinks(page.getByRole('table'), '/alphabet/#swu/hands/S14c/S15b12');
  await page.getByRole('link', { name: 'Flat, Between Palm Facings' }).click();
  await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S15b12');
  await expect(page.getByLabel('Display mode')).toHaveValue('swu');
});

test('a wrapped hand name stays clear of its examples on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/alphabet/reference/');
  const name = 'Baby Index Thumb, Index Thumb Angle Out';
  await page.getByRole('searchbox').fill(name);
  await page.getByLabel('Hand examples for ' + name).click();
  const link = page.getByRole('link', { name, exact: true });
  const examples = page.getByRole('group', { name });
  const bottom = await link.evaluate(el => el.getBoundingClientRect().bottom);
  expect(await examples.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(bottom);
});

test('a saved variant waits for its font without reporting a miss', async ({ page }) => {
  const font = Promise.withResolvers<void>();
  await page.route('**/*SuttonSignWritingLine*.ttf', async route => {
    await font.promise;
    await route.continue();
  });
  await page.goto('/alphabet/reference/#swu/hands/S100/S10012', { waitUntil: 'domcontentloaded' });
  const status = page.getByRole('status');
  try {
    await expect(page.getByRole('searchbox')).toHaveValue('S10012');
    await expect(status).not.toContainText('0 of 652', { timeout: 1000 });
    await expect(page.getByRole('table').getByRole('link')).toHaveCount(0);
  } finally {
    font.resolve();
  }
  await expect(status).toHaveText('1 of 652 bases');
  await expect(page.getByRole('cell').last()).toHaveText('U+40013');
});
