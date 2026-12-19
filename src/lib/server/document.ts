import GithubSlugger from 'github-slugger';
import { marked } from 'marked';
import { guides } from '../guides';
import { source as platformSource } from './platform';
import { isLegacyFragment } from '../legacy';
import { error } from '@sveltejs/kit';
import { fetchSource, raw, loadSeries } from './series';

type Series = Awaited<ReturnType<typeof loadSeries>>;

export async function selectDocument(params: { series: string; entry: string; companion?: string }) {
  const series = await loadSeries(params.series);
  const entry = series.entries.find(item => item.slug === params.entry);
  if (!entry) error(404, 'Unknown Series entry');
  const companion = entry.companions.find(doc => doc.slug === params.companion);
  if (params.companion && !companion) error(404, 'Unknown companion');
  return { series, entry, companion };
}

const sources = new Map<string, Promise<string>>();

type Selection = Awaited<ReturnType<typeof selectDocument>>;

export function documentMarkdown({ series, entry, companion }: Selection) {
  if (companion?.markdown) return companion.markdown;
  const { path, source } = companion ?? entry;
  if (!source) throw new Error(`Missing source for ${series.slug}/${path}`);
  if (!sources.has(source)) {
    sources.set(source, fetchSource(series.slug, path, companion?.ref).then(response => response.text()));
  }
  return sources.get(source)!;
}

export async function renderDocument(selection: Selection) {
  const { series, entry, companion } = selection;
  const { path } = companion ?? entry;
  const markdown = await documentMarkdown(selection);
  const [heading, ...body] = markdown.trim().split(/\r?\n/);
  const overview = !companion && entry.slug === 'overview' && heading === '# ' + series.title;
  const title = heading.slice(2);
  if (!heading.startsWith('# ') || !title.trim() || (!companion && !overview && heading !== '# ' + entry.title) || !body.join('').trim()) {
    throw new Error(`Unexpected title or missing body in ${series.slug} ${path}`);
  }

  const preview = body.join('\n').trim().split(/\n\s*\n/)[0].replace(/[*`]/g, '').replace(/\s+/g, ' ');
  const rendered = await renderReading(markdown, path, series, companion?.ref, overview);
  return { ...rendered, title: companion ? title : entry.title, preview: companion ? preview : entry.summary };
}

export async function renderReading(markdown: string, path: string, series?: Series, ref?: string, overview = false) {
  const slug = series?.slug ?? 'platform-record';
  const slugger = new GithubSlugger();
  const sections: { id: string; label: string }[] = [];
  let titleId: string | undefined;
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const id = slugger.slug(text.replace(/<[^>]+>/g, ''));
    // Some overviews open with the Series name instead of the catalog title.
    if (depth === 1 && overview) return `<h2 id="${id}">${text}</h2>\n`;
    if (depth === 1 && titleId === undefined) {
      titleId = id;
      return '';
    }
    if (depth === 2) {
      sections.push({ id, label: this.parser.parseInline(tokens, this.parser.textRenderer) });
    }
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  };
  const html = await marked.parse(markdown, {
    async: true, renderer,
    async walkTokens(token) {
      if (token.type !== 'image' && token.type !== 'link') return;
      const href = token.href;
      if (token.type === 'link') {
        token.href = documentLink(series, path, href, ref);
      } else if (!/^(?:[a-z]+:|\/|#)/i.test(href)) {
        const { target } = resolveReference(slug, path, href, ref);
        token.href = await inlineImage(slug, target, ref);
      }
    }
  });
  return { html, titleId, sections };
}

export function documentLink(series: Series | undefined, path: string, href: string, ref?: string) {
  const fragment = href.match(/^(?:https?:\/\/steveslevinski\.me)?\/?#(.+)$/)?.[1];
  if (fragment && isLegacyFragment(fragment)) return '/#' + fragment;
  if (/^(?:[a-z]+:|\/)/i.test(href)) return href;

  const { url, target } = resolveReference(series?.slug ?? 'platform-record', path, href, ref);
  if (!series) {
    const guide = guides.find(item => item.slug + '.md' === target);
    return (guide ? `/publications/${guide.slug}/` : `${platformSource}/blob/main/${target}`) + url.search + url.hash;
  }
  const linked = series.entries.find(item => item.path === target || item.companions.some(doc => doc.path === target));
  const view = linked?.companions.find(doc => doc.path === target);
  return (linked ? `/publications/${series.slug}/${linked.slug}/${view ? view.slug + "/" : ""}` : `${series.source}/blob/${ref ?? 'main'}/${target}`)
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
