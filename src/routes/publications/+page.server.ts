import { raw, source } from '../../lib/server/platform';

const release = 'v1.0.0';
const manifest = `${raw}/${release}/platform-manifest.json`;

export async function load() {
  try {
    const response = await fetch(manifest, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const record = await response.json();
    for (const field of ['title', 'subtitle', 'version', 'doi', 'creator', 'publication_date', 'license']) {
      if (typeof record?.[field] !== 'string' || !record[field].trim()) {
        throw new Error(`Missing ${field}`);
      }
    }
    if (record.version !== release) throw new Error(`Expected ${release}, found ${record.version}`);
    return {
      title: `${record.title}: ${record.subtitle}`,
      creator: record.creator as string,
      date: record.publication_date as string,
      license: record.license as string,
      version: release,
      doi: record.doi as string,
      source
    };
  } catch (cause) {
    throw new Error(`Cannot load the Sutton SignWriting platform record from ${manifest}`, { cause });
  }
}
