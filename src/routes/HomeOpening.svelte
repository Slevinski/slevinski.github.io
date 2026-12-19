<script lang="ts">
  import ReadingPage from '../lib/ReadingPage.svelte';
  import markdown from '../content/home.md?raw';
  import type { PageData } from './$types';

  let { signs }: { signs: PageData['heroSigns'] } = $props();
</script>

<div class="opening">
  <div class="intro">
    <ReadingPage {markdown} />
  </div>
  {#each signs as sign}
    <figure>
      <a href={sign.href} aria-label="Inspect {sign.caption} in the Formal SignWriting Analyzer">
        <span aria-hidden="true">{@html sign.svg}</span>
      </a>
      <figcaption>{sign.caption} <span aria-hidden="true">↗</span></figcaption>
    </figure>
  {/each}
  <div class="legend">SIGN and WRITING in American Sign Language</div>
</div>

<style>
  .opening {
    margin-inline: calc(50% - 50cqw);
    padding: 2.875rem max(var(--gutter), 50cqw - 36.25rem) 1.875rem;
    background: var(--navy);
    color: white;
    text-align: center;
    display: grid;
    grid-template-columns: 1fr 3.8fr 1fr;
    align-items: center;
    gap: 1.875rem 1.5625rem;
  }

  .intro { grid-area: 1 / 2; }
  .intro :global(h1) {
    font-size: clamp(2.875rem, 5.5vw, 4.875rem);
    letter-spacing: -.04em;
    line-height: 1.04;
  }

  .intro :global(p) {
    max-width: 62ch;
    margin: 1.25rem auto 0;
    color: #e2ebfa;
    font: 1.125rem/1.55 var(--sans);
  }

  .intro :global(p:last-child) {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: .75rem 1.5rem;
    margin-top: 1.5rem;
  }

  .intro :global(a) { font: 620 .9375rem/1.57 var(--sans); color: white; }
  .intro :global(a)::after { content: ' ↓' / ''; }
  .intro :global(a:first-child) {
    padding: .75rem 1.1875rem;
    background: #c3e3ff;
    color: var(--navy);
    border-radius: .25rem;
    text-decoration: none;
  }

  .intro :global(a:hover) { text-decoration: underline; }
  .opening :global(:focus-visible) { outline-color: #c3e3ff; }

  figure {
    position: relative;
    margin: 0;
    border: 1px solid #ffffff30;
    padding: 1.5rem 0 1.125rem;
    background:
      linear-gradient(#ffffff12 1px, transparent 1px) center / 20px 20px,
      linear-gradient(90deg, #ffffff12 1px, transparent 1px) center / 20px 20px;
  }

  figure a { display: block; }
  figure a::after { content: ''; position: absolute; inset: 0; }
  figure :global(svg) {
    display: block;
    margin: auto;
    width: auto;
    height: clamp(4.375rem, 9vw, 6.875rem);
    filter: invert(1);
  }

  figcaption {
    margin-top: .8125rem;
    color: #c3e3ff;
    font-size: .6875rem;
    font-weight: 680;
    letter-spacing: .13em;
  }

  figure a:hover + figcaption { text-decoration: underline; }
  .legend {
    grid-column: 1 / -1;
    color: #b8d0eb;
    font: 430 .9375rem/1.3 var(--serif);
  }

  @media (max-width: 53.125rem) {
    .opening { grid-template-columns: 1fr 4fr 1fr; column-gap: 1rem; }
    .intro :global(p) { font-size: 1rem; }
    figure :global(svg) { height: 3.75rem; }
  }

  @media (max-width: 40rem) {
    .opening { grid-template-columns: 1fr 1fr; padding-top: 2rem; gap: 1.625rem; }
    .intro { grid-column: 1 / -1; }
    .intro :global(h1) { font-size: clamp(2.25rem, 10vw, 3.5rem); }
    .intro :global(p) { font-size: 1.0625rem; margin-top: .875rem; }
    .intro :global(p:last-child) { flex-direction: column; gap: 1rem; }
    figure { padding-block: .875rem; }
    figcaption { margin-top: .375rem; }
    .legend { font-size: .875rem; margin-top: -.875rem; }
  }
</style>
