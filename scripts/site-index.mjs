import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import kinds from '../src/lib/search-kinds.json' with { type: 'json' };

const records = [];
function add(kind, route, title, text) {
  if (!Object.hasOwn(kinds, kind)) throw new Error('Unknown search kind ' + kind);
  if (!title || !text) throw new Error('Missing reading content at ' + route);
  records.push({ id: kind + ':' + route, kind, route, title, text: text.replace(/\s+/g, ' ').trim() });
}

for (const file of globSync('**/index.html', { cwd: 'build' }).sort()) {
  const route = '/' + file.slice(0, -'index.html'.length);
  if (route === '/search/' || /\/(presentation|graph|links)\/[^/]+\/$/.test(route)) continue;

  const html = parse(readFileSync('build/' + file, 'utf8'));
  const main = html.querySelector('main');
  const title = main.querySelector('h1').text.trim();
  main.querySelectorAll('nav, script, style, section[aria-label="Citation"]').forEach(node => node.remove());

  const primary = main.querySelector('article#primary');
  if (primary) {
    add('entry', route, title, html.querySelector('meta[name=description]').getAttribute('content'));
    add('primary-document', route + '#primary', primary.querySelector('h1, h2').text.trim(), primary.structuredText);
  } else if (main.querySelector('article#companion')) {
    add('companion-document', route, title, main.querySelector('article').structuredText);
  } else if (main.querySelector('[data-series]')) {
    add('series', route, title, main.structuredText);
  } else {
    const section = route === '/publications/' || route.startsWith('/publications/topics/');
    add(section ? 'section' : 'page', route, title, main.structuredText);
  }
}

for (const key of ['id', 'route']) {
  if (new Set(records.map(record => record[key])).size !== records.length) {
    throw new Error('Duplicate site index ' + key);
  }
}
const counts = { total: records.length };
for (const { kind } of records) counts[kind] = (counts[kind] ?? 0) + 1;
writeFileSync('build/site-index.json', JSON.stringify({ counts, records }));
