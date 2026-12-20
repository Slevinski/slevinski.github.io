import { homeSigns } from './home-signs';
import { expect, test, type Page } from '@playwright/test';

function previewOf(page: Page) {
  return page.getByRole('region', { name: 'Preview' });
}

// SuttonSignWritingLine maps the ISWA inventory to these glyphs.
const lineGlyph = /^[\u{f0001}-\u{ff480}]$/u;

const legacy = '/#page/formal-signwriting-analyzer';
const sign = 'M500x500S10000480x480';
const unicode = '𝠃𝤆𝤆񀀁𝣲𝣲';

// FormalAnalyzerPanel examples at c848bd3.
const sample = 'AS10011S10019S2e704S2e748M525x535S2e748483x510S10011501x466S2e704510x500S10019476x475';
const sampleSwu = '𝠀񀀒񀀚񋚥񋛩𝠃𝤟𝤩񋛩𝣵𝤐񀀒𝤇𝣤񋚥𝤐𝤆񀀚𝣮𝣭';

test('Publications opens the analyzer with a working example', async ({ page }) => {
  await page.goto('/publications/');
  await page.getByRole('link', { name: 'Formal SignWriting Analyzer' }).click();
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(sample);
  await expect(page.getByRole('status')).toContainText('FSW');
  await expect(previewOf(page).getByText(lineGlyph)).toHaveCount(4);
  await expect(page.getByLabel('Equivalent SWU')).toHaveText(sampleSwu);
  await expect.poll(() => page.evaluate(() =>
    Array.from(document.fonts).some(font => font.family === 'SuttonSignWritingOneD' && font.status === 'loaded')
  )).toBe(true);
});

test('a failed drawing font leaves shared text usable and explains the missing preview', async ({ page }) => {
  await page.route('**/*SuttonSignWritingLine*.ttf', route => route.abort());
  await page.goto('/analyzer/#fsw/' + sign);
  const alert = previewOf(page).getByRole('alert');
  await expect(alert).toHaveText(/\S/);
  await page.getByRole('button', { name: 'Convert to SWU' }).click();
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(unicode);
  await page.getByRole('button', { name: 'FSW text' }).click();
  await expect(alert).toBeVisible();
  await expect(page.getByRole('button', { name: /preview scale|Print preview/i })).toHaveCount(0);
  const segments = page.getByRole('region', { name: 'Detected segments' });
  await segments.getByRole('button').last().press('Enter');
  await page.getByRole('button', { name: 'Use selected' }).press('Enter');
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue('S38800464x496');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(alert).toHaveCount(0);
});

test('a shared SWU symbol opens and converts back to its key', async ({ page }) => {
  await page.goto(legacy + '/swu/񀀁');
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue('񀀁');
  await expect(page.getByRole('status')).toContainText('SWU symbol');
  await expect(previewOf(page).getByText(lineGlyph)).toBeVisible();
  await expect(page.getByLabel('Equivalent FSW')).toHaveText('S10000');
});

test('a shared passage keeps its spacing through conversion and editing', async ({ page }) => {
  const passage = ' ' + sign + '  ' + sign + '\n';
  await page.goto(legacy + '/fsw/' + encodeURIComponent(passage));
  const input = page.getByRole('textbox', { name: 'Input' });
  await expect(input).toHaveValue(passage);
  await expect(page.getByRole('status')).toHaveText('FSW passage');
  await expect(previewOf(page).getByText(lineGlyph)).toHaveCount(2);
  await expect(page.getByLabel('Equivalent SWU')).toHaveJSProperty('textContent', ' ' + unicode + '  ' + unicode + '\n');
  await input.fill(unicode);
  const share = await page.getByRole('link', { name: 'Share analysis' }).getAttribute('href');
  await page.goto('about:blank');
  await page.goto(share!);
  await expect(input).toHaveValue(unicode);
  await expect(page.getByRole('status')).toHaveText('SWU sign');
  await expect(page.getByLabel('Equivalent FSW')).toHaveText(sign);
});

