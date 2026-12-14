import type { Browser, Page, Response } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import seeds from './legacy-links.json' with { type: 'json' };

type Citation = {
  address: string;
  family: string;
  origins: string[];
  heading: string;
  series?: string;
  entry?: string;
  path?: string;
  view?: string;
  slide?: number;
  fields?: Record<string, string>;
};

export const citations: Citation[] = readFileSync('tests/citations.jsonl', 'utf8')
  .trim().split('\n').map(line => JSON.parse(line));

// Promote a family here when its slice ships. A missing completed page is a regression.
const completed = new Set(['seed']);

async function visibleState(page: Page, expected: Citation) {
  return page.evaluate(keys => {
    function text(selector: string) {
      return Array.from(document.querySelectorAll<HTMLElement>(selector))
        .find(el => el.checkVisibility({ visibilityProperty: true }))?.innerText.trim();
    }

    const fields = Object.fromEntries(keys.map(key => {
      const control = document.querySelector<HTMLInputElement>(`main [name="${key}"]:checked, main [name="${key}"]:not([type=radio])`);
      return [key, control?.checkVisibility() ? control.value : null];
    }));
    return {
      url: location.href,
      heading: text('main h1') ?? text('h1'),
      document: text('main article h1, main article h2'),
      view: text('main [aria-selected="true"], main [aria-current="page"]'),
      slide: text('main [aria-current="step"], main [data-slide]'),
      fields
    };
  }, Object.keys(expected.fields ?? {}));
}

async function visit(page: Page, base: string, expected: Citation) {
  const target = base + '/' + new URL(expected.address).hash;
  await page.goto('about:blank');
  // A script can replace the original 200 response with a missing document.
  let http = 0;
  function observe(response: Response) {
    if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
      http = response.status();
    }
  }
  page.on('response', observe);
  try {
    await page.goto(target, { timeout: 8000 });
  } finally {
    page.off('response', observe);
  }
  const actual = await visibleState(page, expected);
  if (http < 200 || http >= 400 || new URL(actual.url).origin !== base) {
    return { status: 'failed', actual: { ...actual, http } };
  }
  if (!completed.has(expected.family) && actual.url === target && actual.heading === seeds.home.heading) {
    return { status: 'outstanding', actual };
  }

  const matches = () => {
    if (expected.path && new URL(actual.url).pathname !== expected.path) return false;
    if (expected.entry && actual.heading !== expected.entry) return false;
    if (expected.slide !== undefined) {
      return actual.slide === `Slide ${expected.slide}\n${expected.heading}`;
    }
    if (expected.view === 'graph' || expected.view === 'links') {
      return actual.view?.toLowerCase() === expected.view;
    }
    if (expected.entry) return actual.document === expected.heading;
    if (expected.family === 'reader') return actual.view === expected.heading;
    return actual.heading === expected.heading && isDeepStrictEqual(actual.fields, expected.fields ?? {});
  };
  if (!matches()) return { status: 'failed', actual };
  if (expected.fields && Object.keys(expected.fields).length) {
    await page.reload();
    const reopened = await visibleState(page, expected);
    if (!isDeepStrictEqual(reopened, actual)) return { status: 'failed', actual: reopened };
  }
  return { status: 'passed', actual };
}

export async function checkLinks(browser: Browser, base: string) {
  const queue = citations.values();
  const workers = Array.from({ length: 4 }, async () => {
    const page = await browser.newPage();
    const results = [];
    try {
      for (const expected of queue) {
        const result = await visit(page, base, expected).catch(error => ({
          status: 'failed', actual: String(error)
        }));
        results.push({ expected, ...result });
      }
      return results.sort((a, b) => a.expected.address.localeCompare(b.expected.address));
    } finally {
      await page.close();
    }
  });
  const results = (await Promise.all(workers)).flat();
  for (const key of ['family', 'series'] as const) {
    const totals: Record<string, Record<string, number>> = {};
    for (const { expected, status } of results) {
      const name = expected[key];
      if (!name) continue;
      const group = totals[name] ??= { total: 0, passed: 0, outstanding: 0, failed: 0 };
      group.total++;
      group[status]++;
    }
    console.table(totals);
  }
  return results.sort((a, b) => a.expected.address.localeCompare(b.expected.address));
}
