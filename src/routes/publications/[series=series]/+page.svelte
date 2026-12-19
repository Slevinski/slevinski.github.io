<script lang="ts">
  import { marked } from 'marked';
  import CitationStrip from '../../../lib/CitationStrip.svelte';
  import ReadingHead from '../../../lib/ReadingHead.svelte';
  import guidance from '../../../content/series-reading.md?raw';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<ReadingHead title={`${data.title} · Steve Slevinski`} preview={data.introduction} />

<nav class="context" aria-label="Publication">
  <a href="/publications/">Publications</a> / <a href="/publications/#series">Series</a>
</nav>
<h1>{data.title}</h1>
<CitationStrip creator={data.creator} designation="Series" version={data.version}
  source={data.source} sourceLabel="Series source on GitHub" license={data.license}>
  Series DOI <a href="https://doi.org/{data.doi}">{data.doi}</a>
</CitationStrip>

<div class="intro">
  <div>
    <p>{data.introduction}</p>
    <details>
      <summary>Series description</summary>
      <p>{data.description}</p>
    </details>
  </div>
  <aside>
    {@html marked.parse(guidance, { async: false })}
    <a href="{data.source}/blob/main/publishing.md">Current citation register</a>
  </aside>
</div>

<ol data-series={data.slug}>
  {#each data.entries as entry}
    <li value={entry.number}>
      <div class="work">
        <div>
          <h2><a href="/publications/{data.slug}/{entry.slug}/">{entry.title}</a></h2>
          <div class="details">
            {#if entry.label !== entry.title}{entry.label} · {/if}
            {entry.level}
            {#if entry.level === 'Artifact DOI'}
              <a href="https://doi.org/{entry.doi}">{entry.doi}</a>
            {/if}
          </div>
        </div>
        <p>{entry.summary}</p>
      </div>
    </li>
  {/each}
</ol>

<style>
  :global(main):has(ol[data-series]) { max-width: none; }
  .context + h1 { margin-bottom: 0; text-wrap: balance; }
  .intro { margin-block: 1.75rem; align-items: center; }
  p { margin: 0; }
  .intro > div > p { font: 420 clamp(1.125rem, 1.65vw, 1.375rem)/1.5 var(--serif); }
  details { margin-top: .75rem; font-size: .9375rem; }
  summary { cursor: pointer; color: var(--accent); font-weight: 550; }
  details p { margin-top: .5rem; }
  aside { padding: 1.25rem; background: var(--tint); font-size: .875rem; }
  aside :global(p) { margin: 0 0 .5rem; }
  ol { padding: 0; list-style: decimal-leading-zero; border-top: 2px solid var(--ink); }
  li { margin-left: 2rem; padding: 1.375rem 0 1.375rem .5rem; border-bottom: 1px solid var(--line); }
  li::marker { color: var(--accent); font: 600 .875rem monospace; }
  h2 { font: 560 1.375rem/1.2 var(--serif); letter-spacing: -.02em; }
  h2 a { text-decoration: none; }
  h2 a:hover, h2 a:focus-visible { text-decoration: underline; }
  .details { color: #43506a; font-size: .8125rem; margin-top: .5rem; }
  li p { font-size: .9375rem; }

  @media (width > 55rem) {
    .intro { display: grid; grid-template-columns: 1fr 32%; gap: 5%; }
    .work { display: grid; grid-template-columns: 42% 1fr; gap: 5%; }
  }
  @media (max-width: 55rem) {
    aside { margin-top: 1rem; }
    li p { margin-top: .625rem; }
  }
</style>
