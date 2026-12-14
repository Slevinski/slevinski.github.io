<script lang="ts">
  import ReadingHead from '../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const entry = $derived(data.entry);
</script>

<ReadingHead title={`${entry.title} · ${data.title}`} preview={entry.summary} />

<nav aria-label="Publication">
  <a href="/publications/">Publications</a> ·
  <a href="/publications/{data.slug}/">{data.title}</a>
</nav>
<p class="label">{entry.label} · Steve Slevinski</p>
{#if data.overview}<h1>{entry.title}</h1>{/if}
<article class="guide">
  {@html data.html}
</article>
<section>
  <h2>Citation</h2>
  <p>{entry.designation} · {data.version} · {data.license}</p>
  <p>{entry.level} <a href={entry.identifier}>{entry.identifier.replace('https://doi.org/', '')}</a></p>
  <a href={entry.source}>GitHub source</a>
</section>
