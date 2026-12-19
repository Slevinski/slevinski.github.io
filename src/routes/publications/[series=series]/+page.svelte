<script lang="ts">
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<div class="context"><a href="/publications/">Publications</a></div>
<ReadingPage markdown={`# ${data.title}\n\n${data.description}`} />

<ol data-series={data.slug}>
  {#each data.entries as entry}
    <li>
      <a href="/publications/{data.slug}/{entry.slug}/">{entry.title}</a> · {entry.label}
      <p>{entry.summary}</p>
    </li>
  {/each}
</ol>

<h2>Series citation</h2>
<p>Steve Slevinski · {data.version} · {data.license}</p>
<p>Series DOI <a href="https://doi.org/{data.doi}">{data.doi}</a></p>
<a href={data.source}>Series source on GitHub</a>
