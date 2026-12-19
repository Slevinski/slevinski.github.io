import { platformRecord } from '../../../../../lib/server/platform';
import { renderDocument, selectDocument } from '../../../../../lib/server/document';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const selection = await selectDocument(params);
  const { series, entry, companion } = selection;
  const brief = !companion && series.slug === 'infrastructure-and-program' && entry.slug === 'executive-brief'
    ? { creator: (await platformRecord()).creator as string }
    : null;
  const document = await renderDocument(selection, { extractOutline: !!brief });
  return {
    brief, entry, companion, document,
    slug: series.slug, title: series.title, version: series.version, license: series.license
  };
};
