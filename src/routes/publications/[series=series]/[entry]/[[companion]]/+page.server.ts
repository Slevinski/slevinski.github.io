import { renderDocument, selectDocument } from '../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const { series, entry, companion } = await selectDocument(params);
  const document = await renderDocument(series, entry, companion);
  return { entry, companion, document, slug: series.slug, title: series.title, version: series.version, license: series.license };
};
