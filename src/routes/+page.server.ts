import { foundations } from '../lib/server/foundations';

export async function load() {
  const series = await foundations();
  return { foundations: series.entries.map(entry => entry.slug) };
}
