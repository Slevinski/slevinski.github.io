<script lang="ts">
  import ReaderPaths from '../../ReaderPaths.svelte';
  import ReadingPage from '../../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data, params }: PageProps = $props();
</script>

<ReadingPage context="publications" markdown={data.markdown} titleSuffix="Reader Paths" />
<a href={data.source}>Reader Paths on GitHub</a>
<ReaderPaths paths={data.paths} current={params.path} />
