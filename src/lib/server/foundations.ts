import { publicSource } from './public-source';
import { marked } from 'marked';
import { platformRecord } from './platform';

const source = 'https://github.com/sutton-signwriting/foundations';
const raw = 'https://raw.githubusercontent.com/sutton-signwriting/foundations/main/';

async function fetchSource(path: string) {
  const url = raw + path;
  try {
    return await publicSource(url);
  } catch (cause) {
    throw new Error(`Cannot load Foundations from ${url}`, { cause });
  }
}

let pending: ReturnType<typeof fetchSeries> | undefined;

export function foundations() {
  return pending ??= fetchSeries();
}

async function fetchSeries() {
  const [record, metadata, publishing] = await Promise.all([
    platformRecord(), readSource('series.json'), readSource('publishing.md')
  ]);
  const series = JSON.parse(metadata);
  const release = record.series.find((row: { slug: string }) => row.slug === 'foundations');
  if (series.slug !== 'foundations' || release?.repository_url !== source ||
      release.title !== series.title || !series.description || !release.license ||
      !release.doi || !release.version || !publishing.includes(`Version: \`${release.version}\``)) {
    throw new Error('Foundations does not match the platform release');
  }

  const rows = publishing.split('\n').filter(line => line.startsWith('| `'));
  const entries = await Promise.all(rows.map(async row => {
    const [, title, designation, path, , level, identifier] = row.split('|').map(cell => cell.replaceAll('`', '').trim());
    const slug = path.split('/')[1];
    const entry = JSON.parse(await readSource(`entries/${slug}/entry.json`));
    const primary = entry.primary_artifact;
    const file = primary?.file ?? entry.essay ?? entry.handout ?? entry.orientation;
    const orientation = slug === 'start-here';
    const expectedLevel = orientation ? 'Series DOI' : 'Artifact DOI';
    const seriesIdentifier = 'https://doi.org/' + release.doi;
    if (entry.slug !== slug || entry.title !== title || !Number.isInteger(entry.number) ||
        path !== `entries/${slug}/${file}` || !identifier.startsWith('https://doi.org/10.') ||
        level !== expectedLevel || (identifier === seriesIdentifier) !== orientation) {
      throw new Error(`Invalid Foundations artifact for ${title} in publishing.md`);
    }
    return {
      slug, title, path, designation, level: expectedLevel, identifier, number: entry.number as number,
      label: (primary?.public_label ?? designation) as string, summary: entry.summary as string,
      source: `${source}/blob/main/${path}`
    };
  }));
  const slugs = new Set(entries.map(entry => entry.slug));
  for (const slug of ['start-here', 'language-without-sound', 'the-shape-of-writing']) {
    if (!slugs.has(slug)) throw new Error(`Missing Foundations entry ${slug} in publishing.md`);
  }
  if (slugs.size !== entries.length || new Set(entries.map(entry => entry.identifier)).size !== entries.length) {
    throw new Error('Duplicate Foundations entry or DOI in publishing.md');
  }
  return {
    source, title: series.title as string, description: series.description as string,
    version: release.version as string, license: release.license as string, doi: release.doi as string,
    entries: entries.sort((a, b) => a.number - b.number)
  };
}

async function readSource(path: string) {
  return (await fetchSource(path)).text();
}

type Series = Awaited<ReturnType<typeof foundations>>;

export async function primaryDocument(series: Series, entry: Series['entries'][number]) {
  const { path } = entry;
  const markdown = await readSource(path);
  const [heading, ...body] = markdown.trim().split(/\r?\n/);
  if (heading !== '# ' + entry.title || !body.join('').trim()) {
    throw new Error(`Unexpected title or missing body in Foundations ${path}`);
  }

  return marked.parse(markdown, {
    async: true,
    async walkTokens(token) {
      if (token.type !== 'image' && token.type !== 'link') return;
      if (/^(?:[a-z]+:|\/|#)/i.test(token.href)) return;
      const url = new URL(token.href, raw + path);
      if (!url.href.startsWith(raw)) throw new Error(`Invalid Foundations reference in ${path}: ${token.href}`);
      const target = url.href.slice(raw.length).split(/[?#]/)[0];
      if (token.type === 'image') {
        const response = await fetchSource(target);
        const type = response.headers.get('content-type');
        if (!type?.startsWith('image/')) throw new Error(`Invalid Foundations image ${target}`);
        token.href = `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
      } else {
        const linked = series.entries.find(item => item.path === target);
        token.href = (linked ? `/publications/foundations/${linked.slug}/` : `${source}/blob/main/${target}`)
          + url.search + url.hash;
      }
    }
  });
}
