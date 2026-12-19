<script lang="ts">
  import guidance from '../../../../../../content/view-guidance.json';
  import EntryViews from '../../EntryViews.svelte';
  import ReadingHead from '../../../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, position, label } = $derived(data);
  const slide = $derived(entry.slides[position - 1]);
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
  const href = (n: number) => base + 'presentation/' + (n === position ? data.routeKey : n) + '/';
  const summary = $derived(slide?.summary || entry.synopsis || entry.summary);
  const preview = $derived(data.view === 'graph' ? data.node.summary || guidance.graph
    : data.view === 'links' ? data.links.slice(0, 3).map(link => link.label).join(' · ')
    : summary);
</script>

<ReadingHead title={`${label} · ${entry.title} · ${data.series}`}
  preview={`${entry.title} · ${label} · ${preview}`} />

<nav class="context" aria-label="Publication">
  <a href="/publications/">Publications</a> / <a href="/publications/{data.slug}/">{data.series}</a>
  / <a href={base} aria-label="Primary work · {entry.title}">Primary work</a>
</nav>
<h1 class="title">{entry.title}</h1>
<div class="views">
  <nav aria-label="Views">
    <EntryViews {base} {entry} view={data.view} routeKey={data.routeKey}
      graphKey={data.view === 'graph' ? data.key : data.routeKey} />
  </nav>
  <a href={data.entrySource}>GitHub source <span aria-hidden="true">↗</span></a>
