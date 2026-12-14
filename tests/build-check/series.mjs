import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const cwd = mkdtempSync(join(tmpdir(), 'series-'));
function build(omitEntry = false) {
  const preload = new URL('./series-source.mjs', import.meta.url);
  return spawnSync(process.execPath, ['--import', preload.href, 'node_modules/vite/bin/vite.js', 'build'], {
    cwd, encoding: 'utf8', env: { ...process.env, OMIT_ENTRY: omitEntry ? '1' : '' }
  });
}

try {
  for (const path of ['src', 'static', 'package.json', 'vite.config.ts', 'tsconfig.json']) {
    cpSync(path, join(cwd, path), { recursive: true });
  }
  symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'dir');
  const result = build(false);
  assert.equal(result.status, 0, result.stderr);
  const html = readFileSync(join(cwd, 'build/publications/formal-signwriting/formal-signwriting/index.html'), 'utf8');
  assert.ok(html.includes('src="data:image/svg+xml;base64,'));
  assert.ok(html.includes('href="/publications/formal-signwriting/fsw-and-swu/#conversion"'));

  const missing = build(true);
  assert.notEqual(missing.status, 0);
  assert.match(missing.stderr + missing.stdout, /Missing primary for foundations\/start-here/);
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
