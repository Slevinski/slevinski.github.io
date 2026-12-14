<script lang="ts">
  import ReadingPage from '../../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data, params }: PageProps = $props();
</script>

<a href="/publications/">Publications</a>
<ReadingPage markdown={data.markdown} titleSuffix="Reader Paths" />
<a href={data.source}>Reader Paths on GitHub</a>
<section>
  <h2>Reader paths</h2>
  <ul>
    {#each data.paths as path}
      <li><a href="/publications/reader-paths/{path.slug}/"
        aria-current={params.path === path.slug ? 'page' : undefined}>{path.title}</a></li>
    {/each}
  </ul>
</section>
