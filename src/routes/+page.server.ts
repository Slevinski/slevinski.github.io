import { collection } from '../lib/server/series';

export async function load() {
  const series = await collection();
  return { series: series.map(item => [item.slug, ...item.entries.map(entry => entry.slug)]) };
}
