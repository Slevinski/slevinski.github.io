import { renderMermaidSVG } from 'beautiful-mermaid';
import { error } from '@sveltejs/kit';
import { documentLink, inlineImage, selectDocument } from '../../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { series, entry } = await selectDocument(params);
  const source = { series, path: entry.path };
  const { view } = params;
  const graph = entry.graph;
  const selected = graph?.nodes.find(node => node.routeKey === params.position);
  const position = selected ? selected.position ?? 0 : Number(params.position);
  if (!Number.isInteger(position) || position < 0 || position > entry.slides.length) error(404, 'Unknown slide');
  const routeKey = selected?.position ? selected.routeKey : String(position);
  const slide = entry.slides[position - 1];
  const slideLabel = slide ? `Slide ${position} · ${slide.title}` : 'Cover · Slide 0';
  const context = selected && routeKey !== String(position) ? `${slideLabel} · ${selected.title}` : slideLabel;
  const entrySource = `${series.source}/blob/main/entries/${entry.slug}/entry.json`;
  const common = { entry, entrySource, series: series.title, slug: series.slug, position, routeKey };
  if (view === 'graph' && graph) {
    const node = selected ?? graph.start;
    const label = 'Graph · ' + node.title + (selected && !selected.position ? '' : ' · ' + slideLabel);
    return { ...common, view: 'graph' as const, graph, node, key: params.position, label };
  }
  if (selected && !selected.position) error(404, 'Node has no slide');
  if (view === 'links' && entry.links.length) {
    const links = entry.links.map(link => ({ ...link, href: documentLink(source, link.href) }));
    return { ...common, view: 'links' as const, links, label: 'Collected links · ' + context };
  }
  if (view !== 'presentation') error(404, 'Unknown view');
  const media = slide ?? entry.cover;
  let image;
  if (media.image) {
    image = { src: await inlineImage(source, media.image), alt: media.image_alt || entry.title };
  }
  const diagram = slide?.mermaid;
  // The renderer treats semicolon-terminated class assignments as extra nodes.
  // Keep the diagram self-contained by dropping the generated web font import.
  const svg = diagram && renderMermaidSVG(diagram.replace(/;$/gm, '')).replace(/@import [^)]*\);/g, '');
  return { ...common, view: 'presentation' as const, image, svg, label: context };
};
