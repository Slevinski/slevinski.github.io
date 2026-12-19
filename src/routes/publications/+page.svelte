<script lang="ts">
  import { marked } from 'marked';
  import { guides } from '../../lib/guides';
  import ReleaseLinks from '../../lib/ReleaseLinks.svelte';
  import SeriesList from '../../lib/SeriesList.svelte';
  import ReaderPaths from './ReaderPaths.svelte';
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/publications.md?raw';
  import citations from '../../content/publication-citations.md?raw';
  import journal from '../../content/journal-article.md?raw';
  import living from '../../content/living-guides.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { release, source } = $derived(data);
</script>

<ReadingPage context="site" {markdown} />

<article>
  <div class="label">Archived release</div>
  <h2>{release.title}: {release.subtitle}</h2>
  <div class="release">
    <strong>{release.creator}</strong>
    <span>Manifest date <time datetime={release.date}>{release.date}</time></span>
    <span>{release.license}</span>
    <strong>{release.version}</strong>
    <ReleaseLinks github={release.github} zenodo={release.zenodo} />
    <span>Platform DOI <a href={release.zenodo}>{release.doi}</a></span>
  </div>
  <div class="files">
    <a href="{source}/blob/{release.version}/platform-manifest.json">Release manifest</a>
    <a href="{source}/blob/{release.version}/platform-overview.md">Platform overview</a>
    <a href="{source}/blob/{release.version}/the-inevitable-text.md">The Inevitable Text (archived)</a>
  </div>
</article>

<div class="catalog">
  <section id="series" aria-labelledby="series-heading">
    <h2 id="series-heading">Series</h2>
    <SeriesList items={release.series} />
  </section>
  <aside>
    {@html marked.parse(citations, { async: false })}
    {@html marked.parse(journal, { async: false })}
  </aside>
</div>

<div class="discovery">
  <section>
    {@html marked.parse(living, { async: false })}
    <ul>
      {#each guides as guide}
        <li><a href="/publications/{guide.slug}/">{guide.title}</a></li>
      {/each}
    </ul>
    <a href={source}>Public source on GitHub</a>
  </section>
  <ReaderPaths paths={data.paths} />
  <section>
    <h2>Topics</h2>
    <ul>
      {#each data.topics as topic}
        <li><a href="/publications/topics/{topic.slug}/">{topic.title}</a></li>
      {/each}
    </ul>
    <a href="/analyzer/">Formal SignWriting Analyzer</a>
  </section>
</div>

<style>
  :global(main):has(.catalog) { max-width: none; }
  :global(main:has(.catalog) > p) { max-width: 48rem; }
  article {
    padding: 1.5rem 0;
    margin: 1.75rem 0;
    border: solid var(--line);
    border-width: 1px 0;
  }
  .label { margin-bottom: .5rem; }
  .release, .files {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .5rem 1.5rem;
    font-size: .875rem;
    margin-top: .875rem;
  }
  .release { color: #43506a; }
  strong { color: var(--ink); }
  .catalog, .discovery { display: grid; gap: 2rem 5%; align-items: start; }
  #series, .discovery :global(section) { margin: 0; }
  aside, .discovery { font-size: .9375rem; }
  aside { background: var(--tint); padding: clamp(1.25rem, 2.5vw, 2rem); }
  aside :global(h2), .discovery :global(h2) { font-size: 1.625rem; }
  aside :global(h2 + p) { margin-top: .75rem; }
  aside :global(h2:not(:first-child)) {
    margin-top: 1.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--line);
  }
  aside :global(p:last-child) { margin-bottom: 0; }
  .discovery { margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--line); }
  .discovery :global(ul) { list-style: none; padding: 0; }
  .discovery :global(li) { margin-block: .625rem; }

  @media (width > 55rem) {
    .catalog { grid-template-columns: 63% 1fr; }
    .discovery { grid-template-columns: 1.3fr 1fr 1fr; }
  }
</style>
