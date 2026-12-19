import { renderReading } from '../../../lib/server/document';
import { loadGuide, platformRecord } from '../../../lib/server/platform';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { title, markdown, preview, source } = await loadGuide(params.guide);
  const { creator, license } = await platformRecord();
  const rendered = await renderReading(markdown, { path: params.guide + '.md' });
  return { document: { ...rendered, title, preview }, source, creator, license };
};
