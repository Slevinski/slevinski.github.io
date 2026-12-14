import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { checkLinks, citations } from './coverage';
import retired from './retired.json' with { type: 'json' };

test('the reviewed inventory reconciles the curated Series citations', () => {
  const counts: Record<string, number> = {};
  const addresses = new Set<string>();
  for (const { address, series, origins, heading } of citations) {
    expect(addresses.has(address), `Duplicate or conflicting expectations for ${address}`).toBe(false);
    addresses.add(address);
    const hash = new URL(address).hash;
    expect(retired.some(r => hash === r || hash.startsWith(r + '/')), address).toBe(false);
    expect(origins.length && heading, address).toBeTruthy();
    if (series && origins.includes('site.ts')) counts[series] = (counts[series] ?? 0) + 1;
  }
  expect(counts).toEqual({
    'evidence-and-adoption': 6, 'formal-signwriting': 11, foundations: 4,
    'infrastructure-and-program': 9, 'language-and-literacy-research': 6,
    'signed-language-writing-critical-review': 11, 'unicode-and-signwriting': 10,
    'writing-and-representation': 4
  });
  const digest = createHash('sha256').update([...addresses].sort().join('\n')).digest('hex');
  expect(digest, 'Review added or missing Legacy Links before changing the address digest')
    .toBe('142f4fd6957fdd00836cfbac2c4df33b888f410ec3e69f0763125d7920b06185');
});

test('every Legacy Link reaches its expected visible state', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000);
  const results = await checkLinks(browser, baseURL!);
  const path = info.project.outputDir + '/legacy-links.json';
  writeFileSync(path, JSON.stringify(results, null, 2));
  console.log('Legacy Link results:', path);
  expect(results).toHaveLength(citations.length);
  const failures = results.filter(r => r.status === 'failed');
  expect(failures.length, JSON.stringify(failures.slice(0, 5), null, 2)).toBe(0);
  if (process.env.REQUIRE_COMPLETE === 'true') {
    const outstanding = results.filter(r => r.status === 'outstanding');
    expect(outstanding.length, 'Deployment blocked by outstanding Legacy Links').toBe(0);
  }
});
