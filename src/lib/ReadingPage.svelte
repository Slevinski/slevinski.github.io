<script lang="ts">
  import { marked } from 'marked';

  let { markdown }: { markdown: string } = $props();
  const [heading, description] = $derived(markdown.trim().split('\n\n'));
  const title = $derived(heading.slice(2) === 'Steve Slevinski'
    ? 'Steve Slevinski · Sutton SignWriting'
    : heading.slice(2) + ' · Steve Slevinski');
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:type" content="website" />
</svelte:head>

{@html marked.parse(markdown, { async: false })}
