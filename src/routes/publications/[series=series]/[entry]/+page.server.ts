import { primaryDocument } from '../../../../lib/server/primary';
import { error } from '@sveltejs/kit';
import { loadSeries } from '../../../../lib/server/series';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const series = await loadSeries(params.series);
  const entry = series.entries.find(item => item.slug === params.entry);
  if (!entry) error(404, 'Unknown Series entry');
  const document = await primaryDocument(series, entry);
  return { entry, ...document, slug: series.slug, title: series.title, version: series.version, license: series.license };
};
