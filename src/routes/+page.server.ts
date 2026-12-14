import { collection, entryAliases } from '../lib/server/series';

export async function load() {
  const series = await collection();
  return { entryAliases, series: series.map(item => [item.slug, ...item.entries.map(entry => entry.slug)]) };
}
