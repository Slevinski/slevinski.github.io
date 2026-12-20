import { topicLinks } from '../../lib/server/topics';
import { paths } from '../../lib/server/reader-paths';
import { publicationCatalog } from '../../lib/server/series';
import { source } from '../../lib/server/platform';

export async function load() {
  return {
    paths,
    topics: topicLinks,
    release: await publicationCatalog(),
    source
  };
}
