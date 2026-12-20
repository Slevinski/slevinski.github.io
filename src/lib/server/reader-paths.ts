import { raw, source } from './platform';
import { publicSource } from './public-source';
import { collection } from './series';

export const paths = [
  { slug: 'shared-core', title: 'Shared Core Path' },
  { slug: 'new-reader', title: 'New Reader' },
  { slug: 'ai-technical', title: 'AI / Technical Reader' },
  { slug: 'researcher', title: 'Researcher' },
  { slug: 'stewardship-funder', title: 'Stewardship / Funder' },
  { slug: 'standards', title: 'Standards Reader' }
] as const;

const url = raw + '/main/reader-paths.md';
let guide: Promise<string> | undefined;

export async function readerPath(title: string) {
  const series = await collection();
  const works = new Map(series.flatMap(item => item.entries.map(entry =>
    [entry.title, `/publications/${item.slug}/${entry.slug}/`] as const)));
  // The path uses the full paper title in place of the shorter entry title.
  function link(name: string) {
    const entry = name === 'Official Unicode SignWriting: The Character Problem and the Written-Sign Problem'
      ? 'A Review of Official Unicode SignWriting' : name;
    const href = works.get(entry);
    if (!href) throw new Error(`Unknown work: ${name}`);
    return `[${name}](${href})`;
  }

  try {
    guide ??= publicSource(url).then(response => response.text());
    const section = (await guide).replaceAll('\r\n', '\n').split(/^## /m).find(part => part.startsWith(title + '\n'));
    if (!section) throw new Error('Missing path');
    const markdown = section.slice(title.length).trim()
      .replace(/^(\d+\. )\*([^*]+)\*/gm, (_, number, name) => number + link(name))
      .replace(/^Also see \*([^*]+)\*/m, (_, name) => 'Also see ' + link(name));
    const steps = markdown.split('\n').filter(line => /^\d+\./.test(line));
    if (!steps.length || steps.some((step, i) => !step.startsWith(`${i + 1}. [`))) {
      throw new Error('Missing or unlinked reading step');
    }
    return { markdown, source: source + '/blob/main/reader-paths.md' };
  } catch (cause) {
    throw new Error(`Cannot load ${title} from ${url}`, { cause });
  }
}
