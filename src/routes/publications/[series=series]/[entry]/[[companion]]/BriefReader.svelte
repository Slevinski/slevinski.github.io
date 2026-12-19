<script lang="ts">
  import { marked } from 'marked';
  import readingPath from '../../../../../content/brief-reading-path.md?raw';
  import type { Snippet } from 'svelte';
  import type { PageData } from './$types';

  let { data, related, breadcrumbs }: { data: PageData; related: Snippet; breadcrumbs: Snippet } = $props();
  const { entry, document } = $derived(data);
</script>

{#snippet contents()}
  <ol>
    {#each document.sections as section}
      <li><a href="#{section.id}">{section.label}</a></li>
    {/each}
  </ol>
{/snippet}

<div class="context">{@render breadcrumbs()}</div>
<article class="guide brief" id="primary">
  <h1 id={document.titleId}>{document.title}</h1>
  <section aria-label="Citation" class="citation">
    <div><strong>{data.creator}</strong> <span>{entry.designation} · {data.version}</span></div>
    <div>{entry.level} <a href="https://doi.org/{entry.doi}">{entry.doi}</a></div>
    <div><a href={entry.source}>GitHub source <span aria-hidden="true">↗</span></a> {data.license}</div>
  </section>
  <div class="reader">
    <aside>
      <nav aria-label="Sections">
        <div class="index">
          <div class="label">In this brief</div>
          {@render contents()}
        </div>
        <details>
          <summary>In this brief</summary>
          {@render contents()}
        </details>
      </nav>
      <nav aria-label="Documents">{@render related()}</nav>
    </aside>
    <div>
      <div class="text">{@html document.html}</div>
      <nav class="next" aria-label="Continue reading">
        <span>{@html marked.parseInline(readingPath.trim(), { async: false })} <span aria-hidden="true">→</span></span>
        <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
      </nav>
    </div>
  </div>
</article>

<style>
  :global(main):has(.brief) { max-width: none; }
  .brief h1 { margin-bottom: 0; }
  .citation, .citation div, .next {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .375rem .75rem;
  }
  .next, .citation { justify-content: space-between; }
  .next {
    margin-top: 2.5rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--line);
    font: 550 .875rem/1.5 var(--sans);
    color: var(--accent);
  }
  .citation {
    margin: 0;
    padding-block: 1.125rem;
    border-bottom: 1px solid var(--line);
    color: #43506a;
    font: 430 .875rem/1.5 var(--sans);
  }
  .citation strong { color: var(--ink); font-weight: 650; }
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
  li { padding: .3125rem 0 .3125rem .25rem; }
  li::marker { color: var(--accent); font: .75rem monospace; }
  li a { color: inherit; text-decoration: none; }
  li a:hover { color: var(--accent); text-decoration: underline; }
  aside nav + nav { border-top: 1px solid var(--line); padding-top: 1rem; }
  details { display: none; }

  .text { font: 410 clamp(1.125rem, 1.55vw, 1.25rem)/1.62 var(--serif); }
  .text :global(p) { margin: .75em 0 0; }
  .text :global(p:first-child) {
    margin: 0 0 1.25rem;
    font-size: clamp(1.625rem, 2.55vw, 2.25rem);
    line-height: 1.18;
    letter-spacing: -.03em;
    text-wrap: balance;
  }
  .text :global(p:first-child strong) { font-weight: 550; }
  .text :global(p:has(+ h2:first-of-type)) {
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
  .text :global(ul) { padding-left: 1.2em; margin-block: .65em; }
  .text :global(li) { margin-block: .28em; padding-left: .25em; }
  .text :global(li::marker) { color: var(--accent); }
  .text :global(code) { font-size: .86em; }

  @media (max-width: 55rem) {
    .citation { font-size: .8125rem; padding-block: .875rem; }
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
    .index { display: none; }
    details { display: block; }
    summary { color: var(--accent); font-weight: 600; cursor: pointer; }
    ol { margin-bottom: 0; }
  }
  @media print {
    aside, .next { display: none; }
    .reader { display: block; }
    .text { font-size: 12pt; }
  }
</style>
