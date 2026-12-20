<script lang="ts">
  import PublicationGuide from '../../PublicationGuide.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<PublicationGuide group="topics" current={data.slug} items={data.topics}
  title={data.title} introduction={data.introduction} markdown={data.markdown} />
