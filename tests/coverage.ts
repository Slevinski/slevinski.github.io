import type { Browser, Page, Response } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import seeds from './legacy-links.json' with { type: 'json' };
import excerpts from './slides.json' with { type: 'json' };
import retired from './retired.json' with { type: 'json' };

export function isRetired(hash: string) {
  return retired.some(route => hash === route || hash.startsWith(route + '/'));
}

// A completed slice must never fall back to the unchanged home page.
const families = {
  seed: true, story: true, licensing: true, platform: true, topic: false, reader: true,
  collection: true, landing: true, entry: true, primary: true, companion: true,
  presentation: true, graph: true, links: true, alphabet: true, analyzer: true, search: true
};

export const topicReadings: Record<string, string> = {
  science: 'foundations/start-here',
  evidence: 'evidence-and-adoption/what-the-current-evidence-base-shows',
  review: 'signed-language-writing-critical-review/overview',
  'formal-signwriting': 'formal-signwriting/the-shape-of-a-sign',
  unicode: 'foundations/language-without-sound',
  stewardship: 'infrastructure-and-program/infrastructure-and-stewardship'
};

type Citation = {
  address: string;
  family: keyof typeof families;
  origins: string[];
  heading: string;
  series?: string;
  doi?: string;
  entry?: string;
  path?: string;
  view?: string;
  slide?: number;
  slideTitle?: string;
  node?: string;
  resources?: string[];
  fields?: Record<string, string>;
};

export const citations: Citation[] = readFileSync('tests/citations.jsonl', 'utf8')
  .trim().split('\n').map(line => {
    const row: Citation = JSON.parse(line);
    if (!Object.hasOwn(families, row.family)) throw new Error(`Unknown family in ${line}`);
    return row;
  });

export function companionPath(address: string) {
  return new URL(address).hash.slice('#series/'.length);
}

const landings = new Map(citations.filter(row => row.family === 'landing')
  .map(row => [row.series, row]));

function isViewer(address: string) {
  return /^#(section\/iswa|page\/iswa-alphabet)(\/|$)/.test(new URL(address).hash);
}

async function visibleState(page: Page, expected: Citation) {
  if (expected.family === 'analyzer') {
    await page.getByRole('link', { name: 'Share analysis' }).waitFor({ timeout: 5000 });
  }
  if (isViewer(expected.address)) {
    await page.getByRole('region', { name: 'Selected symbol' }).locator('svg .sym-line').waitFor({ timeout: 5000 });
  }
  if (new URL(expected.address).hash.startsWith('#page/iswa-reference')) {
    await page.getByRole('link', { name: 'Share filters' }).waitFor({ timeout: 5000 });
  }
  const series = landings.get(expected.series);
  const collection = expected.family === 'collection' ? [...landings.values()].map(row => row.heading) : [];
  return page.evaluate(({ keys, series, collection }) => {
    function text(selector: string) {
      return Array.from(document.querySelectorAll<HTMLElement>(selector))
        .find(el => el.checkVisibility({ visibilityProperty: true }))?.innerText.trim();
    }

    const fields = Object.fromEntries(keys.map(key => {
      const control = document.querySelector<HTMLInputElement>(`main [name="${key}"]:checked, main [name="${key}"]:not([type=radio])`);
      return [key, control?.checkVisibility() ? control.value : null];
    }));
    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]'))
      .filter(a => a.checkVisibility({ visibilityProperty: true }));
    const links = anchors.map(a => a.innerText.trim());
    const slideLink = anchors[links.findIndex(label => /^Slide \d+ · /.test(label))];
    return {
      url: location.href,
      heading: text('main h1') ?? text('h1'),
      seriesLink: series && links.includes(series.heading),
      missingSeries: collection.length ? collection.filter(title => !links.includes(title)) : undefined,
      doi: series && document.body.innerText.includes(series.doi!) ? series.doi : undefined,
      document: text('main article h1, main article h2'),
      view: text('main [aria-selected="true"], main [aria-current="page"]'),
      slide: text('main [aria-current="step"]'),
      context: slideLink?.innerText.trim(),
      presentation: slideLink?.href,
      resources: text('main [aria-current="page"]') === 'Links'
        ? Array.from(document.querySelectorAll<HTMLElement>('article a'))
            .filter(a => a.checkVisibility()).map(a => a.innerText.trim())
        : undefined,
      position: text('article .label'),
      summary: text('article > p')?.replace(/\s+/g, ' '),
      fields
    };
  }, { keys: Object.keys(expected.fields ?? {}), series, collection });
}

