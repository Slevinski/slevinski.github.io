import { loadGuide } from '../../../lib/server/platform';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => loadGuide(params.guide);
