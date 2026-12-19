import { topics } from '../../lib/server/topics';
import { paths } from '../../lib/server/reader-paths';
import { publicationCatalog } from '../../lib/server/series';
import { source } from '../../lib/server/platform';

export async function load() {
  return {
    paths,
    topics: topics.map(({ slug, title }) => ({ slug, title })),
    release: await publicationCatalog(),
    source
  };
}
