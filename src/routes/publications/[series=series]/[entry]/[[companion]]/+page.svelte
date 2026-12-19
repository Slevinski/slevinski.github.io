<script lang="ts">
  import { marked } from 'marked';
  import readingPath from '../../../../../content/brief-reading-path.md?raw';
  import CitationStrip from '../../../../../lib/CitationStrip.svelte';
  import DocumentReader from '../../../../../lib/DocumentReader.svelte';
  import ReadingHead from '../../../../../lib/ReadingHead.svelte';
  import EntryViews from '../EntryViews.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, companion, document } = $derived(data);
  const citation = $derived(companion ? companion.citation : entry);
  const designation = $derived(citation?.designation ?? companion?.designation ?? 'Companion');
  const citationKind = $derived(citation?.level ??
    (companion?.markdown ? 'preserved' : companion?.ref ? 'historical' : 'companion'));
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
  const brief = $derived(!companion && data.slug === 'infrastructure-and-program' && entry.slug === 'executive-brief');
</script>

<ReadingHead title={`${document.title} · ${data.title}`}
  preview={`${designation} · ${document.preview}`} />

<nav class="context" aria-label="Publication">
  <a href="/publications/">Publications</a> / <a href="/publications/{data.slug}/">{data.title}</a>
  {#if companion} / <a href={base} aria-label="Primary work · {entry.title}">{entry.title}</a>{/if}
</nav>

<DocumentReader {document} {citationKind} id={companion ? 'companion' : 'primary'}
  indexLabel={brief ? 'In this brief' : companion ? 'In this companion' : 'Sections'}>
  {#snippet citationStrip()}
    <CitationStrip creator={data.creator} {designation}
      version={citation && data.version} license={citation && data.license}
      source={companion ? companion.source : entry.source}>
      {#if citation}
        {citation.level} <a href="https://doi.org/{citation.doi}">{citation.doi}</a>
      {:else if companion?.markdown}
        Site copy from steveslevinski.me · 13 October 2026
      {/if}
      <a href="source.md">Markdown</a>
    </CitationStrip>
  {/snippet}
  {#snippet related()}
    {#each entry.companions as doc}
      {#if doc.slug !== companion?.slug}
        <a href={base + doc.slug + '/'}>{doc.label}</a>
      {/if}
    {/each}
    <div><EntryViews {base} {entry} /></div>
  {/snippet}
  {#snippet next()}
    {#if brief}
      <span>{@html marked.parseInline(readingPath.trim(), { async: false })} <span aria-hidden="true">→</span></span>
    {/if}
  {/snippet}
</DocumentReader>
