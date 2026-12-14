import { renderDocument, selectDocument } from '../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const selection = await selectDocument(params);
  const { series, entry, companion } = selection;
  const document = await renderDocument(selection);
  return { entry, companion, document, slug: series.slug, title: series.title, version: series.version, license: series.license };
};
