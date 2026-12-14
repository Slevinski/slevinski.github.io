<script lang="ts">
  import { marked } from 'marked';
  import { guides } from '../lib/guides';
  import Infrastructure from '../lib/Infrastructure.svelte';
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
  import story from '../content/home-story.md?raw';
  import publications from '../content/home-publications.md?raw';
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

<div class="welcome">
  <div class="intro">
    <img src="/steve-slevinski.jpg" width="460" height="460" alt="Steve Slevinski" />
    <ReadingPage {markdown} titleSuffix="Sutton SignWriting" />
  </div>
  <div class="signs" role="group" aria-label="American Sign Language in Sutton SignWriting">
    {#each data.heroSigns as sign}
      <figure>
        <div aria-hidden="true">{@html sign.svg}</div>
        <figcaption class="label">{sign.caption}</figcaption>
      </figure>
    {/each}
  </div>
  <div class="story">
    {@html marked.parse(story, { async: false })}
  </div>
</div>
<Infrastructure featured />
<div class="more">
  {#each [publications, support] as introduction}
    <section>
      {@html marked.parse(introduction, { async: false })}
    </section>
  {/each}
</div>

<style>
  :global(main):has(.welcome) {
    max-width: none;
    padding-block: clamp(1.5rem, 5vw, 4rem);
  }

  .welcome {
    padding-bottom: 2.25rem;
    border-bottom: 1px solid #b8c6bd;
  }

  .signs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    margin-top: 1rem;
    padding: 1.25rem 0;
    background: #edf3ed;
  }

  figure {
    margin: 0;
    text-align: center;
  }

  figure + figure { border-left: 1px solid #b8c6bd; }

  figure div {
    display: grid;
    place-items: center;
    height: 6.5rem;
    margin-bottom: .8rem;
  }

  figure :global(svg) {
    scale: 1.5;
  }

  .intro {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 1rem;
  }

  .intro img {
    width: clamp(4.5rem, 10vw, 7rem);
    height: auto;
    border-radius: 50%;
  }

  .intro :global(h1) {
    font-size: clamp(2.1rem, 5vw, 4rem);
  }

  .intro :global(p) {
    grid-column: 1 / -1;
    margin: 0;
    font-size: clamp(1.1rem, 1.8vw, 1.35rem);
  }

  .story :global(p:last-child) {
    display: flex;
    flex-wrap: wrap;
    gap: .75rem;
    margin-bottom: 0;
  }

  .story :global(a) {
    padding: .65rem 1rem;
    border: 1px solid #086762;
    border-radius: .35rem;
    text-align: center;
    text-decoration: none;
    font-weight: 600;
  }

  .story :global(a:first-child) {
    background: #086762;
    color: white;
  }

  .story :global(a:hover), .story :global(a:focus-visible) {
    text-decoration: underline;
  }

  @media (max-width: 30rem) {
    .story :global(a) {
      flex-grow: 1;
      padding-inline: .4rem;
      font-size: .95rem;
    }
  }

  @media (min-width: 48rem) {
    figure div { height: 9rem; }
    figure :global(svg) { scale: 2; }

    .more {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3rem;
    }
  }

  @media (min-width: 60rem) {
    .welcome {
      display: grid;
      grid-template-columns: 3fr 2fr;
      column-gap: 3rem;
    }

    .signs {
      grid-area: 1 / 2 / 3;
      margin: 0;
    }
  }
</style>
