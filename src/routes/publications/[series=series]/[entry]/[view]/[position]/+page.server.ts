import { renderMermaidSVG } from 'beautiful-mermaid';
import { error } from '@sveltejs/kit';
import guidance from '../../../../../../content/view-guidance.json';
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
  const node = selected ?? graph?.start;
  const nodeLabel = graph && node ? `Node ${graph.nodes.indexOf(node) + 1} · ${node.title}` : '';
  const entrySource = `${series.source}/blob/main/entries/${entry.slug}/entry.json`;
  const common = { entry, entrySource, series: series.title, slug: series.slug, position, routeKey };
  if (view === 'graph' && graph && node) {
    const label = 'Graph · ' + nodeLabel + (selected && !selected.position ? '' : ' · ' + slideLabel);
    const preview = node.summary || guidance.graph;
    return { ...common, view: 'graph' as const, graph, node, key: params.position, label, preview };
  }
  if (selected && !selected.position) error(404, 'Node has no slide');
  const context = routeKey === String(position) ? slideLabel : `${slideLabel} · ${nodeLabel}`;
  if (view === 'links' && entry.links.length) {
    const links = entry.links.map(link => ({ ...link, href: documentLink(source, link.href) }));
    const preview = links.slice(0, 3).map(link => link.label).join(' · ');
    return { ...common, view: 'links' as const, links, label: 'Collected links · ' + context, preview };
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
  const summary = slide?.summary || entry.synopsis || entry.summary;
  return { ...common, view: 'presentation' as const, image, svg, label: context, summary, preview: summary };
};
