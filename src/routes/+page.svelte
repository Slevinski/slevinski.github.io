<script lang="ts">
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
</script>

<svelte:head>
  <script src="/legacy-links.js"></script>
</svelte:head>

<ReadingPage {markdown} titleSuffix="Sutton SignWriting" />
