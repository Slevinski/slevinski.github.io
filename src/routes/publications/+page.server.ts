const source = 'https://github.com/sutton-signwriting/platform-record';
const manifest = 'https://raw.githubusercontent.com/sutton-signwriting/platform-record/main/platform-manifest.json';

export async function load() {
  try {
    const response = await fetch(manifest, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const record = await response.json();
    for (const field of ['title', 'subtitle', 'version', 'doi']) {
      if (typeof record?.[field] !== 'string' || !record[field].trim()) {
        throw new Error(`Missing ${field}`);
      }
    }
    return {
      title: `${record.title}: ${record.subtitle}`,
      version: record.version as string,
      doi: record.doi as string,
      source
    };
  } catch (cause) {
    throw new Error(`Cannot load the Sutton SignWriting platform record from ${manifest}`, { cause });
  }
}
