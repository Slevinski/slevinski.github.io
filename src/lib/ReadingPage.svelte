<script lang="ts">
  import { marked } from 'marked';

  let { markdown, preview, titleSuffix = 'Steve Slevinski' }: {
    markdown: string;
    preview?: string;
    titleSuffix?: string;
  } = $props();

  const [heading, description] = $derived(markdown.trim().split(/\r?\n\r?\n/));
  const title = $derived(heading.replace(/^#\s+/, '') + ' · ' + titleSuffix);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={preview ?? description} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={preview ?? description} />
  <meta property="og:type" content="website" />
</svelte:head>

{@html marked.parse(markdown, { async: false })}
