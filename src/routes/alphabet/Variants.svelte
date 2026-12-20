<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import Glyph, { hasGlyph, type ready } from '../../lib/iswa/Glyph.svelte';

  let { symbol, font, identifier, choose }: {
    symbol: string;
    font: Awaited<typeof ready>;
    identifier: (key: string) => string;
    choose: (key: string) => void;
  } = $props();

  const compact = new MediaQuery('(max-width: 48rem)');
  const fills = '012345';
  const rotations = '0123456789abcdef';
  const phone = {
    rows: rotations, columns: fills, caption: 'Rotation ↓ · Fill →',
    suffix: (rotation: string, fill: string) => fill + rotation
  };
  const desktop = {
    rows: fills, columns: rotations, caption: 'Fill ↓ · Rotation →',
    suffix: (fill: string, rotation: string) => fill + rotation
  };
  let { rows, columns, caption, suffix } = $derived(compact.current ? phone : desktop);
  let base = $derived(symbol.slice(0, 4));
</script>

<table>
  <caption>
    {caption}
    <small>– Unavailable</small>
  </caption>
  <thead>
    <tr>
      <th scope="col">{base}</th>
      {#each columns as column}<th scope="col">{column}</th>{/each}
    </tr>
  </thead>
  <tbody>
    {#each rows as row}
      <tr>
        <th scope="row">{row}</th>
        {#each columns as column}
          {@const key = base + suffix(row, column)}
          {@const available = hasGlyph(font, key)}
          <td>
            <label title={identifier(key)}>
              <input type="radio" name="symbol" value={key} aria-label={identifier(key)}
                disabled={!available} checked={key === symbol} onchange={() => choose(key)} />
              {#if available}<Glyph symbol={key} />{:else}–{/if}
            </label>
          </td>
        {/each}
      </tr>
    {/each}
  </tbody>
</table>

<style>
  table { display: table; width: 100%; table-layout: fixed; }
  caption { padding-bottom: .5rem; text-align: left; font-weight: 600; }
  small { float: right; font-size: .8125rem; font-weight: 400; color: #485e7b; }
  th, td { min-width: 0; padding: 0; text-align: center; vertical-align: middle; }
  th { background: var(--tint); height: 1.75rem; font-size: .8125rem; }
  th:first-child { width: 2.75rem; }
  label { position: relative; display: grid; place-items: center; height: 2.625rem; }
  label:has(:disabled) { color: #687d99; background: #f5f7fa; }
  label :global(fsw-symbol) { max-width: 85%; font-size: 1.5rem; pointer-events: none; }
  label :global(svg) { max-height: 2.25rem; }
  input { appearance: none; position: absolute; inset: 0; margin: 0; }
  input:enabled { cursor: pointer; }
  input:checked { box-shadow: inset 0 0 0 3px var(--accent); background: #214da51c; }
  input:enabled:hover { box-shadow: inset 0 0 0 2px var(--navy); }
  input:focus-visible { outline-offset: -3px; }
  @media (max-width: 48rem) {
    label { height: 2.875rem; }
  }
</style>
