<script lang="ts">
  import { key2swu } from '@sutton-signwriting/core/convert';
  import type { Snippet } from 'svelte';
  import guidance from '../../content/analyzer-guidance.json';
  import type { Analysis } from './analysis';

  let { result, selectedIndex, draw, useSelected }: {
    result: Analysis;
    selectedIndex: number;
    draw: Snippet<[string | null, string]>;
    useSelected: (value: string) => void;
  } = $props();

  const lanes: Record<string, string> = guidance.lanes;
  const selected = $derived(result.units[selectedIndex]);
</script>

<dl class="summary" aria-label={guidance.summary}>
  <div><dt>{guidance.encoding}</dt><dd>{result.encoding}</dd></div>
  <div><dt>{guidance.mode}</dt><dd>{guidance.modes[result.kind]}</dd></div>
  <div><dt>{guidance.segments}</dt><dd>{result.units.length}</dd></div>
  <div><dt>{guidance.signs}</dt><dd>{result.units.filter(unit => unit.kind === 'sign').length}</dd></div>
  <div><dt>{guidance.symbols}</dt><dd>{result.units.filter(unit => unit.kind === 'symbol').length}</dd></div>
  <div><dt>{guidance.punctuation}</dt><dd>{result.units.filter(unit => unit.kind === 'punctuation').length}</dd></div>
</dl>

<section aria-labelledby="breakdown">
  <div class="heading">
    <h2 id="breakdown" tabindex="-1">{guidance.breakdown}</h2>
    {#if result.kind === 'passage'}
      <span>{guidance[selected.kind]} {selectedIndex + 1} {guidance.of} {result.units.length}</span>
      <button onclick={() => useSelected(selected.raw)}>{guidance.use}</button>
    {/if}
  </div>
  <div class="structure">
    <div>
      {#if result.kind === 'passage'}
        <div class="thumbnail" aria-hidden="true">{@render draw(selected.geometry, selected.kind)}</div>
      {/if}
      <dl>
        <dt>{guidance.type}</dt><dd>{guidance[selected.kind]} · {result.encoding}</dd>
        {#if selected.kind === 'sign'}
          <dt>{guidance.lane}</dt><dd>{lanes[selected.box]} ({selected.box})</dd>
          <dt>{guidance.maximum}</dt><dd>{selected.max?.join('x')}</dd>
          <dt>{guidance.prefix}</dt><dd>{selected.sequence?.length ?? 0}</dd>
          <dt>{guidance.spatials}</dt><dd>{selected.symbols.length}</dd>
        {:else}
          <dt>{guidance.coordinate}</dt><dd>{selected.coord?.join('x') ?? guidance.absent}</dd>
          <dt>{guidance.role}</dt><dd>{selected.kind === 'symbol' ? guidance.standalone : guidance.sentence}</dd>
        {/if}
        {#if selected.style}
          <dt>{guidance.style}</dt><dd><code>{selected.style}</code></dd>
        {/if}
      </dl>
    </div>
    {#if selected.symbols.length}
      <table>
        <thead>
          <tr><th>{guidance.symbol}</th><th>{guidance.key}</th><th>SWU</th><th>{guidance.coordinate}</th></tr>
        </thead>
        <tbody>
          {#each selected.symbols as { symbol, coord }}
            <tr>
              <td><span aria-hidden="true">{@render draw(symbol, 'symbol')}</span></td>
              <td><a href={'/alphabet/#key/' + symbol}>{symbol}</a></td>
              <td class="swu">{key2swu(symbol)}</td>
              <td>{coord?.join('x') ?? '—'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>
</section>

<style>
  .summary, section { grid-column: 1 / -1; margin: 0; }
  .summary {
    background: var(--tint);
    grid-template-columns: repeat(6, minmax(0, 1fr));
    padding-block: 1rem;
    gap: .875rem 0;
  }
  .summary div { padding-inline: 12%; border-left: 1px solid var(--line); }
  .summary div:first-child { border: 0; }
  dt, th { color: #43506a; }
  dd { font-weight: 580; }
  .summary dd { font-size: 1.1875rem; }
  .heading { display: flex; align-items: center; flex-wrap: wrap; gap: .625rem 1rem; margin-block: .375rem 1rem; }
  h2 { margin-right: auto; font-size: 1.75rem; }
  button {
    border: 1px solid #a0b2d1;
    border-radius: .25rem;
    background: white;
    color: var(--accent);
    padding: .55rem .75rem;
    font: 580 .875rem/1.3 var(--sans);
    cursor: pointer;
  }
  button:hover { background: var(--tint); border-color: var(--accent); }
  .thumbnail { display: grid; place-items: center; min-height: 7rem; padding-bottom: .75rem; }
  .thumbnail :global(svg) { max-width: 100%; max-height: 7rem; }
  .structure {
    display: grid;
    grid-template-columns: 38% minmax(0, 1fr);
    gap: 1.25rem 3vw;
    align-items: start;
  }
  .structure dl, table { margin: 0; border-top: 2px solid var(--ink); }
  .structure dl { padding-top: .875rem; row-gap: .625rem; font-size: .9375rem; }
  table { display: table; width: 100%; border-collapse: collapse; text-align: left; font: .9375rem/1.3 monospace; }
  th, td { min-width: 0; vertical-align: middle; border: 0; border-bottom: 1px solid var(--line); height: 2.75rem; padding: 0; }
  th { font: 550 .875rem var(--sans); }
  td :global(svg) { display: block; max-height: 2.125rem; max-width: 2.75rem; margin-inline: auto; }
  td span { display: block; width: 2.875rem; }
  .swu { font: 1.375rem SuttonSignWritingOneD, monospace; }

  @media (max-width: 47.5rem) {
    .summary { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .summary div { padding-inline: 8%; }
    .summary div:nth-child(4) { border: 0; }
    .summary dd { font-size: clamp(.875rem, 4.4vw, 1rem); }
    .summary dt, th, table { font-size: .8125rem; }
    h2 { width: 100%; font-size: 1.5625rem; }
    .heading { justify-content: space-between; }
    .structure { grid-template-columns: minmax(0, 1fr); }
  }
</style>
