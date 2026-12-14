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
    for (const suffix of ['presentation', 'presentation/0', '0']) {
      await page.goto('http://static.test/#series/foundations/start-here/' + suffix);
      await expect(page.locator('main h1')).toHaveText('Start Here');
      await expect(page.locator('article')).toContainText('Slide 0');
      await expect(page.getByAltText('Orientation cover')).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Slides' }).getByRole('link')).toHaveText(['0']);
    }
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
