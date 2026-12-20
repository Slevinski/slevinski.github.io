import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'node-html-parser';
import kinds from '../src/lib/search-kinds.json' with { type: 'json' };

const records = [];
for (const file of globSync('**/index.html', { cwd: 'build' }).sort()) {
  const route = '/' + file.slice(0, -'index.html'.length);
  if (route === '/search/' || /\/(presentation|graph|links)\/[^/]+\/$/.test(route)) continue;

  // Parse markup inside <pre> so examples contribute their text without the <code> tags.
  const html = parse(readFileSync('build/' + file, 'utf8'), {
    blockTextElements: { script: true, style: true, noscript: true }
  });
  const main = html.querySelector('main');
  const title = main.querySelector('h1').text.trim();
  const summary = html.querySelector('meta[name=description]').getAttribute('content');
  main.querySelectorAll('nav, script, style, [data-search-exclude]').forEach(node => node.remove());

  function add(kind, text, destination = route, heading = title) {
    if (!Object.hasOwn(kinds, kind)) throw new Error('Unknown search kind ' + kind);
    if (!heading || !text || !summary) throw new Error('Missing reading content at ' + destination);
    records.push({
      id: kind + ':' + destination, kind, route: destination, title: heading, summary,
      text: text.replace(/\s+/g, ' ').trim()
    });
  }

  const primary = main.querySelector('article#primary');
  if (primary) {
    add('entry', summary);
    add('primary-document', primary.structuredText, route + '#primary', primary.querySelector('h1, h2').text.trim());
  } else if (main.querySelector('article#companion')) {
    add('companion-document', main.querySelector('article').structuredText);
  } else if (main.querySelector('[data-series]')) {
    add('series', main.structuredText);
  } else {
    const section = route === '/publications/' || route.startsWith('/publications/topics/');
    add(section ? 'section' : 'page', main.structuredText);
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
