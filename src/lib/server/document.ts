import GithubSlugger from 'github-slugger';
import { marked } from 'marked';
import { isLegacyFragment } from '../legacy';
import { error } from '@sveltejs/kit';
import { fetchSource, raw, loadSeries } from './series';

type Series = Awaited<ReturnType<typeof loadSeries>>;

type Entry = Series['entries'][number];
type Companion = Entry['companions'][number];

export async function selectDocument(params: { series: string; entry: string; companion?: string }) {
  const series = await loadSeries(params.series);
  const entry = series.entries.find(item => item.slug === params.entry);
  if (!entry) error(404, 'Unknown Series entry');
  const companion = entry.companions.find(doc => doc.slug === params.companion);
  if (params.companion && !companion) error(404, 'Unknown companion');
  return { series, entry, companion };
}

const sources = new Map<string, Promise<string>>();

export function companionMarkdown(series: Series, companion: Companion) {
  if (companion.markdown) return companion.markdown;
  const key = companion.source!;
  if (!sources.has(key)) {
    sources.set(key, fetchSource(series.slug, companion.path, companion.ref).then(response => response.text()));
  }
  return sources.get(key)!;
}

type Selection = Awaited<ReturnType<typeof selectDocument>>;

export async function renderDocument(
  { series, entry, companion }: Selection,
  { extractOutline }: { extractOutline: boolean }
) {
  const { path } = companion ?? entry;
  const markdown = companion ? await companionMarkdown(series, companion) : await (await fetchSource(series.slug, path)).text();
  const [heading, ...body] = markdown.trim().split(/\r?\n/);
  const overview = !companion && entry.slug === 'overview' && heading === '# ' + series.title;
  const title = heading.slice(2);
  if (!heading.startsWith('# ') || !title.trim() || (!companion && !overview && heading !== '# ' + entry.title) || !body.join('').trim()) {
    throw new Error(`Unexpected title or missing body in ${series.slug} ${path}`);
  }

  const slugger = new GithubSlugger();
  const sections: { id: string; label: string }[] = [];
  let titleId: string | undefined;
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const id = slugger.slug(text.replace(/<[^>]+>/g, ''));
    if (extractOutline && depth === 1 && titleId === undefined) {
      titleId = id;
      return '';
    }
    if (extractOutline && depth === 2) {
      sections.push({ id, label: this.parser.parseInline(tokens, this.parser.textRenderer) });
    }
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  };
  const html = await marked.parse(overview ? '#' + markdown.trim() : markdown, {
    async: true, renderer,
    async walkTokens(token) {
      if (token.type !== 'image' && token.type !== 'link') return;
      const href = token.href;
      if (token.type === 'link') {
        token.href = documentLink(series, path, href, companion?.ref);
      } else if (!/^(?:[a-z]+:|\/|#)/i.test(href)) {
        const { target } = resolveReference(series.slug, path, href, companion?.ref);
        token.href = await inlineImage(series.slug, target, companion?.ref);
      }
    }
  });
  const preview = body.join('\n').trim().split(/\n\s*\n/)[0].replace(/[*`]/g, '').replace(/\s+/g, ' ');
  return { overview, html, title, titleId, sections, preview };
}

export function documentLink(series: Series, path: string, href: string, ref?: string) {
  const fragment = href.match(/^(?:https?:\/\/steveslevinski\.me)?\/?#(.+)$/)?.[1];
  if (fragment && isLegacyFragment(fragment)) return '/#' + fragment;
  if (/^(?:[a-z]+:|\/)/i.test(href)) return href;

  const { url, target } = resolveReference(series.slug, path, href, ref);
  const linked = series.entries.find(item => item.path === target || item.companions.some(doc => doc.path === target));
  const view = linked?.companions.find(doc => doc.path === target);
  return (linked ? `/publications/${series.slug}/${linked.slug}/${view ? view.slug + "/" : ""}` : `${series.source}/blob/main/${target}`)
    + url.search + url.hash;
}

export function resolveReference(slug: string, path: string, href: string, ref?: string) {
  const root = raw(slug, ref);
  const url = new URL(href, root + path);
  if (!url.href.startsWith(root)) throw new Error(`Invalid reference in ${slug}/${path}: ${href}`);
  return { url, target: url.href.slice(root.length).split(/[?#]/)[0] };
}

export async function inlineImage(slug: string, target: string, ref?: string) {
  const response = await fetchSource(slug, target, ref);
  const type = response.headers.get('content-type');
  if (!type?.startsWith('image/')) throw new Error(`Invalid image ${slug}/${target}`);
  return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
}
