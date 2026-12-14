<script lang="ts">
  import { onMount } from 'svelte';
  import { key2id, key2symid } from '@sutton-signwriting/core/convert';
  import ReadingHead from '../../lib/ReadingHead.svelte';
  import Glyph from '../../lib/iswa/Glyph.svelte';
  import { categories, codePoint, lookup, selection } from '../../lib/iswa/alphabet';

  let query = $state('');
  let error = $state('');
  let matches = $derived(lookup(query));
  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (matches.length === 1) choose(matches[0]);
    else error = matches.length ? 'Choose a matching base below.' : 'No match. Try a name or key such as Index or S10000.';
  }

  function fallback(image: Element) {
    if (!(image instanceof HTMLImageElement)) return;
    const src = '/iswa-hands/bw/' + base.key + '00.png';
    if (image.getAttribute('src') === src) image.hidden = true;
    else image.src = src;
  }

  let hash = $state('');
  function restore() {
    hash = location.hash;
    query = '';
    error = '';
  }
  onMount(restore);

  let { section, mode, base, symbol } = $derived(selection(hash));
  let rotation = $derived(parseInt(symbol[5], 16));
  let hand = $derived('/iswa-hands/bw/' + symbol.slice(0, 5) + '0.png');

  function choose(key: string, display = mode) {
    const { base } = selection('#' + key);
    location.hash = [display, base.category.id, base.group.key, key].join('/');
    restore();
  }

  function identifier(key: string) {
    return mode === 'swu' ? codePoint(key) : key;
  }
</script>

<svelte:window onhashchange={restore} />
<ReadingHead title="Alphabet · Steve Slevinski" preview="Explore the International SignWriting Alphabet 2010 by handshape, movement or expression." />
<h1>{section ? 'ISWA 2010' : 'Alphabet'}</h1>
<p>Explore the 652 base symbols of the International SignWriting Alphabet 2010.</p>

<form onsubmit={submit}>
  <label for="lookup">Find by name, key, SWU symbol or code point</label>
  <div class="search">
    <input id="lookup" type="search" bind:value={query} oninput={() => error = ''} />
    <button>Find</button>
  </div>
  {#if error}<p role="alert">{error}</p>{/if}
  {#if matches.length}
    <div class="matches">
      {#each matches as key}
        <button type="button" onclick={() => choose(key)}>
          {selection('#' + key).base.name} · {identifier(key)}
        </button>
      {/each}
    </div>
  {/if}
</form>

<div class="controls">
  <label>Display mode
    <select name="mode" value={mode} onchange={e => choose(symbol, e.currentTarget.value)}>
      <option value="key">FSW key</option>
      <option value="swu">SWU code point</option>
    </select>
  </label>
  <label>Category
    <select name="category" value={base.category.id} onchange={e => choose(selection('#' + e.currentTarget.value).symbol)}>
      {#each categories as category}
        <option value={category.id}>{category.label}</option>
      {/each}
    </select>
  </label>
  <label>Group
    <select name="group" value={base.group.key} onchange={e => choose(e.currentTarget.value + '00')}>
      {#each base.category.groups as group}
        <option value={group.key}>{group.label}</option>
      {/each}
    </select>
  </label>
  <label>Base
    <select name="base" value={base.key} onchange={e => choose(e.currentTarget.value + '00')}>
      {#each base.group.bases as item}
        <option value={item.key}>{item.name} · {identifier(item.key + '00')}</option>
      {/each}
    </select>
  </label>
</div>

<section aria-label="Selected symbol">
  <div class="preview">
    <Glyph {symbol} />
    {#if base.category.id === 'hands'}
      {#key hand}
      <img src={hand} onerror={e => fallback(e.currentTarget)} alt={'Hand reference for ' + base.name}
        style:transform={`rotate(${rotation % 8 * (rotation < 8 ? -45 : 45)}deg) scaleX(${rotation < 8 ? 1 : -1})`} />
      {/key}
    {/if}
  </div>
  <div>
    <h2>{base.name}</h2>
    <strong>{symbol} · {codePoint(symbol)}</strong>
    <div>Fill {symbol[4]} · Rotation {symbol[5]}</div>
    <div>Symbol ID {key2symid(symbol)} · Glyph ID {key2id(symbol)}</div>
    <a href={'/alphabet/' + hash}>Share selection</a>
  </div>
</section>

<h2>Fills and rotations</h2>
<table>
  <thead>
    <tr><th>Turn</th>{#each Array(6) as _, fill}<th>Fill {fill}</th>{/each}</tr>
  </thead>
  <tbody>
    {#each '0123456789abcdef' as turn}
      <tr>
        <th>{turn}</th>
        {#each Array(6) as _, fill}
          {@const key = base.key + fill + turn}
          <td>
            <label title={identifier(key)}>
              <input type="radio" name="symbol" value={key} aria-label={identifier(key)}
                checked={key === symbol} onchange={() => choose(key)} />
              <Glyph symbol={key} />
            </label>
          </td>
        {/each}
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr)); gap: .8rem; }
  form { margin-bottom: 1rem; }
  .search { display: flex; gap: .5rem; }
  .search input { flex: 1; min-width: 0; padding: .5rem; font: inherit; }
  button { padding: .5rem 1rem; border: 0; color: white; background: #086762; font: inherit; cursor: pointer; }
  .matches { max-height: 10rem; overflow: auto; }
  .matches button { display: block; width: 100%; text-align: left; color: #086762; background: white; }
  button:hover, button:focus-visible { color: white; background: #973719; }
  select { display: block; width: 100%; padding: .5rem; font: inherit; color: inherit; }
  section { display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem; margin: 2rem 0; }
  .preview { display: flex; align-items: center; justify-content: center; background: white; width: 16rem; min-height: 9rem; font-size: 60px; gap: 1rem; }
  img { width: 6rem; height: 6rem; object-fit: contain; }
  table { display: table; width: 100%; table-layout: fixed; margin-top: 1rem; }
  th, td { min-width: 0; padding: 0; text-align: center; vertical-align: middle; }
  td label { background: white; position: relative; display: grid; place-items: center; height: 3.2rem; font-size: 27px; }
  td :global(fsw-symbol) { max-width: 90%; }
  td :global(svg) { max-height: 2.8rem; }
  td label:not(:has(:global(.sym-line))) { visibility: hidden; }
  .preview:has(:global(svg)):not(:has(:global(.sym-line)))::before { content: 'No glyph'; font-size: 1rem; }
  td input { appearance: none; position: absolute; inset: 0; margin: 0; cursor: pointer; }
  input:checked { box-shadow: inset 0 0 0 3px #086762; background: #08676222; }
  td input:hover { outline: 2px solid #973719; }
</style>