// Verify a new state produced by the page, independent of the incoming fragment
// and of any state the first tab might have saved in browser storage.
async function roundTrip(browser: Browser, page: Page, expected: Citation) {
  const fields = { ...expected.fields };
  const key = fields.symbol ? 'symbol' : fields.kind ? 'kind' : fields.source === 'text' ? 'input' : null;
  if (key) {
    if (key === 'symbol') fields.symbol = fields.symbol === 'S10012' ? 'S10000' : 'S10012';
    if (key === 'kind') fields.kind = fields.kind === 'entry' ? 'series' : 'entry';
    if (key === 'input') fields.input += ' / edited';
    const control = page.locator(`main [name="${key}"]`).first();
    const tag = await control.evaluate(el => el.tagName);
    if (tag === 'SELECT') await control.selectOption(fields[key]);
    else if (await control.getAttribute('type') === 'radio') {
      await page.locator(`main [name="${key}"][value="${fields[key]}"]`).check();
    } else {
      await control.fill(fields[key]);
      await control.blur();
    }
  }
  const share = page.getByRole('link', { name: /\bshare\b/i }).first();
  const href = await share.isVisible() ? await share.getAttribute('href') : null;
  const url = new URL(href ?? page.url(), page.url());
  if (url.origin !== new URL(page.url()).origin) throw new Error(`Nonlocal share URL ${url}`);
  const fresh = await browser.newPage();
  try {
    const response = await fresh.goto(url.href);
    const reopened = await visibleState(fresh, expected);
    const passed = response?.ok() && reopened.heading === expected.heading && isDeepStrictEqual(reopened.fields, fields);
    return { status: passed ? 'passed' : 'failed', actual: { shared: url.href, edited: fields, reopened } };
  } finally {
    await fresh.close();
  }
}

async function visit(browser: Browser, page: Page, base: string, expected: Citation) {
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
  const restoredTopic = expected.family === 'topic' && topicReadings[expected.address.split('/').at(-1)!];
  if (!families[expected.family] && !restoredTopic && !isViewer(expected.address) && actual.url === target && actual.heading === seeds.home.heading) {
    return { status: 'outstanding', actual };
  }

  const matches = () => {
    if (expected.path && new URL(actual.url).pathname !== expected.path) return false;
    if (actual.missingSeries?.length) return false;
    if (expected.doi && actual.doi !== expected.doi) return false;
    if (expected.family === 'companion') {
      const path = '/publications/' + companionPath(expected.address) + '/';
      return actual.seriesLink && new URL(actual.url).pathname === path &&
        actual.heading === expected.heading && actual.document === expected.heading;
    }
    if (expected.entry && (!actual.seriesLink || actual.heading !== expected.entry)) return false;
    if (expected.view === 'graph' || expected.view === 'links') {
      const presentation = new URL(`../../presentation/${expected.slide}/`, actual.url);
      if (actual.view?.toLowerCase() !== expected.view ||
          actual.presentation !== presentation.href ||
          actual.context !== `Slide ${expected.slide} · ${expected.slideTitle}`) return false;
      return expected.view === 'graph'
        ? !!expected.node && actual.document === expected.node
        : !!expected.resources?.length && isDeepStrictEqual(actual.resources, expected.resources);
    }
    if (expected.slide !== undefined) {
      const excerpt = excerpts[expected.entry as keyof typeof excerpts]?.[expected.slide];
      const title = expected.slide === 0 ? actual.heading : actual.document;
      const step = expected.slide === 0 ? 'Cover 0' : String(expected.slide);
      return actual.view === 'Presentation' && actual.slide === step && actual.position === `SLIDE ${expected.slide}` &&
        title === expected.heading && excerpt && actual.summary?.startsWith(excerpt);
    }
    if (expected.entry) return !actual.slide && actual.document === expected.heading;
    if (expected.family === 'reader') return actual.heading === expected.heading && actual.view === expected.heading;
    return actual.heading === expected.heading && isDeepStrictEqual(actual.fields, expected.fields ?? {});
  };
  if (!matches()) return { status: 'failed', actual };
  if (expected.fields && Object.keys(expected.fields).length) {
    return roundTrip(browser, page, expected);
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
        const result = await visit(browser, page, base, expected).catch(error => ({
          status: 'failed', actual: String(error)
        }));
        results.push({ expected, ...result });
      }
      return results;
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
