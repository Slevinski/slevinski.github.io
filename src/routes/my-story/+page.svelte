<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/my-story.md?raw';
</script>

<ReadingPage {markdown} />
