import { documentMarkdown, selectDocument } from '../../../../../../lib/server/document';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = async ({ params }) => {
  const selection = await selectDocument(params);
  return new Response(await documentMarkdown(selection), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  });
};
