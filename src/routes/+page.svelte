<script lang="ts">
  import { marked } from 'marked';
  import { guides } from '../lib/guides';
  import CurrentWork from '../lib/CurrentWork.svelte';
  import HomeOpening from './HomeOpening.svelte';
  import ResearchDirectory from './ResearchDirectory.svelte';
  import ToolLinks from '../lib/ToolLinks.svelte';
  import software from '../content/home-software.md?raw';
  import evidence from '../content/home-evidence.md?raw';
  import support from '../content/home-support.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <script src="/legacy-links.js"
    data-series={JSON.stringify(data.series)}
    data-legacy-destinations={JSON.stringify(data.legacyDestinations)}
    data-aliases={JSON.stringify(data.entryAliases)}
    data-guides={guides.map(guide => guide.slug).join(' ')}></script>
</svelte:head>

<HomeOpening signs={data.heroSigns} />
<div class="directory">
  <CurrentWork />
  <ResearchDirectory release={data.release} />
</div>
<section id="infrastructure" aria-labelledby="software">
  <h2 id="software">Software and Infrastructure</h2>
  {@html marked.parse(software, { async: false })}
  <nav aria-label="Interactive tools">
    <strong class="label">Tools</strong>
    <ToolLinks />
  </nav>
</section>
<section aria-labelledby="international">
  <h2 id="international">International Use and Research</h2>
  {@html marked.parse(evidence, { async: false })}
</section>
<section id="institutional-stewardship" aria-labelledby="support">
  <h2 id="support">Stewardship and Support</h2>
  {@html marked.parse(support, { async: false })}
</section>

<style>
  :global(main):has(.directory) { max-width: none; padding-bottom: 0; }
  .directory :global(h2), h2 {
    font: 510 clamp(1.75rem, 2.6vw, 2.5rem)/1.05 var(--serif);
    letter-spacing: -.04em;
    text-wrap: balance;
  }

  @media (width > 53.125rem) {
    .directory {
      display: grid;
      grid-template-columns: 37% 1fr;
      column-gap: 4%;
    }
  }

  @media (min-width: 65rem) {
    .directory { grid-template-columns: 32% 1fr; column-gap: 5%; }
  }

  section {
    margin: 0;
    padding-block: 2.5rem;
    border-top: 1px solid var(--line);
    font-size: .9375rem;
  }

  section :global(ul) {
    display: grid;
    gap: 1.375rem;
    list-style: none;
    padding: 0;
    margin: 1.5rem 0 0;
  }

  section :global(h3) { margin: 0; font: 660 1.125rem/1.35 var(--sans); letter-spacing: -.025em; }
  section :global(p) { margin: .75em 0 0; }
  section :global(a) { font-weight: 550; }
  nav {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .625rem 1.5rem;
    margin-top: 1.875rem;
    padding: 1rem 1.375rem;
    background: var(--tint);
  }

  @media (width > 53.125rem) {
    section :global(ul) { grid-template-columns: repeat(3, 1fr); }
  }

  @media (width > 40rem) {
    #institutional-stewardship :global(ul) { grid-template-columns: 1.6fr 1fr; }
  }

  @media (min-width: 65rem) {
    section { display: grid; grid-template-columns: 26% 1fr; column-gap: 5%; }
    section :global(ul) { margin: 0; }
  }

  @media (max-width: 53.125rem) {
    nav { display: grid; }
    section { padding-block: 1.875rem; }
  }
</style>
