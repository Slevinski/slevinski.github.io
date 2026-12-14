<script lang="ts">
  let { title, preview }: { title: string; preview: string } = $props();
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={preview} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={preview} />
  <meta property="og:type" content="website" />
</svelte:head>
