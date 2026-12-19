<script lang="ts">
  import BriefReader from './BriefReader.svelte';
  import EntryViews from '../EntryViews.svelte';
  import ReadingHead from '../../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, companion, document } = $derived(data);
  const citation = $derived(companion ? companion.citation : entry);
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
</script>

<ReadingHead title={`${companion ? document.title : entry.title} · ${data.title}`}
  preview={companion ? document.preview : entry.summary} />

{#snippet doi()}
  {#if citation}
    {citation.level} <a href="https://doi.org/{citation.doi}">{citation.doi}</a>
  {/if}
{/snippet}

{#snippet related()}
  <EntryViews {base} {entry} />
  {#each entry.companions as doc}
    · <a href={base + doc.slug + '/'} aria-current={companion === doc ? 'page' : undefined}>{doc.label}</a>
  {/each}
{/snippet}

<div class="context">
  <nav aria-label="Publication">
    <a href="/publications/">Publications</a> {data.brief ? '/' : '·'}
    <a href="/publications/{data.slug}/">{data.title}</a>
  </nav>
  {#if !data.brief}
    <p class="label">{companion?.label ?? entry.label} · Steve Slevinski</p>
    <nav aria-label="Documents">
      <a href={base} aria-current={!companion ? 'page' : undefined}>Primary · {entry.title}</a>
      · {@render related()}
    </nav>
  {/if}
</div>

{#if data.brief}
  <BriefReader {data} creator={data.brief.creator} {doi} {related} />
{:else}
  {#if document.overview}<h1>{entry.title}</h1>{/if}
  <article class="guide" id={companion ? "companion" : "primary"}>
    {@html document.html}
  </article>
  <section>
    <h2>Citation</h2>
    {#if citation}
      <p>{citation.designation} · {data.version} · {data.license}</p>
      <p>{@render doi()}</p>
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
{/if}
