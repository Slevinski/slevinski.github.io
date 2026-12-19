import { heroSigns } from '../lib/server/hero-signs';
import { topics } from '../lib/server/topics';
import { paths } from '../lib/server/reader-paths';
import { collection, entryAliases, publicationCatalog } from '../lib/server/series';

export async function load() {
  const series = await collection();
  return {
    release: await publicationCatalog(),
    heroSigns,
    entryAliases,
    legacyDestinations: Object.fromEntries([
      ['#page/about', '/my-story/'],
      ...paths.map(({ slug }) => [`#section/publications/reader-paths/${slug}`, `/publications/reader-paths/${slug}/`]),
      ...topics.map(({ slug }) => [`#section/${slug}`, `/publications/topics/${slug}/`])
    ]),
    series: series.map(item => [item.slug, item.entries.map(entry => [
      entry.slug, {
        slides: entry.slides.length,
        graph: !!entry.graph,
        links: !!entry.links.length,
        companions: entry.companions.map(doc => doc.slug)
      }
    ])])
  };
}
