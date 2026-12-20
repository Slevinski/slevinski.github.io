<script lang="ts">
  import { marked } from 'marked';
  import ReadingHead from '../../lib/ReadingHead.svelte';
  import PublicationList from './PublicationList.svelte';

  let { title, introduction, markdown, source, group, items, current }: {
    title: string;
    introduction: string;
    markdown: string;
    source?: string;
    group: 'topics' | 'reader-paths';
    items: readonly { slug: string; title: string }[];
    current: string;
  } = $props();
  const topic = $derived(group === 'topics');
</script>

<ReadingHead title={title + (topic ? ' · Publication Topics' : ' · Reading Paths')} preview={introduction} />
<nav class="context" aria-label="Publication">
  <a href="/publications/">Publications</a> /
  {#if topic}
    <a href="/publications/#topics">Topics</a>
  {:else}
    <a href="/publications/#reading">Reading paths</a>
  {/if}
</nav>
<h1>{title}</h1>

<div class="reading">
  <div>
    <p>{introduction}</p>
    <article class:topic aria-label={title}>
      {#if source}<a href={source}>Living guide on GitHub</a>{/if}
      {@html marked.parse(markdown, { async: false })}
    </article>
    <nav aria-label="Continue reading">
      <a href="/publications/licensing/">Licensing and Reuse</a>
      <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
    </nav>
  </div>
  <aside data-search-exclude>
    <PublicationList {group} {items} {current} />
  </aside>
</div>

<style>
  :global(main):has(.reading) { max-width: none; }
  h1 { text-wrap: balance; }
  .reading {
    display: grid;
    grid-template-columns: minmax(0, 43.125rem) minmax(28%, 1fr);
    align-items: start;
    gap: 7%;
  }
  p { margin: 0; font: 420 clamp(1.125rem, 1.65vw, 1.375rem)/1.5 var(--serif); }
  article {
    border: 0;
    margin-top: 1.5rem;
    padding: 0;
    color: #43506a;
    font-size: .9375rem;
  }
  .topic { font: 410 clamp(1.125rem, 1.55vw, 1.25rem)/1.62 var(--serif); color: inherit; }
  .topic :global(h2) {
    border-top: 1px solid var(--line);
    padding-top: 1.5rem;
    margin-top: 1.75rem;
    font-size: clamp(1.625rem, 2.35vw, 2rem);
    text-wrap: balance;
  }
  .topic :global(ul) { padding-left: 1.25em; }
  .topic :global(li) { margin-block: .625rem; }
  .topic :global(li::marker) { color: var(--accent); }
  article > a { font-size: .875rem; font-weight: 550; }
  article :global(ol) { padding: 0; list-style: decimal-leading-zero; border-top: 2px solid var(--ink); }
  article :global(ol li) {
    font-size: .875rem;
    margin-left: 2rem;
    padding: .875rem 0 .875rem .5rem;
    border-bottom: 1px solid var(--line);
  }
  article :global(ol li::marker) { color: var(--accent); font: 600 .875rem monospace; }
  article :global(ol li a) {
    display: block;
    width: fit-content;
    margin-bottom: .25rem;
    font: 540 1.25rem/1.3 var(--serif);
    letter-spacing: -.02em;
  }
  .reading nav {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem 1rem;
    justify-content: space-between;
    font: 550 .875rem/1.5 var(--sans);
  }
  aside { padding: 1.5rem; background: var(--tint); font-size: .9375rem; }
  aside :global(h2) { font-size: 1.625rem; }
  aside :global(ul) { padding: 0; list-style: none; margin-bottom: 0; }
  aside :global(li + li) { margin-top: .625rem; }
  @media (max-width: 55rem) {
    .reading { display: block; max-width: 43.125rem; margin: auto; }
    aside { margin-top: 1.75rem; }
  }
  @media print {
    aside { display: none; }
    .reading { display: block; }
  }
</style>
