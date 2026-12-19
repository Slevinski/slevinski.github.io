import annotations from '../../content/series-annotations.json';
import { companions } from './companions';
import { seriesSlugs } from '../../params';
import { platformRecord } from './platform';
import { publicSource } from './public-source';

type GraphNode = {
  id: string;
  title: string;
  summary?: string;
  kind?: string;
  slide_id?: string;
  actions?: { target_node: string; label: string; effect?: string }[];
};

function entryGraph(graph: { start_node?: string; nodes?: GraphNode[] } | undefined, slides: Slide[]) {
  if (!graph?.nodes?.length) return;
  const mapped = new Set<number>();
  const nodes = graph.nodes.map((node, index) => {
    const slide = slides.findIndex(item => item.id && item.id === node.slide_id);
    const position = slide >= 0 ? slide + 1 : undefined;
    // A slide address selects its first node. Other nodes need their own address.
    const routeKey = position && !mapped.has(position) ? String(position) : `node-${index}`;
    if (position) mapped.add(position);
    return { ...node, position, routeKey };
  });
  return { nodes, start: nodes.find(node => node.id === graph.start_node) ?? nodes[0] };
}

type Resource = { label?: string; description?: string; href?: string; route?: string };

function collectLinks(path: string, links: Resource[] = [], slides: Slide[]) {
  const seen = new Set<string>();
  return [...links, ...slides.flatMap(slide => slide.links ?? [])].flatMap(link => {
    const href = link.href?.trim() || link.route?.trim();
    if (!href) return [];
    if (/^[a-z][\w+.-]*:/i.test(href) && !/^(https?|mailto|tel):/i.test(href)) {
      throw new Error(`Unsupported resource in ${path}: ${href}`);
    }
    const label = link.label || href;
    const key = JSON.stringify([label, href]);
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ label, href, description: link.description }];
  });
}

type Slide = {
  links?: Resource[];
  id?: string;
  title: string;
  summary: string;
  bullets: string[];
  speech?: string;
  notes?: string;
  mermaid?: string;
  image?: string;
  image_alt?: string;
};

type Release = {
  slug: string;
  title: string;
  repository_url: string;
  version: string;
  license: string;
  doi: string;
};

export function raw(slug: string, ref = 'main') {
  return `https://raw.githubusercontent.com/sutton-signwriting/${slug}/${ref}/`;
}

