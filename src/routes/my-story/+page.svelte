<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/about.md?raw';
</script>

<div class="context">Sutton SignWriting</div>
<ReadingPage {markdown} />
