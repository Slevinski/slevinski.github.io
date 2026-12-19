<script lang="ts">
  import { onMount } from 'svelte';
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import markdown from '../../../content/iswa-reference.md?raw';
  import Glyph, { hasGlyph, ready } from '../../../lib/iswa/Glyph.svelte';
  import { bases, categories, codePoint, lookupSymbol, referenceFilters, referenceHash, viewerHash } from '../../../lib/iswa/alphabet';

  let { data } = $props();
  let mounted = $state(false);
  let filters = $state(referenceFilters(''));
  let font = $state.raw<Awaited<typeof ready>>();

  function restore() {
    filters = referenceFilters(location.hash);
  }
  onMount(() => {
    restore();
    mounted = true;
    ready?.then(loaded => font = loaded);
  });

  let groups = $derived(categories.filter(item => !filters.category || item.id === filters.category).flatMap(item => item.groups));
  let query = $derived(filters.query.trim().toLowerCase());
  let selected = $derived.by(() => {
    const match = lookupSymbol(query);
    if (match && (match.symbol === match.base.representative || hasGlyph(font, match.symbol))) return match;
  });
  let tokens = $derived(query.split(/\s+/));
  let results = $derived(bases.filter(base => {
    if (filters.category && base.category.id !== filters.category) return false;
    if (filters.group && base.group.key !== filters.group) return false;
    if (selected) return selected.base.key === base.key;
    if (!query) return true;
    const text = [base.name, base.category.label, base.group.label, base.representative,
      codePoint(base.representative), base.key + '00', codePoint(base.key + '00')].join(' ').toLowerCase();
    return tokens.every(token => text.includes(token));
  }));
</script>

<svelte:window onhashchange={restore} />
<ReadingPage {markdown} />

<search>
  <label>Filter bases
    <input disabled={!mounted} type="search" name="symbol" bind:value={filters.query} placeholder="Name, key or code point" />
  </label>
  <label>Category
    <select disabled={!mounted} name="category" bind:value={filters.category} onchange={() => filters.group = ''}>
      <option value="">All categories</option>
      {#each categories as item}
        <option value={item.id}>{item.label}</option>
      {/each}
    </select>
  </label>
  <label>Group
    <select disabled={!mounted} name="group" bind:value={filters.group}>
      <option value="">All groups</option>
      {#each groups as item}
        <option value={item.key}>{item.label}</option>
      {/each}
    </select>
  </label>
  <label>Display mode
    <select disabled={!mounted} name="mode" bind:value={filters.mode}>
      <option value="key">FSW key</option>
      <option value="swu">SWU code point</option>
    </select>
  </label>
</search>
{#if mounted}<a href={'/alphabet/reference/#' + referenceHash(filters)}>Share filters</a>{/if}
<div role="status">{results.length} of {bases.length} bases</div>

<ul>
  {#each results as base (base.key)}
    {@const symbol = selected?.symbol ?? base.representative}
    <li>
      <a href={'/alphabet/#' + viewerHash(symbol, filters.mode)}>
        <Glyph {symbol} />
        <strong>{base.name}</strong>
        <span>{base.key} · {filters.mode === 'swu' ? codePoint(symbol) : symbol}</span>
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
  summary { margin-left: 5rem; cursor: pointer; color: var(--accent); }
  details div { display: flex; flex-wrap: wrap; background: white; }
  img { width: 5rem; height: 5rem; object-fit: contain; }
  ul { list-style: none; padding: 0; }
  li { border-top: 1px solid var(--line); padding: .75rem 0; }
  li a { display: grid; grid-template-columns: 5rem 1fr; align-items: center; }
  a :global(fsw-symbol) { grid-row: span 2; justify-self: center; font-size: 30px; max-width: 90%; }
  small { display: block; margin-left: 5rem; }
</style>
