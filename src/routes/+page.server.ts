import { collection, entryAliases } from '../lib/server/series';

export async function load() {
  const series = await collection();
  return {
    entryAliases,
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
