<script lang="ts">
  import guidance from '../content/reader-guidance.json';
  import type { Snippet } from 'svelte';
  import type { renderDocument } from './server/document';

  let { document, id, indexLabel, citationKind, citationStrip, related, next }: {
    document: Awaited<ReturnType<typeof renderDocument>>;
    id?: 'primary' | 'companion';
    indexLabel: string;
    citationKind: keyof typeof guidance;
    citationStrip: Snippet;
    related: Snippet;
    next?: Snippet;
  } = $props();
  const numberedHeadings = $derived(document.sections.some(section => /^(?:[A-Z]+|\d+)\.\s/.test(section.label)));
</script>

{#snippet contents()}
  <ol class:numberedHeadings>
    {#each document.sections as section}
      <li><a href="#{section.id}">{section.label}</a></li>
    {/each}
  </ol>
{/snippet}

{#if !document.titleId}<h1 class="title">{document.title}</h1>{/if}
<article class="guide publication" {id}>
  {#if document.titleId}<h1 class="title" id={document.titleId}>{document.title}</h1>{/if}
  <div data-search-exclude>{@render citationStrip()}</div>
  <div class="reader">
    <aside>
      {#if document.sections.length}
        <nav class="sections" aria-label="Sections">
          <div class="index">
            <div class="label">{indexLabel}</div>
            {@render contents()}
          </div>
          <details>
            <summary>{indexLabel}</summary>
            {@render contents()}
          </details>
        </nav>
      {/if}
      <nav class="related" aria-label="Documents">{@render related()}</nav>
    </aside>
    <div>
      <div class="text">{@html document.html}</div>
      <div class="guidance" data-search-exclude>
        <strong>How to cite</strong>
        <p>{guidance[citationKind]}</p>
      </div>
      <nav class="next" aria-label="Continue reading">
        {@render next?.()}
        <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
      </nav>
    </div>
  </div>
</article>

<style>
  :global(main):has(.publication) { max-width: none; }
  h1.title { margin-bottom: 0; text-wrap: balance; }
  .guidance {
    margin-top: 2.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--line);
    font: 420 .9375rem/1.6 var(--sans);
    color: #43506a;
  }
  .guidance p { margin: .25rem 0 0; }
  .next {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .375rem .75rem;
    justify-content: space-between;
    margin-top: 1.25rem;
    font: 550 .875rem/1.5 var(--sans);
    color: var(--accent);
  }
  .reader {
    display: grid;
    grid-template-columns: 26% minmax(0, 43.125rem);
    column-gap: 7%;
    align-items: start;
    padding-top: 2.375rem;
  }
  aside {
    position: sticky;
    top: 1rem;
    max-height: calc(100vh - 2rem);
    box-sizing: border-box;
    overflow: auto;
    padding: 1.5rem;
    background: var(--tint);
    font: 480 .875rem/1.45 var(--sans);
  }
  .label { font-size: .75rem; }
  ol { margin: .875rem 0; padding-left: 1.75em; list-style: decimal-leading-zero; }
  .numberedHeadings { list-style: none; padding-left: 0; }
  li { padding: .3125rem 0 .3125rem .25rem; }
  li::marker { color: var(--accent); font: .75rem monospace; }
  li a { color: inherit; text-decoration: none; }
  li a:hover { color: var(--accent); text-decoration: underline; }
  .related { display: grid; gap: .625rem; }
  @media (width > 55rem) and (height > 36rem) {
    aside { display: flex; flex-direction: column; }
    .sections { overflow-y: auto; padding-inline: .375rem; margin-inline: -.375rem; }
    .related { flex: none; }
  }
  aside nav + nav { border-top: 1px solid var(--line); padding-top: 1rem; }
  details { display: none; }

  .text { font: 410 clamp(1.125rem, 1.55vw, 1.25rem)/1.62 var(--serif); }
  .text :global(p) { margin: .75em 0 0; }
  .text > :global(p:first-child:has(> :is(strong, em):first-child)) {
    margin: 0 0 1.25rem;
    font-size: clamp(1.625rem, 2.55vw, 2.25rem);
    line-height: 1.18;
    letter-spacing: -.03em;
    text-wrap: balance;
  }
  .text > :global(p:first-child strong) { font-weight: 550; }
  .text > :global(p:not(:first-child):has(+ h2:first-of-type)) {
    padding-left: 1rem;
    margin-top: 1.375rem;
    border-left: 3px solid var(--line);
    color: #43506a;
    font: 420 .9375rem/1.6 var(--sans);
  }
  .text :global(h2) {
    border-top: 1px solid var(--line);
    margin-top: 2.25rem;
    padding-top: 2rem;
    font-size: clamp(1.625rem, 2.35vw, 2rem);
    line-height: 1.15;
    font-weight: 510;
    text-wrap: balance;
    letter-spacing: -.025em;
    scroll-margin-top: .75rem;
  }
  .text > :global(h2:first-child) { margin-top: 0; border-top: none; padding-top: 0; }
  .text :global(ul) { padding-left: 1.2em; margin-block: .65em; }
  .text :global(li) { margin-block: .28em; padding-left: .25em; }
  .text :global(li::marker) { color: var(--accent); }
  .text :global(table) { margin-block: 1rem; font-family: var(--sans); }
  .text :global(th) { background: var(--tint); }
  @media screen {
    .text :global(figure) { margin: 1rem 0; }
    .text :global(figure), .text :global(table), .text :global(p:has(svg, math)) { overflow-x: auto; }
    .text :global(table) { display: block; }
    .text :global(th) { min-width: 8rem; }
  }
  .text :global(pre) { padding: 1rem; background: var(--tint); line-height: 1.4; }
  .text :global(code) { font-size: .86em; }

  @media (max-width: 55rem) {
    .reader { display: block; max-width: 43.125rem; margin-inline: auto; padding-top: 1rem; }
    aside {
      position: static;
      max-height: none;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: .5rem;
      margin-bottom: 1.5rem;
      padding: .875rem 1rem;
    }
    aside nav + nav { padding: 0; border: none; }
    .related { display: flex; flex-wrap: wrap; gap: .5rem 1rem; }
    .index { display: none; }
    details { display: block; }
    summary { color: var(--accent); font-weight: 600; cursor: pointer; }
    ol { margin-bottom: 0; }
  }
  @media print {
    aside, .next { display: none; }
    .reader { display: block; }
    .text { font-size: 12pt; }
    .text :global(table) { overflow-wrap: anywhere; }
    .text :global(pre) { white-space: pre-wrap; }
  }
</style>
