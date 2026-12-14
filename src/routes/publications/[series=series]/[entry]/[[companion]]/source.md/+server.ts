import { error } from '@sveltejs/kit';
import { companionMarkdown, selectDocument } from '../../../../../../lib/server/document';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = async ({ params }) => {
  const { series, companion } = await selectDocument(params);
  if (!companion) error(404, 'Missing companion');
  return new Response(await companionMarkdown(series, companion), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  });
};
