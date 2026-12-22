import { homeSigns } from './home-signs';
import alphabet from '../src/lib/iswa/inventory.json' with { type: 'json' };
import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { citations, isRetired } from './coverage';

test.use({ javaScriptEnabled: false });

function buildFiles() {
  return new Set(readdirSync('build', { recursive: true, encoding: 'utf8' })
    .filter(file => statSync('build/' + file).isFile()));
}

test('the build and discovery data exclude the embargoed Author Version', () => {
  const manuscriptPath = /author(?:['’]s)?[._-]*version|accepted[._-]*manuscript/i;
  const articleDownload = /(?:plane[-_]based[-_]writing|wll[._-]?(?:29[._-]?2|00106))[^\s"'<>/]*\.(pdf|docx?|odt)\b/i;
  const documents = [];
  for (const file of buildFiles()) {
    const bytes = readFileSync('build/' + file);
    if (/\.(pdf|docx?|odt)$/i.test(file) || bytes.toString('ascii', 0, 5) === '%PDF-') documents.push(file);
    const content = bytes.toString('utf8').replaceAll('%20', '-');
    expect(file.replaceAll(' ', '-')).not.toMatch(manuscriptPath);
    expect(content.match(manuscriptPath)?.[0], file).toBeUndefined();
    expect(content.match(articleDownload)?.[0], file).toBeUndefined();
    // The public citation can appear in the page, its bundle and search results.
    const titles = content.match(/organizational axis in writing-system typology/gi);
    if (titles) {
      expect(titles, file).toHaveLength(1);
      expect(content.includes('Forthcoming'), file).toBe(true);
    }
  }
  // The public collections currently ship no PDF or Word files. Review any new downloads.
  expect(documents).toEqual([]);
});

test('static reading pages have previews, readable bodies and local targets', async ({ page, baseURL }) => {
  test.setTimeout(300_000);
  const files = buildFiles();
  const titles = new Set<string>();
  const previews = new Set<string>();
  const ids = new Map<string, string[]>();
  const targets = [];
  const employment = /résumé|\b(?:capabilities and engagement|available for roles|available for hire|how i help research teams|dms[- ](?:plan|builder|review)|university-of-iowa|iowa collaboration|workflow implementation|repository delivery)\b/i;

  const index = readFileSync('build/site-index.json', 'utf8');
  expect(index).not.toMatch(employment);
  for (const { route } of JSON.parse(index).records) {
    expect(route).toMatch(/^\/(?!\/)/);
    targets.push({ url: '/search/', href: route });
  }

  for (const file of files) {
    expect.soft(file, file).not.toMatch(employment);
    expect.soft(file).not.toMatch(/(^|\/)resume[.\/-]/i);
    if (file.endsWith('.css')) {
      const css = readFileSync('build/' + file, 'utf8');
      for (const [, href] of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
        if (!href.startsWith('#')) targets.push({ url: '/' + file, href });
      }
    }
    if (!file.endsWith('.html')) continue;
    const url = '/' + file.replace(/index\.html$/, '');
    await page.goto(url);
    const title = (await page.title()).trim();
    expect.soft(title, url).toBeTruthy();
    expect.soft(titles, url).not.toContain(title);
    titles.add(title);
    await expect.soft(page.locator('meta[property="og:title"]'), url).toHaveAttribute('content', title);
    const preview = await page.locator('meta[property="og:description"]').getAttribute('content', { timeout: 500 }).catch(() => '');
    expect.soft(preview?.trim(), url).toBeTruthy();
    expect.soft(previews, url).not.toContain(preview);
    previews.add(preview ?? '');
    expect.soft(title, url).not.toMatch(employment);
    await expect.soft(page.getByRole('link', { name: /author version|accepted manuscript/i }), url).toHaveCount(0);
    expect.soft(await page.locator('h1, h2, a').allInnerTexts(), url)
      .not.toContainEqual(expect.stringMatching(/^(?:my |download |read my )?resume$/i));
    expect.soft(await page.locator('body').innerText(), url).not.toMatch(employment);
    await expect.soft(page.locator('main'), url).toHaveText(/\S+\s+\S+/, { timeout: 500 });

    const { anchors, links } = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll<HTMLMetaElement>('meta[property="og:image"]'), el => el.content);
      for (const el of document.querySelectorAll('*')) {
        for (const name of ['href', 'src', 'poster', 'data-src']) {
          const value = el.getAttribute(name);
          if (value !== null) links.push(value);
        }
        const srcset = el.getAttribute('srcset');
        if (srcset && !srcset.startsWith('data:')) {
          for (const source of srcset.split(',')) links.push(source.trim().split(/\s+/)[0]);
        }
      }
      return { anchors: Array.from(document.querySelectorAll('[id]'), el => el.id), links };
    });
    ids.set(file, anchors);
    for (const href of links) targets.push({ url, href });
  }

  const representatives = new Set(alphabet.flatMap(category => category.groups.flatMap(group =>
    group.bases.map(base => `#key/${category.id}/${group.key}/${base.representative}`))));
  const known = new Set(citations.map(row => new URL(row.address).hash));
  for (const { url, href } of targets) {
    const target = new URL(href, baseURL + url);
    if (target.origin !== baseURL && target.hostname !== 'steveslevinski.me') continue;
    const path = decodeURIComponent(target.pathname.slice(1));
    const file = files.has(path) ? path : (path && !path.endsWith('/') ? path + '/' : path) + 'index.html';
    const message = `${url} → ${href}`;
    expect.soft(files.has(file), message).toBe(true);
    const hash = target.hash;
    if (!hash) continue;
    expect.soft(isRetired(hash), message).toBe(false);
    if (file === 'alphabet/index.html' && representatives.has(hash)) continue;
    if (file === 'analyzer/index.html' && Object.values(homeSigns).some(sign => hash === '#fsw/' + sign)) continue;
    if (known.has(hash) && file === 'index.html') continue;
    expect.soft(ids.get(file), message).toContain(decodeURIComponent(hash.slice(1)));
  }
});
