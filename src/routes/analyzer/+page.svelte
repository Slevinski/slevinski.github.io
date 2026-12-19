<script lang="ts">
  import { onMount } from 'svelte';
  import { fonts } from '../../lib/iswa/fonts';
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/analyzer.md?raw';
  import { analyze } from './analysis';

  const example = 'M500x500S10000480x480';
  let input = $state(example);
  let source = $state('text');
  function restore() {
    const match = /^#(fsw|swu|text)\/(.*)$/.exec(location.hash);
    source = match?.[1] ?? 'text';
    const raw = match?.[2] ?? example;
    try { input = decodeURIComponent(raw); } catch { input = raw; }
  }
  let mounted = $state(false);
  onMount(() => {
    restore();
    mounted = true;
  });

  let result = $derived(analyze(input));
  const renderer = fonts?.then(({ fsw }) => fsw);
</script>

<svelte:window onhashchange={restore} />
<div class="context">Tools / <a href="/alphabet/">ISWA 2010</a></div>
<ReadingPage {markdown} />
<label>Input
  <textarea name="input" rows="3" bind:value={input} oninput={() => source = 'text'} spellcheck="false"></textarea>
</label>
<label>Link argument
  <select name="source" bind:value={source}>
    <option value="text">text</option>
    <option value="fsw">fsw</option>
    <option value="swu">swu</option>
  </select>
</label>
{#if mounted}
  <a href={'/analyzer/#' + source + '/' + encodeURIComponent(input)}>Share analysis</a>
{/if}
{#if result}
  <p role="status">{result.encoding} {result.kind}</p>
  {#await renderer then font}
    {#if font}
      <div class="rendering">
        {#each result.units as unit}
          {#if unit.geometry}
            {@html unit.kind === 'sign' ? font.signSvg(unit.geometry) : font.symbolSvg(unit.geometry)}
          {:else}
            <span>No spatial symbols to render.</span>
          {/if}
        {/each}
      </div>
    {/if}
  {/await}
  <p>Equivalent {result.target}</p>
  <pre aria-label={'Equivalent ' + result.target}>{result.equivalent}</pre>
{:else}
  <p role="status">Unrecognized input</p>
{/if}

<style>
  @font-face {
    font-family: SuttonSignWritingOneD;
    src: url('@sutton-signwriting/font-ttf/font/SuttonSignWritingOneD.ttf');
    unicode-range: U+1D800-1D9FF, U+40001-4FFFF;
  }
  textarea, pre { font: 1.2rem/1.6 SuttonSignWritingOneD, monospace; }
  textarea, pre, .rendering {
    box-sizing: border-box;
    width: 100%;
    padding: 1rem;
    background: white;
    border: 1px solid var(--line);
    border-radius: .25rem;
  }
  textarea { display: block; margin: .4rem 0 1rem; resize: vertical; }
  select { margin-right: 1rem; font: inherit; }
  pre { white-space: pre-wrap; }
  .rendering { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
  .rendering :global(svg) { max-width: 100%; height: auto; }
</style>