test('unfamiliar text survives one decode and an explicit empty input stays empty', async ({ page }) => {
  await page.goto(legacy + '/text/%20one/%2F%20%252F%20%23%3F%26+%20񀀁%20');
  const input = page.getByRole('textbox', { name: 'Input' });
  await expect(input).toHaveValue(' one// %2F #?&+ 񀀁 ');
  await expect(page.getByRole('button', { name: /Convert/ })).toBeDisabled();
  await expect(previewOf(page).locator('svg')).toHaveCount(0);
  await page.goto(legacy + '/text/%FF񀀁%20%252F');
  await expect(input).toHaveValue('%FF񀀁 %2F');
  await page.goto(legacy + '/text/');
  await expect(input).toHaveValue('');
});

test('adjacent SWU signs form a passage without inserting spaces', async ({ page }) => {
  await page.goto(legacy + '/swu/' + unicode.repeat(2));
  await expect(page.getByRole('status')).toHaveText('SWU passage');
  await expect(page.getByLabel('Equivalent FSW')).toHaveText(sign.repeat(2));
  await expect(previewOf(page).getByText(lineGlyph)).toHaveCount(2);
});

test('a sorting sequence without spatial symbols still converts', async ({ page }) => {
  await page.goto(legacy + '/fsw/AS10000M500x500');
  await expect(page.getByRole('status')).toHaveText('FSW sign');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('𝠀񀀁𝠃𝤆𝤆');
  await expect(previewOf(page)).toContainText(/\S/);
  await expect(previewOf(page).locator('svg')).toHaveCount(0);
});

test('both home signs open their standard FSW spellings in the analyzer', async ({ page }) => {
  for (const [caption, spelling] of Object.entries(homeSigns)) {
    await page.goto('/');
    const figure = page.getByRole('figure').filter({ hasText: caption });
    const inspect = figure.getByRole('link', { name: new RegExp(caption + '.*Analyzer') });
    await expect(inspect).toHaveAttribute('href', '/analyzer/#fsw/' + spelling);
    await inspect.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(spelling);
    await expect(page.getByRole('status')).toHaveText('FSW sign');
  }
});

test('the sign and text examples show the same material in both encodings', async ({ page }) => {
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  for (const [encoding, first, equivalentSign, last] of [
    ['SWU', sampleSwu, sample, '񏌁𝣢𝤂'],
    ['FSW', sample, sampleSwu, 'S38800464x496']
  ]) {
    await page.getByRole('button', { name: encoding + ' text' }).press('Enter');
    await expect(page.getByRole('status')).toHaveText(encoding + ' passage');
    const parts = (await input.inputValue()).split(' ');
    expect(parts).toHaveLength(45);
    expect(parts[0]).toBe(first);
    expect(parts.at(-1)).toBe(last);
    await expect(previewOf(page).locator('svg')).toHaveCount(45);
    await page.getByRole('button', { name: encoding + ' sign' }).click();
    await expect(input).toHaveValue(first);
    await expect(page.getByLabel(/^Equivalent /)).toHaveText(equivalentSign);
    await expect(previewOf(page).locator('svg')).toBeVisible();
  }
});

test('conversion preserves style and spacing, and Clear returns focus for another sign', async ({ page }) => {
  const fsw = ' ' + sign + '-D_red_  ' + sign + '\n';
  const swu = ' ' + unicode + '-D_red_  ' + unicode + '\n';
  await page.goto(legacy + '/text/' + encodeURIComponent(fsw));
  const input = page.getByRole('textbox', { name: 'Input' });
  const argument = page.getByRole('combobox', { name: 'Link argument' });
  await expect(input).toHaveValue(fsw);
  await expect(argument).toHaveValue('text');
  await expect(page.getByLabel('Equivalent SWU')).toHaveJSProperty('textContent', swu);
  await page.getByRole('button', { name: 'Convert to SWU' }).press('Enter');
  await expect(input).toHaveValue(swu);
  await expect(argument).toHaveValue('swu');
  await expect(previewOf(page).locator('svg')).toHaveCount(2);
  await page.getByRole('button', { name: 'Convert to FSW' }).click();
  await expect(input).toHaveValue(fsw);
  await expect(argument).toHaveValue('fsw');

  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('');
  const status = page.getByRole('status');
  await expect(status).toHaveText(/\S/);
  const empty = await status.innerText();
  await input.fill('S10000?');
  await expect(status).not.toHaveText(empty);
  await expect(page.getByRole('button', { name: /Convert/ })).toBeDisabled();
  await expect(page.getByLabel(/^Equivalent /)).toHaveCount(0);
  await expect(previewOf(page).locator('svg')).toHaveCount(0);
  await input.press('Backspace');
  await expect(input).toHaveValue('S10000');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('񀀁');
  await expect(previewOf(page).locator('svg')).toBeVisible();
});

