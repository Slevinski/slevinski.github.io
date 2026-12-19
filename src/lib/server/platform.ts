import { publicSource } from './public-source';
import { error } from '@sveltejs/kit';
import { guides } from '../guides';

export const source = 'https://github.com/sutton-signwriting/platform-record';
export const raw = 'https://raw.githubusercontent.com/sutton-signwriting/platform-record';

const documents = new Map<string, ReturnType<typeof fetchGuide>>();

export function loadGuide(slug: string) {
  const guide = guides.find(item => item.slug === slug);
  if (!guide) error(404, 'Unknown platform guide');
  const cached = documents.get(slug);
  if (cached) return cached;
  const document = fetchGuide(guide);
  documents.set(slug, document);
  return document;
}

async function fetchGuide({ slug, title }: typeof guides[number]) {
  const url = `${raw}/main/${slug}.md`;
  try {
    const response = await publicSource(url);
    const markdown = await response.text();
    const [heading, subtitle, ...body] = markdown.trim().split(/\r?\n\r?\n/);
    if (heading !== '# ' + title || !subtitle || !body.join('').trim()) {
      throw new Error('Unexpected heading or missing guide body');
    }
    const preview = subtitle.replace(/^## |\*/g, '').trim();
    return { title, markdown, preview, source: `${source}/blob/main/${slug}.md` };
  } catch (cause) {
    throw new Error(`Cannot load ${title} from ${url}`, { cause });
  }
}

const release = 'v1.0.0';
const manifest = `${raw}/${release}/platform-manifest.json`;

let pending: ReturnType<typeof fetchRecord> | undefined;

export function platformRecord() {
  return pending ??= fetchRecord();
}

async function fetchRecord() {
  try {
    const response = await publicSource(manifest);

    const record = await response.json();
    for (const field of ['title', 'subtitle', 'version', 'doi', 'creator', 'publication_date', 'license']) {
      if (typeof record?.[field] !== 'string' || !record[field].trim()) {
        throw new Error(`Missing ${field}`);
      }
    }
    if (record.version !== release) throw new Error(`Expected ${release}, found ${record.version}`);
    return {
      title: record.title as string,
      subtitle: record.subtitle as string,
      version: release,
      creator: record.creator as string,
      date: record.publication_date as string,
      license: record.license as string,
      doi: record.doi as string,
      github: `${source}/tree/${release}`,
      zenodo: `https://doi.org/${record.doi}`,
      series: record.series
    };
  } catch (cause) {
    throw new Error(`Cannot load the Sutton SignWriting platform record from ${manifest}`, { cause });
  }
}
