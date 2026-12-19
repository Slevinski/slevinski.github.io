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
    return new Response(`# Field Notes

![Sample](sample.svg)

<figure>
<svg width="900" height="40"><path d="M0 20H900" stroke="black"/></svg>
<figcaption>Timeline</figcaption>
</figure>

<svg width="900" height="40" aria-label="Distance"><path d="M0 20H900" stroke="black"/></svg>

The value is <math><mn>${'1234567890'.repeat(10)}</mn></math>.

<math display="block"><mi>x</mi><mo>=</mo><mn>1</mn></math>`);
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
    data.slides[0].id = 'network';
    data.slides[1].id = 'second';
    data.graph = {
      start_node: 'intro',
      nodes: [
        { id: 'brain', title: 'Network', slide_id: 'network', kind: 'Model', summary: 'Network overview' },
        { id: 'intro', title: 'Begin here', actions: [{ label: 'Explore', target_node: 'brain', effect: 'Follow the pathway' }] },
        { id: 'alternate', title: 'Another perspective', slide_id: 'network' },
        { id: 'wide', title: 'Diagram-' + '1234567890'.repeat(9) },
        { id: 'more', title: 'Further reading', slide_id: 'second' },
        { id: 'one', title: 'Overview' },
        { id: 'two', title: 'Overview' }
      ]
    };
    data.links = [{ label: 'Notes', href: './field-notes.md', description: 'Supporting material' }];
    data.slides[0].links = [
      ...data.links,
      { label: 'Another label', href: './field-notes.md' },
      { label: 'Pathway', href: '#a-pathway-model' },
      { label: 'Call', href: 'tel:+12025550101' },
      { label: 'Resume', route: '#series/the-science-of-sutton-signwriting/language-without-sound/2' }
    ];
    data.slides[0].image = 'sample.svg';
    data.slides[0].image_alt = 'Brain illustration';
    return Response.json({ ...data, addendum: 'field-notes.md' });
  }
  if (url.endsWith('/formal-signwriting/main/entries/encoding-stewardship-and-stability/entry.json')) {
    const data = await response.json();
    data.slides[4].links = [{ label: 'Source', href: 'https://steveslevinski.me/#series/foundations/start-here' }];
    return Response.json(data);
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
