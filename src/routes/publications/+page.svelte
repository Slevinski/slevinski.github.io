<script lang="ts">
  import { guides } from '../../lib/guides';
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/publications.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<ReadingPage {markdown} />

<article>
  <p class="label">Platform record · Archived release</p>
  <h2>{data.title}</h2>
  <dl>
    <dt>Author</dt>
    <dd>{data.creator}</dd>
    <dt>Published</dt>
    <dd>{data.date}</dd>
    <dt>License</dt>
    <dd>{data.license} · <a href="/publications/licensing/">Licensing and Reuse</a></dd>
    <dt>Version</dt>
    <dd>{data.version}</dd>
    <dt>DOI</dt>
    <dd><a href="https://doi.org/{data.doi}">{data.doi}</a></dd>
  </dl>
  <p><a href="{data.source}/blob/{data.version}/platform-manifest.json">Release manifest</a> ·
    <a href="{data.source}/blob/{data.version}/platform-overview.md">Platform overview</a> ·
    <a href="{data.source}/blob/{data.version}/the-inevitable-text.md">The Inevitable Text (archived)</a></p>
  <a href={data.source}>Public source on GitHub</a>
</article>

<section>
  <h2>Living guides</h2>
  <ul>
    {#each guides as guide}
      <li><a href="/publications/{guide.slug}/">{guide.title}</a></li>
    {/each}
  </ul>
</section>

<section id="series">
  <h2>Series</h2>
  <ul>
    {#each data.series as series}
      <li><a href="/publications/{series.slug}/">{series.title}</a></li>
    {/each}
  </ul>
</section>

<section>
  <h2>Reader paths</h2>
  <ul>
    {#each data.paths as path}
      <li><a href="/publications/reader-paths/{path.slug}/">{path.title}</a></li>
    {/each}
  </ul>
</section>

<section>
  <h2>Topics</h2>
  <ul>
    {#each data.topics as topic}
      <li><a href="/publications/topics/{topic.slug}/">{topic.title}</a></li>
    {/each}
  </ul>
</section>
