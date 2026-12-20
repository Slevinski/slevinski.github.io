<script lang="ts">
  import PublicationGuide from '../../PublicationGuide.svelte';
  import type { PageProps } from './$types';

  let { data, params }: PageProps = $props();
</script>

<PublicationGuide group="reader-paths" current={params.path} items={data.paths}
  title={data.title} introduction={data.introduction} markdown={data.markdown} source={data.source} />