test('the preview sits beside the editor on desktop and below it on phones', async ({ page }) => {
  await page.goto('/analyzer/');
  await page.getByRole('button', { name: 'SWU text' }).click();
  const preview = previewOf(page);
  await expect(preview.locator('svg')).toHaveCount(45);
  for (const width of [1280, 768, 360, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const field = await page.getByRole('textbox', { name: 'Input' }).boundingBox();
    const drawing = await preview.boundingBox();
    if (width === 1280) {
      expect(drawing!.x).toBeGreaterThan(field!.x + field!.width);
      expect(drawing!.y).toBeLessThan(field!.y + field!.height);
    } else if (width <= 360) {
      expect(drawing!.y).toBeGreaterThan(field!.y + field!.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('a Wikimedia link takes precedence without replacing the draft, even for empty input', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Input' });
  const argument = page.getByRole('combobox', { name: 'Link argument' });
  await page.goto('/analyzer/');
  const draft = ' %2F  / ' + unicode;
  await input.fill(draft);
  await page.reload();
  await expect(input).toHaveValue(draft);
  await expect(argument).toHaveValue('text');

  // Beckoning sign from https://www.wikidata.org/wiki/Property:P14164
  const beckoning = 'M517x516S16e30494x496S22114484x485';
  await page.goto(legacy + '/fsw/' + beckoning);
  await expect(input).toHaveValue(beckoning);
  await expect(argument).toHaveValue('fsw');
  await expect(previewOf(page).getByText(lineGlyph)).toHaveCount(2);
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('𝠃𝤗𝤖񂥱𝤀𝤂񆱵𝣶𝣷');
  await page.goto('/analyzer/#swu/');
  await expect(input).toHaveValue('');
  await expect(argument).toHaveValue('swu');
  await page.goto('/analyzer/');
  await expect(input).toHaveValue(draft);
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.reload();
  await expect(input).toHaveValue('');
  await expect(page.getByRole('button', { name: /Convert/ })).toBeDisabled();
});

test('sharing preserves the selected argument through refresh, fragment changes and Back', async ({ page }) => {
  await page.goto(legacy + '/swu/񀀁');
  const input = page.getByRole('textbox', { name: 'Input' });
  const argument = page.getByRole('combobox', { name: 'Link argument' });
  const share = page.getByRole('link', { name: 'Share analysis' });
  await expect(input).toHaveValue('񀀁');
  await input.fill(sign);
  for (const source of ['fsw', 'swu', 'text']) {
    await argument.selectOption(source);
    await expect(share).toHaveAttribute('href', '/analyzer/#' + source + '/' + sign);
  }
  await share.click();
  await expect(page).toHaveURL('/analyzer/#text/' + sign);
  await page.reload();
  await expect(input).toHaveValue(sign);
  await expect(argument).toHaveValue('text');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText(unicode);

  await page.evaluate(() => location.hash = 'fsw/100% / %252F /񀀁');
  await expect(input).toHaveValue('100% / %2F /񀀁');
  await expect(argument).toHaveValue('fsw');
  await expect(share).toHaveAttribute('href', '/analyzer/#fsw/' + encodeURIComponent('100% / %2F /񀀁'));
  await page.goBack();
  await expect(input).toHaveValue(sign);
  await expect(argument).toHaveValue('text');
  await page.goBack();
  await expect(input).toHaveValue('񀀁');
  await expect(argument).toHaveValue('swu');
  await expect(page.getByLabel('Equivalent FSW')).toHaveText('S10000');
});

test('when browser storage is blocked, edits still convert and share with a warning', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError'); }
    });
  });
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  await expect(input).toHaveValue(sample);
  await input.fill('S10000');
  await page.getByRole('button', { name: 'Convert to SWU' }).click();
  await expect(input).toHaveValue('񀀁');
  await expect(page.getByRole('alert')).toHaveText(/\S/);
  await page.getByRole('link', { name: 'Share analysis' }).click();
  await page.reload();
  await expect(input).toHaveValue('񀀁');
  await expect(page.getByRole('combobox', { name: 'Link argument' })).toHaveValue('swu');
  await expect(previewOf(page).locator('svg')).toBeVisible();
});