export async function fetchSource(slug: string, path: string, ref = 'main') {
  const url = raw(slug, ref) + path;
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

export async function publicationCatalog() {
  const record = await platformRecord();
  const notes: Record<string, string> = annotations;
  const series = (await collection()).map(({ slug, title }) => {
    const annotation = notes[slug]?.trim();
    if (!annotation) throw new Error(`Missing Series annotation for ${slug}`);
    return { slug, title, annotation };
  });
  return { ...record, series };
}

async function fetchCollection() {
  const record = await platformRecord();
  const releases: Release[] = record.series;
  for (const slug of seriesSlugs) {
    const matches = releases.filter(row => row.slug === slug);
    if (matches.length !== 1) throw new Error(`Expected one platform release for ${slug}, found ${matches.length}`);
  }
  const identifiers = new Set<string>();
  function registerDoi(doi: string, work: string) {
    if (identifiers.has(doi)) throw new Error(`Duplicate DOI ${doi} for ${work}`);
    identifiers.add(doi);
  }
  const series = await Promise.all(releases.filter(row => seriesSlugs.includes(row.slug)).map(fetchSeries));
  for (const item of series) {
    registerDoi(item.doi, item.slug);
    for (const entry of item.entries) {
      if (entry.level === 'Artifact DOI') registerDoi(entry.doi, entry.source);
    }
  }
  return series;
}

export const entryAliases: Record<string, Record<string, string>> = {
  'formal-signwriting': { 'encoding-authority-and-stability': 'encoding-stewardship-and-stability' }
};

type Artifact = { designation: string; level: 'Series DOI' | 'Artifact DOI'; doi: string };

function register(slug: string, publishing: string) {
  // The register includes companions and sometimes abbreviates titles. Match by file.
  const artifacts = new Map<string, Artifact>();
  const folders = new Set<string>();
  for (const row of publishing.split('\n').filter(line => line.startsWith('| `'))) {
    const [, , designation, path, , level, identifier] = row.split('|').map(cell => cell.replaceAll('`', '').trim());
    if (!/^entries\/[a-z0-9-]+\/[\w.-]+$/.test(path)) throw new Error(`Invalid ${slug} artifact: ${row}`);
    if (artifacts.has(path)) throw new Error(`Duplicate ${slug} artifact ${path}`);
    const doi = identifier?.match(/^https:\/\/doi\.org\/(10\.\d+\/\S+)$/)?.[1];
    if (!doi || (level !== 'Series DOI' && level !== 'Artifact DOI')) {
      throw new Error(`Invalid citation for ${slug}/${path}`);
    }
    artifacts.set(path, { designation, level, doi });
    folders.add(path.split('/')[1]);
  }
  if (!folders.size) throw new Error(`Empty artifact register for ${slug}`);
  return { artifacts, folders };
}

async function fetchSeries(release: Release) {
  const { slug, title, version, license, doi } = release;
  const source = `https://github.com/sutton-signwriting/${slug}`;
  const [metadata, publishing, published] = await Promise.all([
    fetchSource(slug, 'series.json').then(response => response.json()),
    fetchSource(slug, 'publishing.md').then(response => response.text()),
    fetchSource(slug, 'publishing.md', version).then(response => response.text())
  ]);
  if (metadata.slug !== slug || release.repository_url !== source || metadata.title !== title ||
      !metadata.description || !license || !doi || !version ||
      !publishing.includes('Version: `' + version + '`') ||
      !publishing.includes('License: `' + license + '`') ||
      !publishing.includes('Series DOI: `https://doi.org/' + doi + '`')) {
    throw new Error(`${slug} does not match the platform release`);
  }

  const { artifacts, folders } = register(slug, publishing);
  const released = register(slug, published);
  for (const folder of released.folders) {
    const current = entryAliases[slug]?.[folder] ?? folder;
    if (!folders.has(current)) throw new Error(`Missing primary for ${slug}/${current} from ${version}`);
  }

  const entries = await Promise.all([...folders].map(async folder => {
    const entry = await (await fetchSource(slug, `entries/${folder}/entry.json`)).json();
    const primary = entry.primary_artifact;
    const file = primary?.file ?? entry.essay ?? entry.handout ?? entry.orientation;
    const path = `entries/${folder}/${file}`;
    const artifact = artifacts.get(path);
    if (!artifact) throw new Error(`Missing primary for ${slug}/${folder} in publishing.md: ${file}`);
    if (entry.slug !== folder || !entry.title || !entry.summary || !Number.isInteger(entry.number) ||
        artifact.level !== (artifact.doi === doi ? 'Series DOI' : 'Artifact DOI')) {
      throw new Error(`Invalid ${slug} primary artifact ${path}`);
    }
    const slides: Slide[] = entry.slides ?? [];
    if (!Array.isArray(slides) || slides.some(slide => !slide.title || !slide.summary)) {
      throw new Error(`Invalid presentation for ${slug}/${folder}`);
    }
    return {
      slides, links: collectLinks(path, entry.links, slides), graph: entryGraph(entry.graph, slides),
      cover: {
        image: (entry.cover_image || slides[0]?.image) as string | undefined,
        image_alt: (entry.cover_image_alt || (entry.cover_image ? undefined : slides[0]?.image_alt)) as string | undefined
      },
      companions: companions(slug, folder, entry).map(doc => {
        const path = `entries/${folder}/${doc.file}`;
        if (doc.file === file) throw new Error(`Companion ${slug}/${folder}/${doc.slug} points to the primary`);
        const citation = artifacts.get(path);
        return { ...doc, path, citation, source: doc.markdown ? undefined : `${source}/blob/${doc.ref ?? 'main'}/${path}` };
      }),
      slug: folder, title: entry.title as string, path, ...artifact,
      number: entry.number as number, label: (primary?.public_label ?? artifact.designation) as string,
      synopsis: entry.synopsis as string | undefined, subtitle: entry.subtitle as string,
      summary: entry.summary as string, source: `${source}/blob/main/${path}`
    };
  }));
  const documents = new Set(entries.flatMap(entry => [entry.path, ...entry.companions.map(doc => doc.path)]));
  for (const path of new Set([...released.artifacts.keys(), ...artifacts.keys()])) {
    const [, folder, file] = path.split('/');
    const current = entryAliases[slug]?.[folder] ?? folder;
    if (!documents.has(`entries/${current}/${file}`)) {
      throw new Error(`Missing companion for ${slug}/${path}`);
    }
  }
  entries.sort((a, b) => a.number - b.number);
  if (new Set(entries.map(entry => entry.number)).size !== entries.length) {
    throw new Error(`Duplicate entry number in ${slug}`);
  }
  return { slug, source, title, description: metadata.description as string, version, license, doi, entries };
}

export async function loadSeries(slug: string) {
  const series = (await collection()).find(item => item.slug === slug);
  if (!series) throw new Error(`Missing Series ${slug}`);
  return series;
}
