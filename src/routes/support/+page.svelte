<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/support.md?raw';
</script>

<ReadingPage context="site" {markdown} />
