import { error } from '@sveltejs/kit';
import { foundations, primaryDocument } from '../../../../lib/server/foundations';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const series = await foundations();
  const entry = series.entries.find(item => item.slug === params.entry);
  if (!entry) error(404, 'Unknown Foundations entry');
  const html = await primaryDocument(series, entry.path);
  return { entry, html, title: series.title, version: series.version, license: series.license };
};
