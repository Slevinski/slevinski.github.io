<script lang="ts">
  import ReadingPage from '../../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="context"><a href="/publications/">Publications</a></div>
<ReadingPage markdown={data.markdown} titleSuffix="Publication Topics" />
