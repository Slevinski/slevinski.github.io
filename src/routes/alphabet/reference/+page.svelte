<script lang="ts">
  import { onMount } from 'svelte';
  import ReadingHead from '../../../lib/ReadingHead.svelte';
  import Glyph from '../../../lib/iswa/Glyph.svelte';
  import { bases, categories, codePoint, lookupSymbol, referenceFilters, viewerHash } from '../../../lib/iswa/alphabet';

  const preview = 'Browse all 652 base symbols of ISWA 2010 and open a form in the Alphabet Viewer to compare fills and rotations.';

  let { data } = $props();
  let mounted = $state(false);
  let mode = $state('key');
  let category = $state('');
  let group = $state('');
  let query = $state('');

  function restore() {
    ({ mode, category, group, query } = referenceFilters(location.hash));
    mounted = true;
  }
  onMount(restore);
  let share = $derived('/alphabet/reference/#' + [mode, category, group].filter(Boolean).join('/') +
    (query ? '?' + new URLSearchParams({ q: query }) : ''));

  let groups = $derived(categories.filter(item => !category || item.id === category).flatMap(item => item.groups));
  let selected = $derived(lookupSymbol(query));
  let tokens = $derived(query.trim().toLowerCase().split(/\s+/));
  let results = $derived(bases.filter(base => {
    if (category && base.category.id !== category) return false;
    if (group && base.group.key !== group) return false;
    if (selected) return selected.base.key === base.key;
    const text = [base.name, base.category.label, base.group.label, base.representative,
      codePoint(base.representative), base.key + '00', codePoint(base.key + '00')].join(' ').toLowerCase();
    return tokens.every(token => text.includes(token));
  }));
</script>

<svelte:window onhashchange={restore} />
<ReadingHead title="Base Symbol Reference · Steve Slevinski" {preview} />
<h1>Base Symbol Reference</h1>
<p>{preview}</p>

<search>
  <label>Filter bases
    <input disabled={!mounted} type="search" name="symbol" bind:value={query} placeholder="Name, key or code point" />
  </label>
  <label>Category
    <select disabled={!mounted} name="category" bind:value={category} onchange={() => group = ''}>
      <option value="">All categories</option>
      {#each categories as item}
        <option value={item.id}>{item.label}</option>
      {/each}
    </select>
  </label>
  <label>Group
    <select disabled={!mounted} name="group" bind:value={group}>
      <option value="">All groups</option>
      {#each groups as item}
        <option value={item.key}>{item.label}</option>
      {/each}
    </select>
  </label>
  <label>Display mode
    <select disabled={!mounted} name="mode" bind:value={mode}>
      <option value="key">FSW key</option>
      <option value="swu">SWU code point</option>
    </select>
  </label>
</search>
{#if mounted}<a href={share}>Share filters</a>{/if}
<div role="status">{results.length} of {bases.length} bases</div>

<ul>
  {#each results as base (base.key)}
    {@const symbol = selected?.symbol ?? base.representative}
    <li>
      <a href={'/alphabet/#' + viewerHash(symbol, mode)}>
        <Glyph {symbol} />
        <strong>{base.name}</strong>
        <span>{base.key} · {mode === 'swu' ? codePoint(symbol) : symbol}</span>
      </a>
      <small>{base.category.label} · {base.group.label}</small>
      {#if data.hands[base.key]}
        <details>
          <summary>Hand examples</summary>
          <div>
            {#each data.hands[base.key] as key}
              <img loading="lazy" src={'/iswa-hands/bw/' + key + '.png'} alt={base.name + ' ' + key} />
            {/each}
          </div>
        </details>
      {/if}
    </li>
  {:else}
    <li>No bases match these filters.</li>
  {/each}
</ul>

<style>
  search { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr)); gap: .75rem; margin-bottom: 1rem; }
  input, select { display: block; box-sizing: border-box; width: 100%; padding: .5rem; font: inherit; color: inherit; }
  summary { margin-left: 5rem; cursor: pointer; color: #086762; }
  details div { display: flex; flex-wrap: wrap; background: white; }
  img { width: 5rem; height: 5rem; object-fit: contain; }
  ul { list-style: none; padding: 0; }
  li { border-top: 1px solid #b8c6bd; padding: .75rem 0; }
  li a { display: grid; grid-template-columns: 5rem 1fr; align-items: center; }
  a :global(fsw-symbol) { grid-row: span 2; justify-self: center; font-size: 30px; max-width: 90%; }
  small { display: block; margin-left: 5rem; }
</style>
