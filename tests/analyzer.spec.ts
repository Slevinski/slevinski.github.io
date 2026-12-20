import { homeSigns } from './home-signs';
import { expect, test } from '@playwright/test';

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
  await expect(page.locator('main svg .sym-line')).toHaveCount(4);
  await expect(page.getByLabel('Equivalent SWU')).toHaveText(sampleSwu);
  await expect.poll(() => page.evaluate(() =>
    Array.from(document.fonts).some(font => font.family === 'SuttonSignWritingOneD' && font.status === 'loaded')
  )).toBe(true);
});

test('a shared SWU symbol opens and converts back to its key', async ({ page }) => {
  await page.goto(legacy + '/swu/񀀁');
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue('񀀁');
  await expect(page.getByRole('status')).toContainText('SWU symbol');
  await expect(page.locator('main svg .sym-line')).toBeVisible();
  await expect(page.getByLabel('Equivalent FSW')).toHaveText('S10000');
});

test('a shared passage keeps its spacing through conversion and editing', async ({ page }) => {
  const passage = ' ' + sign + '  ' + sign + '\n';
  await page.goto(legacy + '/fsw/' + encodeURIComponent(passage));
  const input = page.getByRole('textbox', { name: 'Input' });
  await expect(input).toHaveValue(passage);
  await expect(page.getByRole('status')).toHaveText('FSW passage');
  await expect(page.locator('main svg .sym-line')).toHaveCount(2);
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
  await expect(page.locator('main svg')).toHaveCount(0);
  await page.goto(legacy + '/text/%FF񀀁%20%252F');
  await expect(input).toHaveValue('%FF񀀁 %2F');
  await page.goto(legacy + '/text/');
  await expect(input).toHaveValue('');
});

test('adjacent SWU signs form a passage without inserting spaces', async ({ page }) => {
  await page.goto(legacy + '/swu/' + unicode.repeat(2));
  await expect(page.getByRole('status')).toHaveText('SWU passage');
  await expect(page.getByLabel('Equivalent FSW')).toHaveText(sign.repeat(2));
  await expect(page.locator('main svg .sym-line')).toHaveCount(2);
});

test('a sorting sequence without spatial symbols still converts', async ({ page }) => {
  await page.goto(legacy + '/fsw/AS10000M500x500');
  await expect(page.getByRole('status')).toHaveText('FSW sign');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('𝠀񀀁𝠃𝤆𝤆');
  await expect(page.getByRole('region', { name: 'Preview' })).toContainText(/\S/);
  await expect(page.locator('main svg')).toHaveCount(0);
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
    await expect(page.locator('main svg')).toHaveCount(45);
    await page.getByRole('button', { name: encoding + ' sign' }).click();
    await expect(input).toHaveValue(first);
    await expect(page.getByLabel(/^Equivalent /)).toHaveText(equivalentSign);
    await expect(page.locator('main svg')).toBeVisible();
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
  await expect(page.locator('main svg')).toHaveCount(2);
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
  await expect(page.locator('main svg')).toHaveCount(0);
  await input.press('Backspace');
  await expect(input).toHaveValue('S10000');
  await expect(page.getByLabel('Equivalent SWU')).toHaveText('񀀁');
  await expect(page.locator('main svg')).toBeVisible();
});

test('the preview sits beside the editor on desktop and below it on phones', async ({ page }) => {
  await page.goto('/analyzer/');
  await page.getByRole('button', { name: 'SWU text' }).click();
  const preview = page.getByRole('region', { name: 'Preview' });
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
  await expect(page.locator('main svg .sym-line')).toHaveCount(2);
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
  await expect(page.locator('main svg')).toBeVisible();
});

test('an ordinary anchor leaves a shared analysis in place', async ({ page }) => {
  await page.goto('/analyzer/');
  const input = page.getByRole('textbox', { name: 'Input' });
  await input.fill('previous draft');
  await page.goto('/analyzer/#fsw/S10000');
  await expect(input).toHaveValue('S10000');
  await page.goto('/analyzer/#preview');
  await expect(page.getByRole('region', { name: 'Preview' })).toBeInViewport();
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
