import { guideMarkdown, source } from '../../../lib/server/platform';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const markdown = await guideMarkdown(params.guide);
  return {
    markdown,
    preview: markdown.split(/\r?\n\r?\n/)[1].replace(/^## |\*/g, ''),
    source: `${source}/blob/main/${params.guide}.md`
  };
};
