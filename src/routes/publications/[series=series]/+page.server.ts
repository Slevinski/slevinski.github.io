import { loadSeries } from '../../../lib/server/series';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => loadSeries(params.series);