</div>
{#snippet slideContext()}
  <a href={href(position)}>Slide {position} · {slide?.title ?? entry.title}</a>
{/snippet}

{#if data.view === 'graph'}
  {@const node = data.node}
  {@const nodes = data.graph.nodes}
  {#snippet index()}
    <nav aria-label="Graph nodes">
      {#each nodes as item}
        <a href={base + 'graph/' + item.routeKey + '/'} aria-current={item === node ? 'true' : undefined}>{item.title}</a>
      {/each}
    </nav>
  {/snippet}
  <div class="reader">
    <aside>
      <div class="index">{@render index()}</div>
      <details>
        <summary>Graph nodes</summary>
        {@render index()}
      </details>
      {@render slideContext()}
    </aside>
    <article>
      {#if node.kind}<div class="label">{node.kind}</div>{/if}
      <h2>{node.title}</h2>
      {#if node.summary}<p>{node.summary}</p>{/if}
      {#if node.position && node.position !== position}
        <p><a href={href(node.position)}>Open slide {node.position}</a></p>
      {/if}
      {#each node.actions ?? [] as action}
        {@const target = nodes.find(item => item.id === action.target_node)}
        {#if target}
          <p><a href={base + 'graph/' + target.routeKey + '/'}>{action.label}</a> {action.effect ?? ''}</p>
        {/if}
      {/each}
      <div class="guidance">{guidance.graph}</div>
    </article>
  </div>
{:else if data.view === 'links'}
  <div class="reader">
    <aside>
      <div class="label">Presentation</div>
      {@render slideContext()}
    </aside>
    <article>
      <h2>Collected links</h2>
      <p>{guidance.links}</p>
      <ul class="resources">
        {#each data.links as link}
          <li><a href={link.href}>{link.label}</a>
            {#if link.description}<p>{link.description}</p>{/if}
          </li>
        {/each}
      </ul>
    </article>
  </div>
{:else}
  <div class="reader">
    <aside>
      <nav aria-label="Slides">
        <div class="steps">
          {#if position > 0}<a href={href(position - 1)}><span aria-hidden="true">←</span> Previous</a>{/if}
          {#if position < entry.slides.length}<a class="next" href={href(position + 1)}>Next <span aria-hidden="true">→</span></a>{/if}
        </div>
        <div class="positions">
          {#each [entry, ...entry.slides] as item, n}
            <a href={href(n)} title={item.title} aria-current={n === position ? 'step' : undefined}>{n === 0 ? 'Cover 0' : n}</a>
          {/each}
        </div>
      </nav>
    </aside>
    <article>
      <div class="label">Slide {position}</div>
      {#if slide || entry.subtitle}<h2>{slide?.title ?? entry.subtitle}</h2>{/if}
      {#if data.image}<img src={data.image.src} alt={data.image.alt} />{/if}
      <p>{summary}</p>
      {#if slide}
        <ul>
          {#each slide.bullets as bullet}<li>{bullet}</li>{/each}
        </ul>
        {#if data.svg}
          <figure aria-label={slide.title + " diagram"}>{@html data.svg}</figure>
        {/if}
        {#if slide.speech || slide.notes}
          <details>
            <summary>Speaker notes</summary>
            {#if slide.speech}<p>{slide.speech}</p>{/if}
            {#if slide.notes}<p>{slide.notes}</p>{/if}
          </details>
        {/if}
      {/if}
      <div class="guidance">
        <a href={href(position)}>Link to slide {position}</a>
        {guidance.presentation}
      </div>
    </article>
  </div>
{/if}

<style>
  :global(main):has(.views) { max-width: none; }
  h1.title { margin-bottom: 0; text-wrap: balance; }
  .views, .views nav { display: flex; align-items: center; gap: .5rem 1rem; flex-wrap: wrap; }
  .views {
    justify-content: space-between;
    padding-block: .875rem;
    border-bottom: 1px solid var(--line);
    font: 500 .875rem/1.5 var(--sans);
  }
  .views :global([aria-current]) { color: var(--ink); font-weight: 700; text-decoration: none; }
  .reader {
    display: grid;
    grid-template-columns: 26% minmax(0, 43.125rem);
    align-items: start;
    gap: 7%;
    padding-top: 2.375rem;
  }
  aside {
    padding: 1.25rem;
    background: var(--tint);
    font: 550 .875rem/1.5 var(--sans);
  }
  aside details { display: none; }
  aside nav[aria-label="Graph nodes"] { display: grid; gap: .75rem; margin-block: .75rem; }
  aside [aria-current="true"] { color: var(--ink); text-decoration: none; font-weight: 700; }
  aside > a { display: block; border-top: 1px solid var(--line); margin-top: 1rem; padding-top: 1rem; }
  .steps, .positions { display: flex; flex-wrap: wrap; gap: .375rem; }
  .next { margin-left: auto; }
  .steps:not(:empty) { margin-bottom: .5rem; }
  .steps a, .positions a {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .375rem;
    min-height: 2.25rem;
  }
  .positions a {
    min-width: 2.25rem;
    background: white;
    text-decoration: none;
    font-variant-numeric: tabular-nums;
  }
  .positions a:first-child { padding-inline: .625rem; }
  .positions a:hover { text-decoration: underline; }
  .positions [aria-current] { color: white; background: var(--accent); }
  article { margin: 0; padding: 0; border: none; font: 410 clamp(1.125rem, 1.55vw, 1.25rem)/1.62 var(--serif); }
  .label { font: 700 .75rem/1.5 var(--sans); margin-bottom: .5rem; }
  h2 { font-size: clamp(1.625rem, 2.55vw, 2.25rem); font-weight: 550; letter-spacing: -.03em; }
  p, ul { margin-block: .75em; }
  ul { padding-left: 1.25em; }
  li { margin-bottom: .25em; }
  li::marker { color: var(--accent); }
  .resources { list-style: none; padding: 0; font: 600 1rem/1.5 var(--sans); }
  .resources li { margin: 0; padding-block: 1rem; border-top: 1px solid var(--line); }
  .resources p { margin: .375rem 0 0; font-weight: 420; }
  img { max-width: 100%; height: auto; margin-top: 1rem; }
  figure { margin: 1.5rem 0; overflow-x: auto; }
  figure :global(svg) { display: block; margin: auto; }
  summary { cursor: pointer; color: var(--accent); font: 600 1rem/1.5 var(--sans); }
  details p { white-space: pre-line; }
  .guidance {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: .25rem 1rem;
    border-top: 1px solid var(--line);
    margin-top: 1.5rem;
    padding-top: 1rem;
    color: #43506a;
    font: 420 .875rem/1.5 var(--sans);
  }
  @media (max-width: 55rem) {
    .reader { display: block; max-width: 43.125rem; margin-inline: auto; padding-top: 1rem; }
    aside { padding: .75rem 1rem; margin-bottom: 1.5rem; }
    aside details { display: block; }
    .index { display: none; }
    aside > a { margin-top: .625rem; padding-top: .625rem; }
    .steps:not(:empty) { margin-bottom: .25rem; }
  }
  @media print {
    .views, aside, .guidance { display: none; }
    .reader { display: block; }
    figure :global(svg) { max-width: 100%; height: auto; }
  }
</style>
