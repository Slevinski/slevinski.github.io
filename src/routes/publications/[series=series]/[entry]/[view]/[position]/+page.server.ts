import { renderMermaidSVG } from 'beautiful-mermaid';
import { error } from '@sveltejs/kit';
import { documentLink, inlineImage, resolveReference, selectDocument } from '../../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { series, entry } = await selectDocument(params);
  const { view } = params;
  const graph = entry.graph;
  const selected = graph?.nodes.find(node => node.routeKey === params.position);
  const position = selected ? selected.position ?? 0 : Number(params.position);
  if (!Number.isInteger(position) || position < 0 || position > entry.slides.length) error(404, 'Unknown slide');
  const routeKey = selected?.position ? selected.routeKey : String(position);
  const common = { entry, series: series.title, slug: series.slug, position, routeKey };
  if (view === 'graph' && graph) {
    const node = selected ?? graph.start;
    return { ...common, view: 'graph' as const, graph, node, key: params.position };
  }
  if (selected && !selected.position) error(404, 'Node has no slide');
  if (view === 'links' && entry.links.length) {
    const links = entry.links.map(link => ({ ...link, href: documentLink(series, entry.path, link.href) }));
    return { ...common, view: 'links' as const, links };
  }
  if (view !== 'presentation') error(404, 'Unknown view');
  const media = position === 0 ? entry.cover : entry.slides[position - 1];
  let image;
  if (media.image) {
    const { target } = resolveReference(series.slug, entry.path, media.image);
    image = { src: await inlineImage(series.slug, target), alt: media.image_alt || entry.title };
  }
  const diagram = entry.slides[position - 1]?.mermaid;
  // The renderer treats semicolon-terminated class assignments as extra nodes.
  // Keep the diagram self-contained by dropping the generated web font import.
  const svg = diagram && renderMermaidSVG(diagram.replace(/;$/gm, '')).replace(/@import [^)]*\);/g, '');
  return { ...common, view: 'presentation' as const, image, svg };
};
