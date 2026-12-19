<script lang="ts">
  import ReadingHead from './ReadingHead.svelte';
  import { marked } from 'marked';

  let { markdown, preview, context, titleSuffix = 'Steve Slevinski' }: {
    markdown: string;
    preview?: string;
    context?: 'site' | 'publications' | 'support';
    titleSuffix?: string;
  } = $props();

  const [heading, description] = $derived(markdown.trim().split(/\r?\n\r?\n/));
  const title = $derived(heading.replace(/^#\s+/, '') + ' · ' + titleSuffix);
</script>

<ReadingHead {title} preview={preview ?? description} />

{#if context === 'site'}
  <div class="context">Sutton SignWriting</div>
{:else if context === 'publications'}
  <div class="context"><a href="/publications/">Publications</a></div>
{:else if context === 'support'}
  <div class="context"><a href="/support/">Support</a></div>
{/if}
{@html marked.parse(markdown, { async: false })}
