<script lang="ts">
  import CitationStrip from '../../../lib/CitationStrip.svelte';
  import DocumentReader from '../../../lib/DocumentReader.svelte';
  import ReadingHead from '../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { document } = $derived(data);
</script>

<ReadingHead title={`${document.title} · Living guide · ${data.creator}`} preview={document.preview} />

<nav class="context" aria-label="Publication">
  <a href="/publications/">Publications</a> / Living guides
</nav>

<DocumentReader {document} indexLabel="In this guide" citationKind="guide">
  {#snippet citationStrip()}
    <CitationStrip creator={data.creator} designation="Living guide" source={data.source} license={data.license}>
      <a href="source.md">Markdown</a>
    </CitationStrip>
  {/snippet}
  {#snippet related()}
    <a href="/publications/licensing/">Licensing and Reuse</a>
  {/snippet}
</DocumentReader>
