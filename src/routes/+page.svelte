<script lang="ts">
  import { marked } from 'marked';
  import { guides } from '../lib/guides';
  import Infrastructure from '../lib/Infrastructure.svelte';
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
  import publications from '../content/home-publications.md?raw';
  import support from '../content/home-support.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <script src="/legacy-links.js"
    data-series={JSON.stringify(data.series)}
    data-legacy-destinations={JSON.stringify(data.legacyDestinations)}
    data-aliases={JSON.stringify(data.entryAliases)}
    data-guides={guides.map(guide => guide.slug).join(' ')}></script>
</svelte:head>

<ReadingPage {markdown} titleSuffix="Sutton SignWriting" />
<Infrastructure featured />
{#each [publications, support] as introduction}
  <section>
    {@html marked.parse(introduction, { async: false })}
  </section>
{/each}
