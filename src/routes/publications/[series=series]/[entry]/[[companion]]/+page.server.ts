import { platformRecord } from '../../../../../lib/server/platform';
import { renderDocument, selectDocument } from '../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const selection = await selectDocument(params);
  const { series, entry, companion } = selection;
  const document = await renderDocument(selection);
  return {
    entry, companion, document, creator: (await platformRecord()).creator,
    slug: series.slug, title: series.title, version: series.version, license: series.license
  };
};
