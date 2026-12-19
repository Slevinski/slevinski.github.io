import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const cwd = mkdtempSync(join(tmpdir(), 'series-'));
function build(overrides = {}) {
  const preload = new URL('./series-source.mjs', import.meta.url);
  return spawnSync(process.execPath, ['--import', preload.href, 'node_modules/vite/bin/vite.js', 'build'], {
    cwd, encoding: 'utf8', env: { ...process.env, ...overrides }
  });
}

try {
  for (const path of ['src', 'static', 'package.json', 'vite.config.ts', 'tsconfig.json']) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'dir');
  const result = build();
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(cwd, 'build/publications/formal-signwriting/formal-signwriting/index.html'), 'utf8');
  assert.ok(html.includes('src="data:image/svg+xml;base64,'));
  assert.ok(html.includes('href="/publications/formal-signwriting/fsw-and-swu/#conversion"'));

  for (const view of ['start-here/field-notes', 'start-here/evidence-notes', 'start-here/addendum', 'language-without-sound/addendum']) {
    const page = readFileSync(join(cwd, 'build/publications/foundations', view, 'index.html'), 'utf8');
    assert.ok(page.includes('>Field Notes</h1>') && page.includes('src="data:image/svg+xml;base64,'), view);
  }

  /** @param {string} entry @param {number} n */
  const slide = (entry, n) => readFileSync(join(cwd, 'build/publications/foundations', entry, 'presentation', String(n), 'index.html'), 'utf8');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    // Serve files from the isolated build, including its own home page and router.
    await page.route('http://static.test/**', route => {
      const { pathname } = new URL(route.request().url());
      return route.fulfill({ path: join(cwd, 'build', pathname, pathname.endsWith('/') ? 'index.html' : '') });
    });
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('http://static.test/publications/foundations/start-here/evidence-notes/');
    await expect(page.getByRole('navigation', { name: 'Sections' })).toHaveCount(0);
    await expect(page.getByRole('figure')).toContainText('Timeline');
    await expect(page.getByLabel('Distance')).toBeVisible();
    await expect(page.locator('article math')).toHaveText(['1234567890'.repeat(10), 'x=1']);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await page.setViewportSize({ width: 1280, height: 800 });

    for (const suffix of ['presentation', 'presentation/0', '0']) {
      await page.goto('http://static.test/#series/foundations/start-here/' + suffix);
      await expect(page.locator('main h1')).toHaveText('Start Here');
      await expect(page.locator('article')).toContainText('Slide 0');
      await expect(page.getByAltText('Orientation cover')).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Slides' }).getByRole('link')).toHaveText(['Cover 0']);
    }
    await expect(page.getByRole('link', { name: /^(Graph|Links)$/ })).toHaveCount(0);
    for (const slug of ['encoding-authority-and-stability', 'encoding-stewardship-and-stability']) {
      for (const suffix of ['', '/0', '/1', '/2', '/3', '/4', '/5']) {
        await page.goto('http://static.test/#series/formal-signwriting/' + slug + '/links' + suffix);
        await expect(page.locator('article a')).toHaveText('Source');
        await expect(page.locator('article a')).toHaveAttribute('href', '/#series/foundations/start-here');
        await expect(page.getByRole('link', { name: 'Graph', exact: true })).toHaveCount(0);
        await expect(page.getByRole('link', { name: 'Presentation', exact: true })).toHaveAttribute('href',
          '/publications/formal-signwriting/encoding-stewardship-and-stability/presentation' + (suffix || '/0') + '/');
      }
    }
    const science = 'http://static.test/#series/the-science-of-sutton-signwriting/language-without-sound/';
    for (const base of [science, 'http://static.test/#series/foundations/language-without-sound/']) {
      for (const view of ['graph', 'links']) {
        for (let n = -1; n <= 14; n++) {
          const position = Math.max(0, n);
          await page.goto(base + view + (n < 0 ? '' : '/' + n));
          await expect(page.locator('main h1')).toHaveText('Language Without Sound');
          await expect(page.locator('main [aria-current=page]')).toHaveText(view === 'graph' ? 'Graph' : 'Links');
          await expect(page.getByRole('link', { name: 'Presentation', exact: true }))
            .toHaveAttribute('href', '/publications/foundations/language-without-sound/presentation/' + position + '/');
          if (view === 'graph') {
            await expect(page.locator('article h2')).toHaveText(
              n === 1 ? 'Network' : n === 2 ? 'Further reading' : 'Begin here');
          } else {
            await expect(page.locator('article a')).toHaveText(['Notes', 'Another label', 'Pathway', 'Call', 'Resume']);
          }
        }
      }
    }
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(science + 'graph');
    await expect(page.locator('article h2')).toHaveText('Begin here', { timeout: 800 });
    await expect(page.getByRole('article')).toContainText('Follow the pathway');
    await page.getByRole('link', { name: 'Explore', exact: true }).click();
    async function checkNetwork() {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Language Without Sound');
      await expect(page.locator('main [aria-current=page]')).toHaveText('Graph');
      await expect(page.getByRole('heading', { level: 2 })).toHaveText('Network');
      await expect(page.getByRole('article')).toContainText('Model');
      await expect(page.getByRole('link', { name: 'Slide 1 · Language in the Brain' })).toBeVisible();
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /Network overview/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    }
    await page.reload();
    await checkNetwork();
    await page.getByText('Graph nodes', { exact: true }).press('Enter');
    await page.getByRole('link', { name: /^Diagram-/ }).press('Enter');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Diagram-' + '1234567890'.repeat(9));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.getByRole('link', { name: 'Graph', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(/^Diagram-/);
    await page.goBack();
    await checkNetwork();
    /** @param {string} node */
    async function visitSlideAndReturn(node) {
      await page.getByRole('link', { name: 'Slide 1 · Language in the Brain' }).click();
      await expect(page.getByRole('article')).toContainText('Language is a distributed network');
      await page.getByRole('link', { name: 'Graph', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2 })).toHaveText(node);
    }
    await visitSlideAndReturn('Network');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('link', { name: 'Another perspective' }).click();
    await visitSlideAndReturn('Another perspective');
    await page.getByRole('link', { name: 'Links', exact: true }).click();
    await expect(page).toHaveTitle(/Another perspective/);
    await page.getByRole('link', { name: 'Graph', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Another perspective');
    const overviews = page.getByRole('link', { name: 'Overview', exact: true });
    await overviews.first().click();
    const firstTitle = await page.title();
    const description = page.locator('meta[property="og:description"]');
    const firstPreview = await description.getAttribute('content');
    await overviews.last().click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Overview');
    assert.notEqual(await page.title(), firstTitle);
    assert.notEqual(await description.getAttribute('content'), firstPreview);
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto(science + 'links/2');
    async function checkLinks() {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Language Without Sound');
      await expect(page.locator('main [aria-current=page]')).toHaveText('Links');
      await expect(page.getByRole('link', { name: 'Slide 2 · Spoken Language Pathway (Established Science)' })).toBeVisible();
      await expect(page.getByRole('article').getByRole('link')).toHaveText(['Notes', 'Another label', 'Pathway', 'Call', 'Resume']);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /Another label/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    }
    await expect(page.locator('main [aria-current=page]')).toHaveText('Links');
    await page.reload();
    await checkLinks();
    await page.getByRole('link', { name: 'Pathway', exact: true }).click();
    await expect(page.locator('article h2:target')).toHaveText('A pathway model');
    await page.goBack();
    await checkLinks();
    await expect(page.locator('article')).toContainText('Supporting material');
    await page.getByRole('link', { name: 'Notes', exact: true }).click();
    await expect(page.locator('article h1')).toHaveText('Field Notes');
    await page.goto(science + 'links');
    await page.getByRole('link', { name: 'Resume' }).click();
    await expect(page.locator('main [aria-current=step]')).toHaveText('2');
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('Spoken Language Pathway (Established Science)');
    await page.goBack();
    await expect(page.locator('main [aria-current=page]')).toHaveText('Links');
    await expect(page.getByRole('link', { name: 'Slide 0 · Language Without Sound' })).toBeVisible();
    await page.getByRole('link', { name: /Primary work/ }).click();
    await expect(page).toHaveURL('http://static.test/publications/foundations/language-without-sound/');
  } finally {
    await browser.close();
  }
  for (const n of [0, 1]) {
    const page = slide('language-without-sound', n);
    assert.ok(page.includes('alt="Brain illustration"') && page.includes('src="data:image/svg+xml;base64,'));
  }

  const missing = build({ OMIT_ENTRY: '1' });
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr + missing.stdout, /Missing primary for foundations\/start-here/);

  const absent = build({ OMIT_COMPANION: '1' });
  assert.notEqual(absent.status, 0);
  assert.match(absent.stderr + absent.stdout, /foundations\/main\/entries\/[^/]+\/field-notes.md/);

  const dropped = build({ DROP_DECLARATION: '1' });
  const conflict = build({ CONFLICT: '1' });
  assert.notEqual(dropped.status, 0);
  assert.match(dropped.stderr + dropped.stdout, /Missing companion for formal-signwriting\/entries\/formal-signwriting\/technical-notes.md/);
  assert.notEqual(conflict.status, 0);
  assert.match(conflict.stderr + conflict.stdout, /Conflicting companion foundations\/start-here\/addendum/);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
