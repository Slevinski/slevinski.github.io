<script lang="ts">
  import ReadingHead from '../../../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, position } = $derived(data);
  const slide = $derived(entry.slides[position - 1]);
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
  const href = (n: number) => base + 'presentation/' + n + '/';
  const label = $derived(data.view === 'graph' ? 'Graph · ' + data.node.title + ' · ' + data.key
    : (data.view === 'links' ? 'Links · Slide ' : 'Slide ') + position);
  const summary = $derived(slide?.summary || entry.synopsis || entry.summary);
</script>

<ReadingHead title={`${entry.title} · ${label} · ${data.series}`}
  preview={`${entry.title} · ${label} · ${summary}`} />

<nav aria-label="Publication">
  <a href="/publications/{data.slug}/">{data.series}</a> · <a href={base}>Primary</a>
  · <a href={href(position)} aria-current={data.view === 'presentation' ? 'page' : undefined}>Presentation</a>
  {#if entry.graph}
    · <a href={base + 'graph/' + position + '/'} aria-current={data.view === 'graph' ? 'page' : undefined}>Graph</a>
  {/if}
  {#if entry.links.length}
    · <a href={base + 'links/' + position + '/'} aria-current={data.view === 'links' ? 'page' : undefined}>Links</a>
  {/if}
</nav>
<h1>{entry.title}</h1>
{#if data.view !== 'presentation'}
  <p><a href={href(position)}>Slide {position} · {slide?.title ?? entry.title}</a></p>
{/if}
{#if data.view === 'graph'}
  {@const node = data.node}
  {@const nodes = data.graph.nodes}
  <nav aria-label="Graph nodes">
    {#each nodes as item}
      <a href={base + 'graph/' + item.key + '/'} aria-current={item === node ? 'true' : undefined}>{item.title}</a>
    {/each}
  </nav>
  <article>
    {#if node.kind}<div class="label">{node.kind}</div>{/if}
    <h2>{node.title}</h2>
    {#if node.summary}<p>{node.summary}</p>{/if}
    {#if node.position}<a href={href(node.position)}>Open slide {node.position}</a>{/if}
    {#each node.actions ?? [] as action}
      {@const target = nodes.find(item => item.id === action.target_node)}
      {#if target}
        <p><a href={base + 'graph/' + target.key + '/'}>{action.label}</a> {action.effect ?? ''}</p>
      {/if}
    {/each}
  </article>
{:else if data.view === 'links'}
  <article>
    <h2>Links</h2>
    <ul>
      {#each data.links as link}
        <li><a href={link.href}>{link.label}</a>
          {#if link.description}<p>{link.description}</p>{/if}
        </li>
      {/each}
    </ul>
  </article>
{:else}
  <nav aria-label="Slides">
    {#if position > 0}<a href={href(position - 1)}>Previous</a>{/if}
    {#each [entry, ...entry.slides] as item, n}
      <a href={href(n)} title={item.title} aria-current={n === position ? 'step' : undefined}>{n}</a>
    {/each}
    {#if position < entry.slides.length}<a href={href(position + 1)}>Next</a>{/if}
  </nav>
  <article>
    <div class="label">Slide {position}</div>
    <h2>{slide ? slide.title : entry.subtitle}</h2>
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
  </article>
  <p><a href={href(position)}>Share slide</a></p>
{/if}

<style>
  h1 { margin: 1rem 0; font-size: clamp(1.8rem, 5vw, 3rem); }
  nav:not([aria-label="Publication"]) { display: flex; gap: .3rem; flex-wrap: wrap; }
  nav:not([aria-label="Publication"]) a { padding: .4rem .65rem; }
  [aria-current] { background: #086762; color: white; }
  article { margin-top: 1.5rem; }
  img { max-width: 100%; height: auto; }
  figure { margin: 1rem 0; overflow-x: auto; }
  figure :global(svg) { display: block; margin: auto; }
  summary { cursor: pointer; color: #086762; font-weight: bold; }
  details p { white-space: pre-line; }
</style>
