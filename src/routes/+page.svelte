<script lang="ts">
  import { guides } from '../lib/guides';
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
</script>

<svelte:head>
  <script src="/legacy-links.js" data-guides={guides.map(guide => guide.slug).join(' ')}></script>
</svelte:head>

<ReadingPage {markdown} titleSuffix="Sutton SignWriting" />
