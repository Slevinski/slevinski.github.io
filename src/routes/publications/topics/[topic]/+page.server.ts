import { error } from '@sveltejs/kit';
import { topicLinks, topics } from '../../../../lib/server/topics';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
  const topic = topics.find(item => item.slug === params.topic);
  if (!topic) error(404, 'Unknown publication topic');
  return { ...topic, topics: topicLinks };
};