test('an ordinary anchor leaves a shared analysis in place', async ({ page }) => {
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  await input.fill('previous draft');
  await page.goto('/analyzer/#fsw/S10000');
  await expect(input).toHaveValue('S10000');
  await page.goto('/analyzer/#preview');
  await expect(previewOf(page)).toBeInViewport();
  await expect(input).toHaveValue('S10000');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('񀀁');
  await page.goBack();
  await expect(input).toHaveValue('S10000');
  await page.goBack();
  await expect(input).toHaveValue('previous draft');
});

test('typing respects a manually chosen link argument while detection follows the input', async ({ page }) => {
  await page.goto('/analyzer/');
  const argument = page.getByRole('combobox', { name: 'Link argument' });
  await argument.selectOption('text');
  await page.getByRole('textbox', { name: 'Input' }).fill('S10000');
  await expect(page.getByRole('status')).toHaveText('FSW symbol');
  await expect(argument).toHaveValue('text');
  await expect(page.getByRole('link', { name: 'Share analysis' })).toHaveAttribute('href', '/analyzer/#text/S10000');
});

for (const width of [360, 1280]) {
  test(`inspect the spatial symbols of a sign and open a variant at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/analyzer/#swu/' + sampleSwu);
    await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(sampleSwu);
    const summary = page.getByLabel('Quick inspection');
    await expect(summary.locator('dd')).toHaveText(['SWU', /sign/i, '1', '1', '0', '0']);
    const structure = page.getByRole('region', { name: 'Structural breakdown' });
    await expect(structure.locator('dd')).toHaveText([/Sign.*SWU/, /\(M\)/, '525x535', '4', '4']);
    const table = structure.getByRole('table');
    expect(await table.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    const rows = structure.getByRole('row');
    await expect(rows).toHaveCount(5);
    const first = rows.nth(1);
    await expect(first.getByText('\u{fb6e9}', { exact: true })).toBeVisible();
    await expect(first.getByRole('cell')).toHaveText([/./, 'S2e748', '񋛩', '483x510']);
    await expect(rows.last()).toContainText('476x475');
    await first.getByRole('link', { name: 'S2e748' }).press('Enter');
    await expect(page.getByRole('region', { name: 'Selected symbol' })).toContainText('S2e748');
  });
}

test('punctuation and standalone symbols keep style data separate from markup and encoding', async ({ page }) => {
  const style = '-D_red_--firstClass secondClass!M500x500!';
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  await input.fill('S38800464x496' + style);
  const summary = page.getByLabel('Quick inspection');
  const structure = page.getByRole('region', { name: 'Structural breakdown' });
  await expect(summary.locator('dd')).toHaveText(['FSW', /punctuation/i, '1', '0', '0', '1']);
  await expect(structure.locator('dd')).toHaveText([/Punctuation.*FSW/, '464x496', /punctuation/i, style]);
  await expect(structure.getByRole('link', { name: 'S38800' })).toHaveAttribute('href', '/alphabet/#key/S38800');
  await expect(structure.getByRole('cell', { name: '񏌁' })).toBeVisible();
  await page.getByRole('button', { name: 'Convert to SWU' }).click();
  await expect(input).toHaveValue('񏌁𝣢𝤂' + style);
  await expect(structure.getByText(style)).toBeVisible();
  await expect(page.locator('.firstClass, .secondClass, #M500x500')).toHaveCount(0);

  await input.fill('񀀁');
  await expect(summary.locator('dd')).toHaveText(['SWU', /symbol/i, '1', '0', '1', '0']);
  await expect(structure.getByRole('link', { name: 'S10000' })).toBeVisible();
  await expect(structure.getByText(style)).toHaveCount(0);
  await expect(structure.getByText('464x496')).toHaveCount(0);
  await input.fill('S10000-<svg id="bad">');
  await expect(structure).toHaveCount(0);
  await expect(summary).toHaveCount(0);
  await expect(page.locator('main svg')).toHaveCount(0);
});

for (const width of [360, 1280]) {
  test(`inspect and extract passage segments from the preview and source list at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const style = '--D01_cadetblue_-sampleClass!sampleId!';
    const right = 'R508x515S10020493x485' + style;
    const rightSwu = '𝠄𝤎𝤕񀀡𝣿𝣷' + style;
    const passage = 'L508x515S10020493x485 M508x515S10020493x485  ' + right + '\nS38800464x496 S10000';
    await page.goto('/analyzer/#fsw/' + encodeURIComponent(passage));
    const input = page.getByRole('textbox', { name: 'Input' });
    const preview = previewOf(page);
    const list = page.getByRole('region', { name: 'Detected segments' });
    const structure = page.getByRole('region', { name: 'Structural breakdown' });
    const drawings = preview.getByRole('button');
    const segments = list.getByRole('button');
    const use = structure.getByRole('button', { name: 'Use selected' });

    await expect(drawings).toHaveCount(5);
    await expect(page.getByLabel('Quick inspection').locator('dd')).toHaveText(['FSW', /passage/i, '5', '3', '1', '1']);
    await expect(drawings.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(segments.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(structure).toContainText('(L)');
    const [left, middle, rightLane] = await preview.locator('svg').evaluateAll(images =>
      images.map(image => image.getBoundingClientRect().x));
    expect(left).toBeLessThan(middle);
    expect(middle).toBeLessThan(rightLane);

    await drawings.nth(2).press('Enter');
    await expect(segments.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(segments.nth(2).locator('code')).toHaveText([right, rightSwu]);
    for (const button of [drawings.nth(2), segments.nth(2)]) {
      await expect(button.getByText('\u{f0021}', { exact: true })).toHaveCSS('fill', 'rgb(95, 158, 160)');
    }
    await expect(structure).toContainText('(R)');
    await expect(structure).toContainText(style);
    await expect(page.locator('#sampleId, .sampleClass')).toHaveCount(0);
    await expect(input).toHaveValue(passage);

    await segments.nth(3).click();
    await expect(drawings.nth(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(drawings.nth(2)).toHaveAttribute('aria-pressed', 'false');
    await expect(structure).toContainText('464x496');
    await expect(structure.getByRole('link', { name: 'S38800' })).toBeVisible();
    await expect(structure).not.toContainText(style);
    await expect(structure.getByText('\u{ff301}', { exact: true })).toHaveCount(2);

    await drawings.nth(1).click();
    await expect(structure).toContainText('(M)');
    await use.press('Enter');
    await expect(input).toHaveValue('M508x515S10020493x485');
    await expect(input).toBeFocused();
    await expect(list).toHaveCount(0);

    await input.fill(passage);
    await page.getByRole('button', { name: 'Convert to SWU' }).click();
    await segments.nth(2).press('Space');
    await expect(drawings.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(segments.nth(2).locator('code')).toHaveText([rightSwu, right]);
    await use.click();
    await expect(input).toHaveValue(rightSwu);
    await expect(page.getByLabel('Equivalent FSW')).toHaveText(right);
    await expect(page.getByRole('link', { name: 'Share analysis' })).toHaveAttribute('href',
      '/analyzer/#swu/' + encodeURIComponent(rightSwu));
    await expect(use).toHaveCount(0);
    await input.fill(passage);
    await segments.last().click();
    await input.fill(passage + '?');
    await expect(structure).toHaveCount(0);
    await expect(list).toHaveCount(0);
    await expect(drawings).toHaveCount(0);
    await input.fill(unicode);
    await expect(structure).toContainText('480x480');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

async function startTimedAnimation(page: Page) {
  const animate = page.getByRole('button', { name: 'Animate', exact: true });
  await expect(animate).toBeEnabled();
  await page.clock.pauseAt(new Date(Date.now() + 2000));
  await animate.press('Enter');
  return animate;
}

test('animation draws each spatial symbol in place and completes the Unicode sign', async ({ page }) => {
  await page.clock.install();
  await page.goto('/analyzer/#swu/' + sampleSwu);
  const input = page.getByRole('textbox', { name: 'Input' });
  const glyphs = previewOf(page).getByText(lineGlyph);
  await expect(glyphs).toHaveCount(4);
  const first = await glyphs.first().boundingBox();
  const animate = await startTimedAnimation(page);
  await expect(glyphs.first()).toBeHidden();
  // The prefix and sign box precede the first three-character spatial symbol.
  for (let i = 0; i < 50 && !(await glyphs.first().isVisible()); i++) {
    await page.clock.runFor(16);
    const typed = await page.getByText(/^𝠀/u).allTextContents();
    for (const prefix of typed) {
      expect(sampleSwu.startsWith(prefix)).toBe(true);
      expect(prefix).not.toMatch(/[\ud800-\udfff]$/u);
    }
  }
  await expect(glyphs.first()).toBeVisible();
  await expect(page.getByText('𝠀񀀒񀀚񋚥񋛩𝠃𝤟𝤩񋛩𝣵𝤐', { exact: true })).toBeVisible();
  expect(await glyphs.first().boundingBox()).toEqual(first);
  await expect(glyphs.nth(1)).toBeHidden();
  await expect(page.getByLabel('Equivalent FSW')).toHaveText(sample);
  await page.clock.runFor(3000);
  await expect(animate).toBeEnabled();
  await expect(input).toHaveValue(sampleSwu);
  await expect(glyphs.last()).toBeVisible();
});

test('finishing a shared passage early preserves the selection, link and previous draft', async ({ page }) => {
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  await input.fill(unicode);
  const passage = '  ' + sample + '-D_red_  S38800464x496\n' + sample;
  const link = '/analyzer/#text/' + encodeURIComponent(passage);
  await page.goto(link);
  const selected = previewOf(page).getByRole('button', { name: 'Punctuation 2' });
  await selected.click();
  await page.getByRole('button', { name: 'Animate', exact: true }).press('Space');
  await expect(input).toHaveValue(passage);
  await expect(page.getByRole('link', { name: 'Share analysis' })).toHaveAttribute('href', link);
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await expect(selected.getByText(lineGlyph)).toBeHidden();
  await page.getByRole('button', { name: 'Finish animation' }).press('Enter');
  await expect(input).toHaveValue(passage);
  await expect(selected.getByText(lineGlyph)).toBeVisible();
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/analyzer/');
  await expect(input).toHaveValue(unicode);
});

test('editing, examples, clear and navigation interrupt playback without a late overwrite', async ({ page }) => {
  await page.clock.install();
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  const animate = await startTimedAnimation(page);
  await page.clock.runFor(300);
  await input.fill(sign);
  await expect(input).toHaveValue(sign);
  await animate.press('Enter');
  await page.clock.runFor(300);
  await input.press('Control+End');
  await input.press('Space');
  await expect(input).toHaveValue(sign + ' ');

  await animate.press('Enter');
  await page.getByRole('button', { name: 'SWU sign' }).press('Enter');
  await expect(input).toHaveValue(sampleSwu);
  await animate.press('Enter');
  await page.goto('/analyzer/#fsw/' + sign);
  await expect(input).toHaveValue(sign);
  await animate.press('Enter');
  await page.getByRole('button', { name: 'Clear' }).press('Enter');
  await page.clock.runFor(5000);
  await expect(input).toHaveValue('');
  await expect(animate).toBeDisabled();
  await page.goto('/analyzer/');
  await expect(input).toHaveValue('');
});

test('passage scale is bounded and all columns remain reachable on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/analyzer/');
  await page.getByRole('button', { name: 'SWU text' }).click();
  const preview = previewOf(page);
  const smaller = page.getByRole('button', { name: 'Decrease preview scale' });
  const larger = page.getByRole('button', { name: 'Increase preview scale' });
  const first = preview.getByRole('button', { name: 'Sign 1', exact: true }).getByText(lineGlyph).first();
  await expect(first).toBeVisible();
  const initial = await first.boundingBox();
  await expect(page.getByText('70%', { exact: true })).toBeVisible();
  for (let i = 0; i < 4; i++) await smaller.press('Enter');
  await expect(smaller).toBeDisabled();
  await expect(page.getByText('30%', { exact: true })).toBeVisible();
  expect((await first.boundingBox())!.height).toBeLessThan(initial!.height);
  for (let i = 0; i < 12; i++) await larger.press('Enter');
  await expect(larger).toBeDisabled();
  await expect(page.getByText('150%', { exact: true })).toBeVisible();
  expect((await first.boundingBox())!.height).toBeGreaterThan(initial!.height * 2);
  const last = preview.getByRole('button').last();
  await expect(last).not.toBeInViewport();
  await page.getByRole('region', { name: 'Detected segments' }).getByRole('button').last().press('Enter');
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  expect(await preview.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('print preview shows the complete passage in reading order without the workbench', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/analyzer/');
  await page.getByRole('button', { name: 'FSW text' }).click();
  const preview = previewOf(page);
  const drawings = preview.getByRole('button');
  await expect(drawings).toHaveCount(45);
  await page.getByRole('button', { name: 'Animate', exact: true }).click();
  await expect(preview.getByText(lineGlyph).last()).toBeHidden();
  await page.evaluate(() => { window.print = () => window.dispatchEvent(new Event('beforeprint')); });
  await page.getByRole('button', { name: 'Print preview' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Animate', exact: true })).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading')).toHaveCount(0);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await expect(page.getByRole('link')).toHaveCount(0);
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /scale|print|animate|clear|convert/i })).toHaveCount(0);
  await expect(page.getByLabel('Quick inspection')).toBeHidden();
  await expect(preview.getByText(lineGlyph).last()).toBeVisible();
  const bounds = await drawings.evaluateAll(images => images.map(image => image.getBoundingClientRect().toJSON()));
  expect(bounds).toHaveLength(45);
  for (const [i, rect] of bounds.entries()) {
    expect(rect.width).toBeGreaterThan(0);
    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.right).toBeLessThanOrEqual(800);
    if (i === 0) continue;
    const previous = bounds[i - 1];
    expect(rect.top >= previous.bottom || rect.left >= previous.right).toBe(true);
  }
  await page.emulateMedia({ media: 'screen' });
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(new RegExp('^' + sample));
});

test('wide signs keep the same scale across lanes and playback follows a move back left', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.clock.install();
  await page.goto('/analyzer/');
  const spelling = '550x520S10000450x490S10000535x490';
  await page.getByRole('textbox', { name: 'Input' }).fill(`M${spelling} R${spelling} L${spelling}`);
  const preview = previewOf(page);
  const signs = preview.getByRole('button');
  const larger = page.getByRole('button', { name: 'Increase preview scale' });
  for (let i = 0; i < 8; i++) await larger.press('Enter');
  const [middle, right, left] = await signs.evaluateAll(items => items.map(item => item.getBoundingClientRect()));
  expect(right.width).toBe(middle.width);
  expect(left.width).toBe(middle.width);
  expect(right.x).toBeGreaterThan(middle.x);
  expect(left.x).toBeLessThan(middle.x);
  const animate = await startTimedAnimation(page);
  await preview.scrollIntoViewIfNeeded();
  await page.clock.runFor(4000);
  await expect(animate).toBeEnabled();
  await expect(signs.last().getByText(lineGlyph).first()).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
