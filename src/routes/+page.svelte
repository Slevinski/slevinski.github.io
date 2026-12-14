<script lang="ts">
  import { guides } from '../lib/guides';
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <script src="/legacy-links.js"
    data-foundations={data.foundations.join(' ')}
    data-guides={guides.map(guide => guide.slug).join(' ')}></script>
</svelte:head>

<ReadingPage {markdown} titleSuffix="Sutton SignWriting" />
