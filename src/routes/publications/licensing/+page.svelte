<script lang="ts">
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import markdown from '../../../content/licensing.md?raw';
</script>

<div class="context"><a href="/publications/">Publications</a></div>
<ReadingPage {markdown} />
