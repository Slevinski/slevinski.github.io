import { guideMarkdown } from '../../../../lib/server/platform';
import type { RequestHandler } from './$types';

export const prerender = true;
export const trailingSlash = 'never';

export const GET: RequestHandler = async ({ params }) => {
  return new Response(await guideMarkdown(params.guide), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' }
  });
};
