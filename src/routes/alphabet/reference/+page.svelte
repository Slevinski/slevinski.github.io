<script lang="ts">
  import { snapshot } from '$app/navigation';
  import { onMount } from 'svelte';
  import HandExamples from './HandExamples.svelte';
  import ReadingPage from '../../../lib/ReadingPage.svelte';
  import markdown from '../../../content/iswa-reference.md?raw';
  import guidance from '../../../content/iswa-reference-guidance.json';
  import { key2id } from '@sutton-signwriting/core/convert';
  import { fonts } from '../../../lib/iswa/fonts';
  import { bases, categories, codePoint, lookupSymbol, referenceFilters, referenceHash, viewerHash } from '../../../lib/iswa/alphabet';

  let { data } = $props();
  let mounted = $state(false);
  let failed = $state(false);
  let filters = $state(referenceFilters(''));
  let font = $state.raw<Awaited<typeof fonts>>();

  snapshot({
    capture: () => $state.snapshot(filters),
    restore: saved => filters = saved
  });

  function restore() {
    filters = referenceFilters(location.hash);
  }
  onMount(() => {
    restore();
    mounted = true;
    fonts?.then(loaded => font = loaded, () => failed = true);
  });

  let groups = $derived(categories.filter(item => !filters.category || item.id === filters.category).flatMap(item => item.groups));
  let query = $derived(filters.query.trim().toLowerCase());
  let match = $derived(lookupSymbol(query));
  let needsFont = $derived(match && match.symbol !== match.base.representative);
  let unverified = $derived(needsFont && !font);
  let selected = $derived(match && (!needsFont || font?.fsw.symbolSize(match.symbol)) ? match : undefined);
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

{#if failed}<p role="alert">{guidance.failed}</p>{/if}
<search data-search-exclude>
  <label>{guidance.filter}
    <input disabled={!mounted} type="search" name="symbol" bind:value={filters.query} placeholder={guidance.example} aria-describedby="hint" />
  </label>
  <label>Category
    <select disabled={!mounted} name="category" bind:value={filters.category} onchange={event => {
      const next = categories.find(item => item.id === event.currentTarget.value);
      if (next && !next.groups.some(group => group.key === filters.group)) filters.group = '';
    }}>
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
  <small id="hint">{guidance.hint}</small>
</search>
<div class="summary">
  <strong role="status">
    {#if unverified}
      {failed ? guidance.unverified : guidance.loading}
    {:else}
      {results.length} of {bases.length} bases
    {/if}
  </strong>
  {#if mounted}
    <a href={'/alphabet/reference/#' + referenceHash(filters)}>{guidance.share}</a>
    <button onclick={() => filters = referenceFilters('')}>{guidance.reset}</button>
  {/if}
</div>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (The table scrolls horizontally with arrow keys.) -->
<div class="inventory" hidden={unverified} role="region" aria-label="ISWA 2010 base symbols" tabindex="0">
  <table>
    <thead>
      <tr>
        <th>Symbol</th><th>Name</th><th>Base</th><th>Category</th><th>Group</th>
        <th>{filters.mode === 'swu' ? 'SWU' : 'FSW'}</th>
      </tr>
    </thead>
    <tbody>
      {#each results as base (base.key)}
        {@const symbol = selected?.symbol ?? base.representative}
        {@const href = '/alphabet/#' + viewerHash(symbol, filters.mode)}
        {@const code = filters.mode === 'swu' ? codePoint(symbol) : symbol}
        {@const [width, height] = font?.fsw.symbolSize(symbol) ?? [76, 76]}
        <tr>
          <td>
            <div class="forms">
              <a class="symbol" {href} aria-label={'Open ' + code} data-search-exclude>
                <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
                  <text>{String.fromCodePoint(0xf0000 + key2id(symbol))}</text>
                </svg>
              </a>
              {#if data.hands[base.key]}
                <HandExamples name={base.name} {symbol} examples={data.hands[base.key]} />
              {/if}
            </div>
          </td>
          <th scope="row"><a {href}>{base.name}</a></th>
          <td>{base.key}</td>
          <td>{base.category.label}</td>
          <td>{base.group.label}</td>
          <td>{code}</td>
        </tr>
      {:else}
        <tr><td colspan="6"><span>{guidance.empty}</span></td></tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  :global(main:has(.inventory)) { max-width: none; }
  :global(main:has(.inventory) > h1:first-of-type) { margin-bottom: 1.25rem; }
  :global(main:has(.inventory) > p) { font: 1rem/1.45 var(--sans); }
  search {
    display: grid;
    grid-template-columns: 1.5fr 1fr 1.25fr 1fr;
    gap: .5rem 1rem;
    font-size: .9rem;
    font-weight: 600;
  }
  label { min-width: 0; }
  input, select {
    display: block;
    width: 100%;
    min-width: 0;
    height: 2.625rem;
    border: 1px solid #899ab3;
    color: inherit;
    background: white;
    padding: .5rem;
    font: 400 1rem var(--sans);
  }
  small { grid-column: 1 / -1; font-size: .875rem; font-weight: 400; }
  .summary { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin-block: .75rem; font-size: .9rem; }
  strong { margin-right: auto; }
  button { border: 0; padding: .5rem 1rem; background: var(--accent); color: white; font: inherit; cursor: pointer; }
  button:hover { background: var(--navy); }
  @media (scripting: none) { search { display: none; } }
  @media (max-width: 65rem) { search { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 40rem) {
    search { grid-template-columns: 1fr; }
    label { display: grid; align-items: center; grid-template-columns: 6.5rem minmax(0, 1fr); }
    label:first-child { grid-template-columns: 1fr; }
    .summary { gap: .5rem; font-size: .85rem; }
    button { padding: .5rem; }
  }
  td[colspan] span { display: block; position: sticky; left: .75rem; width: fit-content; max-width: calc(100cqw - 1.5rem); }
  .inventory { overflow: auto; container-type: inline-size; }
  table { display: table; width: 100%; min-width: 45rem; line-height: 1.35; overflow-wrap: normal; }
  th, td { vertical-align: middle; min-width: 0; padding: .5rem .75rem; border: 0; border-bottom: 1px solid var(--line); }
  thead th { background: var(--tint); }
  thead th:first-child { width: 8.5rem; }
  @media (min-width: 55rem) {
    .inventory { overflow: visible; }
    thead th { position: sticky; top: 0; z-index: 1; }
  }
  @container (max-width: 45rem) {
    table { table-layout: fixed; }
    th, td { padding-inline: .5rem; overflow-wrap: anywhere; }
    thead th:nth-child(2) { width: clamp(7rem, 100cqw - 10.5rem, 12rem); }
    thead th:nth-child(3) { width: 3rem; }
    thead th:nth-child(4) { width: 6rem; }
    thead th:last-child { width: 5rem; }
  }
  tbody th { font-weight: 600; }
  .forms { display: flex; gap: .5rem; }
  tr:has(:global(details[open])) { background: var(--tint); }
  tr:has(:global(details[open])) > :not(:first-child) { vertical-align: top; padding-top: 1.5rem; }
  .symbol { display: grid; place-items: center; width: 3.5rem; height: 3.5rem; background: white; }
  svg { max-width: 3.5rem; max-height: 3.5rem; }
  text { font: 30px SuttonSignWritingLine; }
</style>
