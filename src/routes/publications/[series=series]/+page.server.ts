import { platformRecord } from '../../../lib/server/platform';
import { loadSeries } from '../../../lib/server/series';
import type { PageServerLoad } from './$types';

const introductions = import.meta.glob<string>('../../../content/series/*.md', {
  eager: true, query: '?raw', import: 'default'
});

export const load: PageServerLoad = async ({ params }) => {
  const series = await loadSeries(params.series);
  const introduction = introductions[`../../../content/series/${series.slug}.md`]?.trim();
  if (!introduction) throw new Error(`Missing Series introduction for ${series.slug}`);
  return { ...series, introduction, creator: (await platformRecord()).creator };
};
