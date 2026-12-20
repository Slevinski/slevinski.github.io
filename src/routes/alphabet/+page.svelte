<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { key2id, key2symid } from '@sutton-signwriting/core/convert';
  import ReadingHead from '../../lib/ReadingHead.svelte';
  import Glyph, { hasGlyph, ready } from '../../lib/iswa/Glyph.svelte';
  import { categories, codePoint, lookup, selection, viewerHash } from '../../lib/iswa/alphabet';
  import markdown from '../../content/iswa-viewer.md?raw';
  import guidance from '../../content/iswa-viewer-guidance.json';
  import Choices from './Choices.svelte';
  import Variants from './Variants.svelte';

  const [heading, preview] = markdown.trim().split(/\r?\n\r?\n/);
  const title = heading.replace(/^#\s+/, '');
  const categoryOptions = categories.map(category => ({
    value: category.id, label: category.label,
    detail: category.groups.flatMap(group => group.bases).length + ' bases'
  }));
  let query = $state('');
  let error = $state('');
  let status = $state<'scripts' | 'loading' | 'failed'>('scripts');
  let font = $state.raw<Awaited<typeof ready>>();
  let matches = $derived(lookup(query).filter(({ symbol, base }) =>
    symbol === base.representative || hasGlyph(font, symbol)
  ));
  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (matches.length === 1) openSymbol(matches[0].symbol);
    else error = matches.length ? guidance.multiple : guidance.miss;
  }

  let hash = $state('');
  function restore() {
    hash = location.hash;
    query = '';
    error = '';
  }
  onMount(() => {
    restore();
    status = 'loading';
    ready?.then(loaded => font = loaded, () => status = 'failed');
  });

  let { section, mode, base, symbol, fill, turn } = $derived(selection(hash));
  let groupOptions = $derived(base.category.groups.map(group => ({
    value: group.key, label: group.label, detail: group.key
  })));

  let rotation = $derived(parseInt(turn, 16));
  let hand = $derived(base.key + fill + '0');
  let illustration = $derived(hand);

  // Reveal the base inside its own panel without moving the entire page on load.
  function reveal(button: HTMLButtonElement) {
    const list = button.parentElement!;
    const observer = new ResizeObserver(() => {
      const top = button.offsetTop;
      if (top < list.scrollTop || top + button.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = top;
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }

  function choose(key: string, display = mode) {
    location.hash = viewerHash(key, display);
    restore();
  }

  function browse(part: string) {
    choose(selection('#' + part).symbol);
  }

  let selected = $state<HTMLElement>();
  async function openSymbol(key: string) {
    choose(key);
    await tick();
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: 'nearest' });
  }

  function identifier(key: string) {
    return mode === 'swu' ? codePoint(key) : key;
  }
</script>

<svelte:window onhashchange={() => { if (hash !== location.hash) restore(); }} />
<ReadingHead title={title + ' · Steve Slevinski'} {preview} />
<h1>{section ? 'ISWA 2010' : title}</h1>
<p class="viewer-intro">{preview}</p>

{#if !font}
  <p role={status === 'failed' ? 'alert' : 'status'}>{guidance[status]}</p>
{:else}
  <div class="controls">
    <form role="search" onsubmit={submit}>
      <label for="lookup">{guidance.lookup}</label>
      <div class="search">
        <input id="lookup" type="search" bind:value={query} placeholder={guidance.example}
          oninput={() => error = ''} />
        <button>{guidance.find}</button>
      </div>
      {#if error}<p role="alert">{error}</p>{/if}
      {#if matches.length}
        <div class="matches">
          {#each matches as match}
            <button type="button" onclick={() => openSymbol(match.symbol)}>
              <Glyph symbol={match.symbol} />
              <span>{match.base.name} · {identifier(match.symbol)}
                <small>{match.base.category.label} · {match.base.group.label}</small>
              </span>
            </button>
          {/each}
        </div>
      {/if}
    </form>
    <label>{guidance.mode}
      <select name="mode" value={mode} onchange={e => choose(symbol, e.currentTarget.value)}>
        <option value="key">{guidance.key}</option>
        <option value="swu">{guidance.swu}</option>
      </select>
    </label>
  </div>

  <div class="viewer">
    <div class="lists">
      <Choices name="category" heading="Categories" options={categoryOptions} selected={base.category.id} {browse} />
      <Choices name="group" heading="Groups" options={groupOptions} selected={base.group.key} {browse} />
    </div>

    <div class="forms">
      <section aria-label="Bases">
        <h2>{base.group.label} · {base.group.bases.length} bases</h2>
        <div class="bases">
          {#each base.group.bases as item (item.key)}
            <button value={item.key} aria-pressed={item.key === base.key}
              {@attach item.key === base.key ? reveal : undefined} onclick={() => openSymbol(item.representative)}>
              <Glyph symbol={item.representative} />
              <span>{item.name} · {identifier(item.representative)}</span>
            </button>
          {/each}
        </div>
      </section>

      <section class="selected" aria-label="Selected symbol" tabindex="-1" bind:this={selected}>
        <h2>{base.name}</h2>
        <div class="preview">
          {#if !hasGlyph(font, symbol)}
            <small>{guidance.unavailable}</small>
          {:else}
            <Glyph {symbol} />
          {/if}
          {#if base.category.id === 'hands' && illustration}
            {#key illustration}
              <img src={'/iswa-hands/bw/' + illustration + '.png'} alt={'Hand reference for ' + base.name}
                onerror={() => illustration = illustration.endsWith('00') ? '' : base.key + '00'}
                style:transform={`rotate(${rotation % 8 * (rotation < 8 ? -45 : 45)}deg) scaleX(${rotation < 8 ? 1 : -1})`} />
            {/key}
          {/if}
        </div>
        {#if illustration && illustration !== hand}
          <small>{guidance.fallback} {base.key}0{turn}</small>
        {/if}
        <div class="codes">
          <strong>{symbol} · {codePoint(symbol)}</strong>
          <span>Fill {fill} · Rotation {turn}</span>
        </div>
        <small>Symbol ID {key2symid(symbol)} · Glyph ID {key2id(symbol)}</small>
        <a href={'/alphabet/' + hash}>{guidance.share}</a>
      </section>

      <div class="variants">
        <Variants {symbol} {font} {identifier} {choose} />
      </div>
    </div>
  </div>
{/if}

<style>
  :global(main:has(.viewer-intro)) { max-width: none; }
  :global(main:has(.viewer-intro)) h1 { margin-bottom: 1.25rem; }
  p { margin: 0 0 1rem; font: 1rem/1.45 var(--sans); }
  .viewer, .lists, .forms { display: grid; gap: 1rem; align-items: start; font-size: .9rem; line-height: 1.35; }
  .viewer { margin-top: 1rem; }
  .forms, .lists { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .variants { grid-column: 1 / -1; }
  .viewer h2 { text-wrap: balance; font-size: 1.4rem; padding-block: .5rem; }
  @media (min-width: 70rem) {
    .viewer { grid-template-columns: 32% minmax(0, 1fr); }
    .lists { grid-template-columns: 42% 1fr; }
  }
  @media (max-width: 44rem) {
    .forms, .lists { grid-template-columns: minmax(0, 1fr); }
  }
  .controls { display: grid; grid-template-columns: minmax(0, 1fr) 12rem; gap: 1rem; font-size: .9rem; }
  .controls label { font-weight: 600; }
  .search button { flex: none; }
  .search { display: flex; gap: .5rem; }
  select, .search input {
    display: block;
    width: 100%;
    min-width: 0;
    padding: .5rem;
    border: 1px solid #899ab3;
    font: 400 1rem var(--sans);
    color: inherit;
    background: white;
    height: 2.625rem;
  }
  button { padding: .5rem 1rem; border: 0; color: white; background: var(--accent); font: inherit; cursor: pointer; }
  .matches { max-height: 14rem; overflow: auto; border: 1px solid var(--line); }
  small { display: block; color: var(--ink); }
  @media (max-width: 40rem) {
    .controls { grid-template-columns: minmax(0, 1fr); gap: .75rem; }
    .controls > label { display: grid; grid-template-columns: 6.5rem 1fr; align-items: center; }
    .viewer, .lists { gap: .75rem; }
    .viewer { margin-top: .75rem; }
    .viewer .bases { max-height: 10.5rem; }
  }
  .bases { scrollbar-gutter: stable; position: relative; max-height: 14rem; overflow: auto; border-top: 1px solid var(--line); }
  .bases button, .matches button {
    display: grid;
    grid-template-columns: 2.75rem minmax(0, 1fr);
    align-items: center;
    gap: .5rem;
    width: 100%;
    min-height: 3.5rem;
    padding: .375rem .5rem;
    text-align: left;
    border-bottom: 1px solid var(--line);
    background: white;
    color: inherit;
  }
  button :global(fsw-symbol) { justify-self: center; max-width: 100%; font-size: 1.875rem; }
  button :global(svg) { max-height: 2.625rem; }
  button:focus-visible { outline-offset: -3px; }
  .bases [aria-pressed=true] { box-shadow: inset 3px 0 var(--accent); font-weight: 650; background: var(--tint); }
  .bases button:hover, .matches button:hover { background: var(--tint); }
  .search button:hover { background: var(--navy); }
  section { margin: 0; }
  .selected { background: var(--tint); padding: 0 .875rem .75rem; }
  .preview {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    background: white;
    height: 7.625rem;
    font-size: 3.75rem;
  }
  .preview :global(fsw-symbol) { max-width: 45%; }
  .preview :global(svg) { max-height: 7rem; }
  .preview small { font-size: .9rem; }
  img { width: 5.5rem; height: 5.5rem; object-fit: contain; }
  .codes { display: flex; gap: .25rem .5rem; justify-content: space-between; flex-wrap: wrap; margin-block: .75rem .375rem; }
  .selected a { display: inline-block; margin-top: .625rem; font-weight: 600; }
</style>
