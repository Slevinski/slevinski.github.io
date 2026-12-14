import { renderMermaidSVG } from 'beautiful-mermaid';
import { error } from '@sveltejs/kit';
import { inlineImage, resolveReference, selectDocument } from '../../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { series, entry } = await selectDocument(params);
  const position = Number(params.position);
  if (!Number.isInteger(position) || position < 0 || position > entry.slides.length) error(404, 'Unknown slide');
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
  return { image, svg, entry, series: series.title, slug: series.slug, position };
};
