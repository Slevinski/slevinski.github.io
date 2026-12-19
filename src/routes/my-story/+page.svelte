<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/about.md?raw';
</script>

<ReadingPage context="site" {markdown} />
