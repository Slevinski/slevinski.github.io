import { marked } from 'marked';
import { seriesSlugs } from '../../params';
import { platformRecord } from './platform';
import { publicSource } from './public-source';

type Release = {
  slug: string;
  title: string;
  repository_url: string;
  version: string;
  license: string;
  doi: string;
};

function raw(slug: string) {
  return `https://raw.githubusercontent.com/sutton-signwriting/${slug}/main/`;
}

async function fetchSource(slug: string, path: string) {
  const url = raw(slug) + path;
  try {
    return await publicSource(url);
  } catch (cause) {
    throw new Error(`Cannot load ${url}`, { cause });
  }
}

let pending: ReturnType<typeof fetchCollection> | undefined;

export function collection() {
  return pending ??= fetchCollection();
}

async function fetchCollection() {
  const record = await platformRecord();
  const releases: Release[] = record.series;
  for (const slug of seriesSlugs) {
    const matches = releases.filter(row => row.slug === slug);
    if (matches.length !== 1) throw new Error(`Expected one platform release for ${slug}, found ${matches.length}`);
  }
  const identifiers = new Set<string>();
  function register(doi: string, work: string) {
    if (identifiers.has(doi)) throw new Error(`Duplicate DOI ${doi} for ${work}`);
    identifiers.add(doi);
  }
  const series = await Promise.all(releases.filter(row => seriesSlugs.includes(row.slug)).map(fetchSeries));
  for (const item of series) {
    register(item.doi, item.slug);
    for (const entry of item.entries) {
      if (entry.level === 'Artifact DOI') register(entry.identifier.slice('https://doi.org/'.length), entry.source);
    }
  }
  return series;
}

async function fetchSeries(release: Release) {
  const { slug, title, version, license, doi } = release;
  const source = `https://github.com/sutton-signwriting/${slug}`;
  const [metadata, publishing] = await Promise.all([
    fetchSource(slug, 'series.json').then(response => response.json()),
    fetchSource(slug, 'publishing.md').then(response => response.text())
  ]);
  if (metadata.slug !== slug || release.repository_url !== source || metadata.title !== title ||
      !metadata.description || !license || !doi || !version ||
      !publishing.includes('Version: `' + version + '`') ||
      !publishing.includes('License: `' + license + '`') ||
      !publishing.includes('Series DOI: `https://doi.org/' + doi + '`')) {
    throw new Error(`${slug} does not match the platform release`);
  }

  // The register includes companions and sometimes abbreviates titles. Match by file.
  const artifacts = new Map<string, { designation: string; level: string; identifier: string }>();
  const folders = new Set<string>();
  for (const row of publishing.split('\n').filter(line => line.startsWith('| `'))) {
    const [, , designation, path, , level, identifier] = row.split('|').map(cell => cell.replaceAll('`', '').trim());
    if (!/^entries\/[a-z0-9-]+\/[\w.-]+$/.test(path)) throw new Error(`Invalid ${slug} artifact: ${row}`);
    if (artifacts.has(path)) throw new Error(`Duplicate ${slug} artifact ${path}`);
    artifacts.set(path, { designation, level, identifier });
    folders.add(path.split('/')[1]);
  }

  const entries = await Promise.all([...folders].map(async folder => {
    const entry = await (await fetchSource(slug, `entries/${folder}/entry.json`)).json();
    const primary = entry.primary_artifact;
    const file = primary?.file ?? entry.essay ?? entry.handout ?? entry.orientation;
    const path = `entries/${folder}/${file}`;
    const artifact = artifacts.get(path);
    if (!artifact) throw new Error(`Missing primary for ${slug}/${folder} in publishing.md: ${file}`);
    const { designation, level, identifier } = artifact;
    if (entry.slug !== folder || !entry.title || !entry.summary || !Number.isInteger(entry.number) ||
        !identifier.startsWith('https://doi.org/10.') ||
        level !== (identifier === 'https://doi.org/' + doi ? 'Series DOI' : 'Artifact DOI')) {
      throw new Error(`Invalid ${slug} primary artifact ${path}`);
    }
    return {
      slug: folder, title: entry.title as string, path, designation, level, identifier,
      number: entry.number as number, label: (primary?.public_label ?? designation) as string,
      summary: entry.summary as string, source: `${source}/blob/main/${path}`
    };
  }));
  entries.sort((a, b) => a.number - b.number);
  if (!entries.length || new Set(entries.map(entry => entry.number)).size !== entries.length) {
    throw new Error(`Missing entries or duplicate entry number in ${slug}`);
  }
  return { slug, source, title, description: metadata.description as string, version, license, doi, entries };
}

export async function loadSeries(slug: string) {
  const series = (await collection()).find(item => item.slug === slug);
  if (!series) throw new Error(`Missing Series ${slug}`);
  return series;
}

type Series = Awaited<ReturnType<typeof loadSeries>>;

export async function primaryDocument(series: Series, entry: Series['entries'][number]) {
  const { path } = entry;
  const markdown = await (await fetchSource(series.slug, path)).text();
  const [heading, ...body] = markdown.trim().split(/\r?\n/);
  const overview = entry.slug === 'overview' && heading === '# ' + series.title;
  if ((!overview && heading !== '# ' + entry.title) || !body.join('').trim()) {
    throw new Error(`Unexpected title or missing body in ${series.slug} ${path}`);
  }

  const root = raw(series.slug);
  const html = await marked.parse(overview ? '#' + markdown.trim() : markdown, {
    async: true,
    async walkTokens(token) {
      if (token.type !== 'image' && token.type !== 'link') return;
      const href = token.href;
      if (/^(?:https?:\/\/steveslevinski\.me)?\/?#(?:home|series|section|page)(?:\/|$)/.test(href)) {
        token.href = '/' + href.slice(href.indexOf('#'));
        return;
      }
      if (/^(?:[a-z]+:|\/|#)/i.test(href)) return;
      const url = new URL(href, root + path);
      if (!url.href.startsWith(root)) throw new Error(`Invalid reference in ${series.slug}/${path}: ${href}`);
      const target = url.href.slice(root.length).split(/[?#]/)[0];
      if (token.type === 'image') {
        const response = await fetchSource(series.slug, target);
        const type = response.headers.get('content-type');
        if (!type?.startsWith('image/')) throw new Error(`Invalid image ${series.slug}/${target}`);
        token.href = `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
      } else {
        const linked = series.entries.find(item => item.path === target);
        token.href = (linked ? `/publications/${series.slug}/${linked.slug}/` : `${series.source}/blob/main/${target}`)
          + url.search + url.hash;
      }
    }
  });
  return { overview, html };
}
