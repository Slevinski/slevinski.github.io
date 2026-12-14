import wikiWriting from '../../content/wikimedia-brief/wiki-writing.md?raw';
import references from '../../content/wikimedia-brief/technical-references.md?raw';

type Declaration = { markdown?: string; ref?: string; file: string; slug?: string; label?: string; publication_designation?: string };

type Entry = {
  companion_documents?: Declaration[];
  secondary_artifact?: Declaration;
  evidence_notes?: string;
  addendum?: string;
};

export function companions(series: string, folder: string, entry: Entry) {
  const docs = [...(entry.companion_documents ?? [])];
  if (entry.secondary_artifact) {
    const secondary = entry.secondary_artifact;
    docs.push({ ...secondary, slug: secondary.slug || 'addendum', label: secondary.label || 'Addendum' });
  }
  if (entry.evidence_notes) docs.push({ file: entry.evidence_notes, slug: 'evidence-notes', label: 'Evidence Notes' });
  if (entry.addendum) docs.push({ file: entry.addendum, slug: 'addendum', label: 'Addendum' });

  // These cited documents are absent from the current Series repository.
  if (series === 'unicode-and-signwriting' && folder === 'wikimedia-brief') {
    docs.push(
      { file: 'wiki-writing.md', label: 'Writing Signed Languages on a Wiki',
        publication_designation: 'Living Companion Guide', markdown: wikiWriting },
      { file: 'technical-references.md', label: 'Technical References for Wiki Writing',
        publication_designation: 'Living Technical References', markdown: references }
    );
  }
  if (series === 'unicode-and-signwriting' && folder === 'facial-orthography-boundary') {
    docs.push({ file: 'boundary-actions.md', label: 'Boundary Actions',
      publication_designation: 'Historical companion', ref: 'c978c3283413f45129959a7f17ca13088eb71a82' });
  }

  const seen = new Map<string, string>();
  return docs.flatMap(doc => {
    const file = doc.file.trim();
    const slug = (doc.slug || file.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '')).trim();
    if (!/^[\w.-]+\.md$/.test(file) || !/^[\w-]+$/.test(slug) || slug === 'primary') {
      throw new Error(`Invalid companion ${series}/${folder}/${file} (${slug})`);
    }
    if (seen.get(slug) === file) return [];
    if (seen.has(slug)) {
      throw new Error(`Conflicting companion ${series}/${folder}/${slug}: ${seen.get(slug)} and ${file}`);
    }
    seen.set(slug, file);
    return [{ markdown: doc.markdown, ref: doc.ref, file, slug, label: doc.label?.trim() || 'Document', designation: doc.publication_designation }];
  });
}
