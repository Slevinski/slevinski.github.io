<script lang="ts">
  import ReadingPage from '../../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<ReadingPage context="publications" markdown={data.markdown} titleSuffix="Publication Topics" />
