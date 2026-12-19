import annotations from '../content/series-annotations.json';
import { platformRecord, source } from '../lib/server/platform';
import { heroSigns } from '../lib/server/hero-signs';
import { topics } from '../lib/server/topics';
import { paths } from '../lib/server/reader-paths';
import { collection, entryAliases } from '../lib/server/series';

export async function load() {
  const series = await collection();
  const record = await platformRecord();
  const notes: Record<string, string> = annotations;
  return {
    release: {
      title: record.title as string,
      version: record.version as string,
      github: `${source}/tree/${record.version}`,
      zenodo: `https://doi.org/${record.doi}`,
      series: series.map(({ slug, title }) => {
        const annotation = notes[slug]?.trim();
        if (!annotation) throw new Error(`Missing Series annotation for ${slug}`);
        return { slug, title, annotation };
      })
    },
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
