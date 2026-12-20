<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { fsw2swu } from '@sutton-signwriting/core/convert';
  import { fonts } from '../../lib/iswa/fonts';
  import ReadingHead from '../../lib/ReadingHead.svelte';
  import guidance from '../../content/analyzer-guidance.json';
  import markdown from '../../content/analyzer.md?raw';
  import passage from '../../content/analyzer-passage.fsw?raw';
  import Inspection from './Inspection.svelte';
  import { animate } from './animation';
  import { analyze, type SegmentKind } from './analysis';

  const [heading, description] = markdown.trim().split(/\r?\n\r?\n/);
  const title = heading.replace(/^#\s+/, '');
  const segments = passage.trim().split(/\s+/);
  const sign = segments[0];
  const text = segments.join(' ');
  const examples = [
    [guidance.fswSign, sign],
    [guidance.fswText, text],
    [guidance.swuSign, fsw2swu(sign)],
    [guidance.swuText, fsw2swu(text)]
  ];

  const draftKey = 'steveslevinski.formal-analyzer.v1';
  let editor: HTMLTextAreaElement;
  let playback: HTMLPreElement;
  let preview: HTMLDivElement;
  let finish = $state<() => void>();
  let scale = $state(70);
  let selectedIndex = $state(0);
  let mounted = $state(false);
  let previewFailed = $state(false);
  let font = $state.raw<NonNullable<Awaited<typeof fonts>>['fsw']>();
  let draft = $state<'saved' | 'unsaved' | 'restored' | 'unavailable'>();
  let input = $state(sign);
  let explicitSource = $state<string>();
  let result = $derived(analyze(input));
  let hasGeometry = $derived(result?.units.some(unit => unit.geometry));
  let passagePreview = $derived(font && result?.kind === 'passage' ? result : undefined);
  let source = $derived(explicitSource ?? result?.encoding.toLowerCase() ?? 'text');

  function toggleAnimation() {
    if (finish) finish();
    else if (result) finish = animate(input, result, playback, preview, () => finish = undefined);
  }

  function resetSelection() {
    selectedIndex = 0;
    preview.scrollLeft = 0;
  }

  async function inspect(index: number) {
    selectedIndex = index;
    await tick();
    preview.children[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const heading = document.getElementById('breakdown');
    heading?.focus({ preventScroll: true });
    heading?.closest('section')?.scrollIntoView({ block: 'nearest' });
  }

  function edit(value: string, argument?: string) {
    finish?.();
    resetSelection();
    input = value;
    explicitSource = argument;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ input }));
      draft = 'saved';
    } catch {
      draft = 'unsaved';
    }
  }

  function restore() {
    finish?.();
    const match = /^#(fsw|swu|text)\/(.*)$/.exec(location.hash);
    if (mounted && location.hash && !match) return;
    resetSelection();
    draft = undefined;
    explicitSource = match?.[1];
    if (match) {
      // Decode one UTF-8 character at a time so a bad escape cannot hide adjacent text.
      const escapedCharacter = /%[0-7][0-9a-f]|%[c-f][0-9a-f](?:%[89ab][0-9a-f]){1,3}/gi;
      input = match[2].replace(escapedCharacter, bytes => {
        try { return decodeURIComponent(bytes); } catch { return bytes; }
      });
      return;
    }

    input = sign;
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
      if (typeof saved?.input === 'string') {
        input = saved.input;
        draft = 'restored';
      }
    } catch {
      draft = 'unavailable';
    }
  }

  onMount(() => {
    restore();
    mounted = true;
    fonts?.then(({ fsw }) => font = fsw, () => previewFailed = true);
    return () => finish?.();
  });
</script>

<svelte:window onhashchange={restore} onpagehide={() => finish?.()} onbeforeprint={() => finish?.()} />

