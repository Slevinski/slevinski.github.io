<script lang="ts">
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import markdown from '../../../content/licensing.md?raw';
</script>

<ReadingPage context="publications" {markdown} />
