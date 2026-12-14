<script lang="ts">
  import ReadingHead from './ReadingHead.svelte';
  import { marked } from 'marked';

  let { markdown, preview, titleSuffix = 'Steve Slevinski' }: {
    markdown: string;
    preview?: string;
    titleSuffix?: string;
  } = $props();

  const [heading, description] = $derived(markdown.trim().split(/\r?\n\r?\n/));
  const title = $derived(heading.replace(/^#\s+/, '') + ' · ' + titleSuffix);
</script>

<ReadingHead {title} preview={preview ?? description} />

{@html marked.parse(markdown, { async: false })}
