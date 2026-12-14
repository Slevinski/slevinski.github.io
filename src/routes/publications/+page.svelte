<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/publications.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<ReadingPage {markdown} />

<article>
  <p class="label">Platform record</p>
  <h2>{data.title}</h2>
  <dl>
    <dt>Version</dt>
    <dd>{data.version}</dd>
    <dt>DOI</dt>
    <dd><a href="https://doi.org/{data.doi}">{data.doi}</a></dd>
  </dl>
  <a href={data.source}>Public source on GitHub</a>
</article>
