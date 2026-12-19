<script lang="ts">
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="context">
  <p class="label">Living guide · Steve Slevinski</p>
  <nav aria-label="Guide">
    <a href="/publications/">Publications</a> ·
    <a href="source.md">Markdown</a> ·
    <a href="/publications/licensing/">Licensing and Reuse</a> ·
    <a href={data.source}>GitHub source</a>
  </nav>
</div>
<article class="guide">
  <ReadingPage markdown={data.markdown} preview={data.preview} />
</article>
