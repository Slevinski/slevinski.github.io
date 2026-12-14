// Alter only public HTTP responses in the isolated build.
const original = globalThis.fetch;
/** @param {Parameters<typeof fetch>[0]} input @param {Parameters<typeof fetch>[1]} options */
globalThis.fetch = async (input, options) => {
  const url = String(input);
  if (url.endsWith('/sample.svg')) {
    return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><circle r="5"/></svg>',
      { headers: { 'Content-Type': 'image/svg+xml' } });
  }
  const response = await original(input, options);
  if (process.env.OMIT_ENTRY && url.endsWith('/foundations/main/publishing.md')) {
    const rows = (await response.text()).split('\n');
    return new Response(rows.filter(row => !row.includes('entries/start-here/')).join('\n'));
  }
  if (url.endsWith('/formal-signwriting/main/entries/formal-signwriting/essay.md')) {
    return new Response(await response.text() + '\n\n![Sample](sample.svg) [Next](../fsw-and-swu/essay.md#conversion)');
  }
  return response;
};
