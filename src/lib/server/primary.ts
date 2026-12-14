import GithubSlugger from 'github-slugger';
import { marked } from 'marked';
import { isLegacyFragment } from '../legacy';
import { fetchSource, raw, type loadSeries } from './series';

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
  const slugger = new GithubSlugger();
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    const id = slugger.slug(text.replace(/<[^>]+>/g, ''));
    return `<h${depth} id="${id}">${text}</h${depth}>\n`;
  };
  const html = await marked.parse(overview ? '#' + markdown.trim() : markdown, {
    async: true, renderer,
    async walkTokens(token) {
      if (token.type !== 'image' && token.type !== 'link') return;
      const href = token.href;
      const fragment = href.match(/^(?:https?:\/\/steveslevinski\.me)?\/?#(.+)$/)?.[1];
      if (fragment && isLegacyFragment(fragment)) {
        token.href = '/#' + fragment;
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
