import { topics } from '../../lib/server/topics';
import { paths } from '../../lib/server/reader-paths';
import { collection } from '../../lib/server/series';
import { platformRecord, source } from '../../lib/server/platform';

export async function load() {
  const record = await platformRecord();
  return {
    paths,
    topics: topics.map(({ slug, title }) => ({ slug, title })),
    title: `${record.title}: ${record.subtitle}`,
    series: (await collection()).map(({ slug, title }) => ({ slug, title })),
    creator: record.creator as string,
    date: record.publication_date as string,
    license: record.license as string,
    version: record.version as string,
    doi: record.doi as string,
    source
  };
}
