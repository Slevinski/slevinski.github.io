<script lang="ts">
  import ReadingPage from '../../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<a href="/publications/">Publications</a>
<ReadingPage markdown={data.markdown} titleSuffix="Publication Topics" />
