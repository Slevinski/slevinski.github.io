// Alter only public HTTP responses in the isolated build.
const original = globalThis.fetch;
/** @param {Parameters<typeof fetch>[0]} input @param {Parameters<typeof fetch>[1]} options */
globalThis.fetch = async (input, options) => {
  const url = String(input);
  if (url.endsWith('/sample.svg')) {
    return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle r="5"/></svg>',
      { headers: { 'Content-Type': 'image/svg+xml' } });
  }
  if (url.endsWith('/field-notes.md')) {
    if (process.env.OMIT_COMPANION) return new Response('', { status: 404 });
    return new Response('# Field Notes\n\n![Sample](sample.svg)');
  }
  const response = await original(input, options);
  if (url.endsWith('/formal-signwriting/main/entries/formal-signwriting/entry.json') && process.env.DROP_DECLARATION) {
    const data = await response.json();
    delete data.secondary_artifact;
    return Response.json(data);
  }
  if (url.endsWith('/foundations/main/entries/start-here/entry.json')) {
    return Response.json({
      ...await response.json(),
      slides: [], cover_image: 'sample.svg?version=1', cover_image_alt: 'Orientation cover',
      companion_documents: [{ file: 'field-notes.md' }],
      evidence_notes: 'field-notes.md',
      addendum: process.env.CONFLICT ? 'other.md' : 'field-notes.md',
      secondary_artifact: { file: 'field-notes.md' }
    });
  }
  if (url.endsWith('/foundations/main/entries/language-without-sound/entry.json')) {
    const data = await response.json();
    data.slides[0].image = 'sample.svg';
    data.slides[0].image_alt = 'Brain illustration';
    return Response.json({ ...data, addendum: 'field-notes.md' });
  }
  if (process.env.OMIT_ENTRY && url.endsWith('/foundations/main/publishing.md')) {
    const rows = (await response.text()).split('\n');
    return new Response(rows.filter(row => !row.includes('entries/start-here/')).join('\n'));
  }
  if (url.endsWith('/formal-signwriting/main/entries/formal-signwriting/essay.md')) {
    return new Response(await response.text() + '\n\n![Sample](sample.svg) [Next](../fsw-and-swu/essay.md#conversion)');
  }
  return response;
};
