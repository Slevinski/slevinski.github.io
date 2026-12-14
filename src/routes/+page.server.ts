import { collection, entryAliases } from '../lib/server/series';

export async function load() {
  const series = await collection();
  return { entryAliases, series: series.map(item => [item.slug, ...item.entries.flatMap(entry => [
    entry.slug, entry.slug + '/presentation/' + entry.slides.length, ...entry.companions.map(doc => entry.slug + '/' + doc.slug)
  ])]) };
}
