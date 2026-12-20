import introductions from '../../../../content/path-introductions.json';
import { error } from '@sveltejs/kit';
import { paths, readerPath } from '../../../../lib/server/reader-paths';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const current = paths.find(path => path.slug === params.path);
  if (!current) error(404, 'Unknown reader path');
  return { ...await readerPath(current.title), title: current.title, introduction: introductions[current.slug], paths };
};