{#snippet draw(geometry: string | null, kind: SegmentKind)}
  {#if !geometry}
    <span>{guidance.noGeometry}</span>
  {:else if font}
    {@html kind === 'sign' ? font.signSvg(geometry) : font.symbolSvg(geometry)}
  {/if}
{/snippet}

<div class="context">Tools / <a href="/alphabet/">ISWA 2010</a></div>
<ReadingHead title={title + ' · Steve Slevinski'} preview={description} />
<h1>{title}</h1>
<div class="introduction">
  <p>{description}</p>
  <div class="examples" role="group" aria-labelledby="examples" data-search-exclude>
    <span class="label" id="examples">{guidance.examples}</span>
    {#each examples as [name, value]}
      <button disabled={!mounted} aria-pressed={input === value} onclick={() => edit(value)}>{name}</button>
    {/each}
  </div>
</div>

<!-- A visitor's draft or shared link can replace the prerendered example. -->
<div class="analyzer" data-search-exclude>
  <div>
    <div class="bar">
      <h2><label for="input">{guidance.input}</label></h2>
      <button class="plain animate" disabled={!font || !hasGeometry}
        onclick={toggleAnimation}>
        {#if finish}{guidance.finish}{:else}<span aria-hidden="true">▷&nbsp;</span>{guidance.animate}{/if}
      </button>
      <button class="plain" disabled={!mounted} onclick={() => { edit(''); editor.focus(); }}>{guidance.clear}</button>
    </div>
    <div class="editor">
      <textarea id="input" name="input" rows="4" bind:this={editor} disabled={!mounted}
        value={input} onfocus={() => finish?.()} oninput={event => edit(event.currentTarget.value, explicitSource)}
        spellcheck="false" autocapitalize="off" autocorrect="off"></textarea>
      <!-- Keep playback out of the editor's selection and undo history. -->
      <pre bind:this={playback} hidden={!finish} aria-hidden="true"></pre>
    </div>
    <div class="actions">
      <button class="convert" disabled={!mounted || !result} onclick={() => result && edit(result.equivalent)}>
        {result ? guidance.convertTo + ' ' + result.target : guidance.convert}
      </button>
      <label>
        <span>{guidance.argument}</span>
        <select name="source" aria-label={guidance.argument} value={source} disabled={!mounted}
          onchange={event => explicitSource = event.currentTarget.value}>
          <option>fsw</option>
          <option>swu</option>
          <option>text</option>
        </select>
      </label>
      {#if mounted}
        <a href={'/analyzer/#' + source + '/' + encodeURIComponent(input)}>{guidance.share}</a>
      {/if}
    </div>
  </div>

  <div class="output">
    <div class="bar">
      <h2 id="preview">{guidance.preview}</h2>
      {#if passagePreview}
        <div class="scale">
          <button aria-label={guidance.decrease} disabled={scale <= 30} onclick={() => scale -= 10}>−</button>
          <span aria-live="polite">{scale}%</span>
          <button aria-label={guidance.increase} disabled={scale >= 150} onclick={() => scale += 10}>+</button>
        </div>
        <button class="plain print" onclick={() => window.print()}>{guidance.print}</button>
      {:else}
        <span role="status">
          {result ? result.encoding + ' ' + result.kind : input.trim() ? guidance.unknown : guidance.empty}
        </span>
      {/if}
    </div>
    <div bind:this={preview} class="drawing" style:--scale={scale / 100}
      class:passage={passagePreview} role="region" aria-labelledby="preview">
      {#if !result}
        <span>{input.trim() ? guidance.unknownHint : guidance.emptyHint}</span>
      {:else if !font && hasGeometry}
        {#if previewFailed}
          <span role="alert">{guidance.failed}</span>
        {:else}
          <span>{mounted ? guidance.loading : guidance.scripts}</span>
        {/if}
      {:else if result.kind === 'passage'}
        {#each result.units as unit, index}
          <button aria-label={guidance[unit.kind] + ' ' + (index + 1)} aria-pressed={index === selectedIndex}
            class:left={unit.kind === 'sign' && unit.box === 'L'}
            class:right={unit.kind === 'sign' && unit.box === 'R'}
            onclick={() => inspect(index)}>
            {@render draw(unit.geometry, unit.kind)}
          </button>
        {/each}
      {:else}
        {@render draw(result.units[0].geometry, result.units[0].kind)}
      {/if}
    </div>
    {#if passagePreview}
      <p class="instructions"><span role="status">{passagePreview.encoding} {passagePreview.kind}</span> · {guidance.columns}</p>
    {/if}
  </div>

  <div class="equivalent">
    {#if draft}
      <small role={draft === 'unsaved' || draft === 'unavailable' ? 'alert' : undefined}>{guidance[draft]}</small>
    {/if}
    {#if result}
      <strong id="equivalent">{guidance.equivalent} {result.target}</strong>
      <pre aria-labelledby="equivalent">{result.equivalent}</pre>
    {/if}
  </div>
  {#if mounted && result}
    <Inspection {result} {selectedIndex} {draw} useSelected={value => { edit(value); editor.focus(); }} />
    {#if result.kind === 'passage'}
      <section class="segments" aria-labelledby="detected">
        <h2 id="detected">{guidance.detected}</h2>
        <p>{passagePreview ? guidance.inspect : guidance.inspectText}</p>
        <div class="cards">
          {#each result.units as unit, index}
            <button aria-pressed={index === selectedIndex} onclick={() => inspect(index)}>
              <strong>{guidance[unit.kind]} {index + 1}</strong>
              {#if unit.kind !== 'sign' && unit.coord}
                <span>{guidance.coordinate} {unit.coord.join('x')}</span>
              {/if}
              {#if passagePreview}
                <span class="thumbnail" aria-hidden="true">{@render draw(unit.geometry, unit.kind)}</span>
              {/if}
              <span>{result.encoding}</span><code>{unit.raw}</code>
              <span>{result.target}</span><code>{unit.equivalent}</code>
            </button>
          {/each}
        </div>
      </section>
    {/if}
  {/if}
</div>

<style>
  @font-face {
    font-family: SuttonSignWritingOneD;
    src: url('@sutton-signwriting/font-ttf/font/SuttonSignWritingOneD.ttf');
    unicode-range: U+1D800-1D9FF, U+40001-4FFFF;
  }

  :global(main):has(.analyzer) { max-width: none; }
  :global(main:has(.analyzer)) h1 { margin-bottom: 0; }
  .introduction, .bar, .examples, .actions, .actions label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .4rem;
  }
  .introduction {
    justify-content: space-between;
    padding-block: clamp(1rem, 2vw, 1.5rem);
    border-bottom: 1px solid var(--line);
    gap: 1rem;
  }
  .introduction p { margin: 0; max-width: 40rem; flex: 1 1 28rem; }
  .examples .label { margin-right: .5rem; }

  .analyzer {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem 3vw;
    margin-top: 1.5rem;
    font-size: .875rem;
  }
  .bar { justify-content: space-between; min-height: 2.375rem; margin-bottom: .75rem; }
  h2 { font-size: 1.75rem; }
  .bar span, label span, .drawing span { color: #43506a; }
  button, select {
    padding: .55rem .75rem;
    font: 580 .875rem/1.3 var(--sans);
    border-radius: .25rem;
    border: 1px solid #a0b2d1;
    background: white;
    color: var(--accent);
    cursor: pointer;
  }
  button:hover, select:hover, button[aria-pressed=true] {
    border-color: var(--accent);
    background: var(--tint);
  }
  button:disabled, select:disabled { opacity: .6; cursor: default; }
  .animate { margin-left: auto; margin-right: .625rem; }
  .plain { border: none; background: none; padding-inline: 0; }
  .plain:hover { background: none; text-decoration: underline; }
  .actions { gap: .5rem 1rem; margin-top: .75rem; }
  .actions label { font-size: .8125rem; }
  .actions a { margin-left: auto; font-weight: 550; }
  select { padding-inline: .5rem; color: var(--ink); }
  .convert { background: var(--accent); border-color: var(--accent); color: white; }
  .convert:hover { background: var(--navy); }

  textarea, pre {
    font: 1rem/1.55 SuttonSignWritingOneD, monospace;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    color: inherit;
  }
  .editor { position: relative; }
  .editor pre {
    position: absolute;
    inset: 0;
    margin: 0;
    overflow: hidden;
    pointer-events: none;
    background: white;
  }
  textarea { display: block; resize: vertical; min-height: 6rem; }
  textarea, .editor pre {
    box-sizing: border-box;
    width: 100%;
    padding: .875rem;
    border: 1px solid #889dbc;
    border-radius: .2rem;
  }
  small { float: right; margin-left: .5rem; color: #43506a; }
  .equivalent pre { clear: both; margin: .25rem 0 0; font-size: 1.125rem; max-height: 7.5rem; overflow: auto; }

  .output { grid-area: 1 / 2 / 3; display: flex; flex-direction: column; }
  .scale { display: flex; align-items: center; font-variant-numeric: tabular-nums; }
  .scale span { min-width: 3.125rem; text-align: center; }
  .scale button { width: 2.25rem; padding: .375rem 0; font-size: 1.125rem; }
  .instructions { margin: .5rem 0 0; font-size: .8125rem; color: #43506a; }
  .drawing {
    flex: 1;
    display: grid;
    place-items: center;
    min-height: 14rem;
    border: 1px solid var(--line);
    background-color: #f7faff;
    background-image: linear-gradient(#dfe7f5 1px, transparent 1px),
      linear-gradient(90deg, #dfe7f5 1px, transparent 1px);
    background-size: 20px 20px;
    background-position: center;
  }
  .drawing span { padding: .75rem; background: #f7faff; text-align: center; }
  .drawing:not(.passage) :global(svg) { height: 9.25rem; width: auto; max-width: 85%; }
  .passage {
    display: flex;
    flex: none;
    flex-flow: column wrap;
    align-content: start;
    height: clamp(19rem, 45vh, 32rem);
    gap: .5rem 1rem;
    background-image: none;
    padding: 1rem;
    overflow: auto;
    overscroll-behavior-x: contain;
  }
  .passage button {
    flex: none;
    width: max-content;
    padding: .625rem;
    min-width: 2.75rem;
    min-height: 2.75rem;
    max-width: 14rem;
    background: transparent;
    border-color: transparent;
  }
  .passage button.left { margin-right: calc(8rem * var(--scale)); }
  .passage button.right { margin-left: calc(8rem * var(--scale)); }
  .passage button:hover, .passage button[aria-pressed=true] {
    border-color: var(--accent);
    background: #e2ecff;
  }
  .passage :global(svg) {
    display: block;
    zoom: var(--scale);
    max-width: 100%;
    max-height: calc(16rem / var(--scale));
    margin: auto;
  }
  .segments { grid-column: 1 / -1; margin-top: .5rem; }
  .segments p { margin: .5rem 0 1rem; color: #43506a; }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15.75rem), 1fr));
    gap: .75rem;
  }
  .cards button {
    display: flex;
    flex-direction: column;
    gap: .375rem;
    min-width: 0;
    padding: 1rem;
    text-align: left;
    color: var(--ink);
    font: 500 .8125rem/1.4 var(--sans);
  }
  .cards strong { font-size: 1rem; }
  .cards code { width: 100%; font: 1rem/1.5 SuttonSignWritingOneD, monospace; }
  .thumbnail { display: grid; place-items: center; min-height: 7rem; width: 100%; }
  .thumbnail :global(svg) { max-width: 100%; max-height: 7rem; }

  @media (max-width: 64rem) {
    .introduction p { max-width: none; }
    .actions { gap: .5rem; }
    .actions label span { display: none; }
  }

  @media (max-width: 47.5rem) {
    .introduction { gap: .75rem; font-size: .9375rem; }
    .examples { display: grid; width: 100%; grid-template-columns: repeat(4, 1fr); gap: .25rem; }
    .examples .label { grid-column: 1 / -1; font-size: .75rem; }
    .examples button { padding-inline: .125rem; font-size: clamp(.75rem, 3.45vw, .875rem); }
    .analyzer { grid-template-columns: minmax(0, 1fr); margin-top: .875rem; gap: 1rem; }
    .output { grid-area: auto; }
    h2 { font-size: 1.5625rem; }
    .bar { margin-bottom: .375rem; }
    textarea { height: 6.625rem; }
    textarea, .editor pre { padding: .625rem; }
    .actions { margin-top: .625rem; }
    .output .bar { gap: .1875rem; }
    .scale button { width: 2rem; }
    .scale span { min-width: 2.75rem; font-size: .8125rem; }
    .actions, .actions button, select { font-size: .8125rem; }
    .actions button { padding-inline: .5rem; }
    .print { font-size: .8125rem; }
    .drawing { min-height: 10rem; }
    .drawing:not(.passage) :global(svg) { height: 6.625rem; }
  }

  @media print {
    h1, .introduction, .analyzer > :global(*):not(.output), .bar, .instructions { display: none; }
    .analyzer, .output { display: block; margin: 0; }
    .drawing { border: 0; background: white; padding: 0; }
    .passage {
      display: block;
      height: auto;
      overflow: visible;
      column-width: max(8rem, 13rem * var(--scale));
      column-fill: auto;
    }
    .passage button, .passage button:hover, .passage button[aria-pressed=true] {
      display: block;
      break-inside: avoid;
      border: 0;
      outline: 0;
      background: none;
      min-height: 0;
      min-width: 0;
      max-width: 100%;
      margin: auto;
      padding: .625rem 0;
    }
    .passage button.left, .passage button.right {
      position: relative;
      max-width: 60%;
      margin-inline: auto;
    }
    .passage button.left { right: 20%; }
    .passage button.right { left: 20%; }
  }
</style>
