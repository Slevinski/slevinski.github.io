<script lang="ts">
  import ReadingHead from '../../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, companion, document } = $derived(data);
  const citation = $derived(companion ? companion.citation : entry);
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
</script>

<ReadingHead title={`${companion ? document.title : entry.title} · ${data.title}`}
  preview={companion ? document.preview : entry.summary} />

<nav aria-label="Publication">
  <a href="/publications/">Publications</a> ·
  <a href="/publications/{data.slug}/">{data.title}</a>
</nav>
<p class="label">{companion?.label ?? entry.label} · Steve Slevinski</p>
{#if document.overview}<h1>{entry.title}</h1>{/if}
<nav aria-label="Documents">
  <a href={base} aria-current={!companion ? 'page' : undefined}>Primary · {entry.title}</a>
  · <a href={base + "presentation/0/"}>Presentation</a>
  {#if entry.graph} · <a href={base + "graph/0/"}>Graph</a>{/if}
  {#if entry.links.length} · <a href={base + "links/0/"}>Links</a>{/if}
  {#each entry.companions as doc}
    · <a href={base + doc.slug + '/'} aria-current={companion === doc ? 'page' : undefined}>{doc.label}</a>
  {/each}
</nav>
<article class="guide">
  {@html document.html}
</article>
<section>
  <h2>Citation</h2>
  {#if citation}
    <p>{citation.designation} · {data.version} · {data.license}</p>
    <p>{citation.level} <a href="https://doi.org/{citation.doi}">{citation.doi}</a></p>
  {:else}
    <p>{companion?.designation ?? 'Living companion'}</p>
  {/if}
  {#if companion}
    <a href={base + companion.slug + "/source.md"}>Markdown</a>
    {#if companion.source} · <a href={companion.source}>GitHub source</a>
    {:else} · Preserved from steveslevinski.me, 13 October 2026{/if}
  {:else}
    <a href={entry.source}>GitHub source</a>
  {/if}
</section>
