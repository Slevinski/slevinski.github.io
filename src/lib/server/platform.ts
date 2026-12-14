import { error } from '@sveltejs/kit';
import { guides } from '../guides';

export const source = 'https://github.com/sutton-signwriting/platform-record';
export const raw = 'https://raw.githubusercontent.com/sutton-signwriting/platform-record/main';

const documents = new Map<string, Promise<string>>();

export function guideMarkdown(slug: string) {
  const guide = guides.find(item => item.slug === slug);
  if (!guide) error(404, 'Unknown platform guide');
  const cached = documents.get(slug);
  if (cached) return cached;
  const markdown = fetchGuide(guide);
  documents.set(slug, markdown);
  return markdown;
}

async function fetchGuide({ slug, title }: typeof guides[number]) {
  const url = `${raw}/${slug}.md`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const markdown = await response.text();
    const [heading, subtitle, ...body] = markdown.trim().split(/\r?\n\r?\n/);
    if (heading !== '# ' + title || !subtitle || !body.join('').trim()) {
      throw new Error('Unexpected heading or missing guide body');
    }
    return markdown;
  } catch (cause) {
    throw new Error(`Cannot load ${title} from ${url}`, { cause });
  }
}
