import { homeSigns } from './home-signs';
import { expect, test } from '@playwright/test';

const legacy = '/#page/formal-signwriting-analyzer';
const sign = 'M500x500S10000480x480';
const unicode = '𝠃𝤆𝤆񀀁𝣲𝣲';

test('Publications opens the analyzer with a working example', async ({ page }) => {
  await page.goto('/publications/');
  await page.getByRole('link', { name: 'Formal SignWriting Analyzer' }).click();
  await expect(page.getByRole('textbox', { name: 'Input' })).toHaveValue(sign);
  await expect(page.getByRole('status')).toContainText('FSW');
  await expect(page.locator('main svg .sym-line')).toBeVisible();
  await expect(page.getByLabel('Equivalent SWU')).toHaveText(unicode);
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
  await expect(page.getByRole('status')).toHaveText('Unrecognized input');
  await expect(page.locator('main svg')).toHaveCount(0);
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
  await expect(page.getByText('No spatial symbols to render.')).toBeVisible();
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
