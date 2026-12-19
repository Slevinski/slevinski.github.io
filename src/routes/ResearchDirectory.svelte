<script lang="ts">
  import SeriesList from '../lib/SeriesList.svelte';
  import ReleaseLinks from '../lib/ReleaseLinks.svelte';
  import { marked } from 'marked';
  import brief from '../content/home-brief.md?raw';
  import introduction from '../content/home-publications.md?raw';
  import type { PageData } from './$types';

  let { release }: { release: PageData['release'] } = $props();
</script>

<section id="research" aria-labelledby="platform">
  <h2 id="platform">{release.title}</h2>
  {@html marked.parse(introduction, { async: false })}
  <div class="sources">
    <div>
      <strong>Complete release {release.version}</strong>
      <ReleaseLinks github={release.github} zenodo={release.zenodo} />
    </div>
    <span>{@html marked.parseInline(brief.trim(), { async: false })}</span>
  </div>
  <SeriesList items={release.series} />
</section>

<style>
  section { margin: 0; padding-block: 2.5rem; }
  section > :global(p) { margin: .75rem 0; }
  .sources {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    font-size: .875rem;
  }

  strong { display: block; margin-bottom: .25rem; }
  .sources :global(a) { font-weight: 550; }

  @media (width < 65rem) {
    .sources { display: grid; justify-content: start; }
  }

  @media (max-width: 40rem) {
    section { padding-block: 1.875rem; }
  }
</style>
