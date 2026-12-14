<script lang="ts">
  import ReadingHead from '../../../../../../lib/ReadingHead.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const { entry, position } = $derived(data);
  const slide = $derived(entry.slides[position - 1]);
  const base = $derived(`/publications/${data.slug}/${entry.slug}/`);
  const href = (n: number) => base + 'presentation/' + n + '/';
  const summary = $derived(slide?.summary || entry.synopsis || entry.summary);
</script>

<ReadingHead title={`${entry.title} · Slide ${position} · ${data.series}`}
  preview={`${entry.title} · Slide ${position} · ${summary}`} />

<nav aria-label="Publication">
  <a href="/publications/{data.slug}/">{data.series}</a> · <a href={base}>Primary</a>
</nav>
<h1>{entry.title}</h1>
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

<style>
  h1 { margin: 1rem 0; font-size: clamp(1.8rem, 5vw, 3rem); }
  nav[aria-label="Slides"] { display: flex; gap: .3rem; flex-wrap: wrap; }
  nav[aria-label="Slides"] a { padding: .4rem .65rem; }
  [aria-current] { background: #086762; color: white; }
  article { margin-top: 1.5rem; }
  img { max-width: 100%; height: auto; }
  figure { margin: 1rem 0; overflow-x: auto; }
  figure :global(svg) { display: block; margin: auto; }
  summary { cursor: pointer; color: #086762; font-weight: bold; }
  details p { white-space: pre-line; }
</style>
