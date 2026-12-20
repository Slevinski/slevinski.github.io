<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';

  let { name, heading, options, selected, choose }: {
    name: string;
    heading: string;
    options: { value: string; label: string; detail: string; symbol: string }[];
    selected: string;
    choose: (symbol: string) => void;
  } = $props();

  const wide = new MediaQuery('(min-width: 70rem)');
</script>

{#if wide.current}
  <div role="radiogroup" aria-label={heading}>
    <h2>{heading}</h2>
    {#each options as item (item.value)}
      <label>
        <input type="radio" {name} value={item.value} checked={selected === item.value}
          onchange={() => choose(item.symbol)} />
        {item.label} <small>{item.detail}</small>
      </label>
    {/each}
  </div>
{:else}
  <label class="compact">{name}
    <select {name} value={selected} onchange={event => choose(options[event.currentTarget.selectedIndex].symbol)}>
      {#each options as item}
        <option value={item.value}>{item.detail} · {item.label}</option>
      {/each}
    </select>
  </label>
{/if}

<style>
  h2 { font-size: 1.4rem; padding-block: .5rem; border-bottom: 1px solid var(--line); }
  label { display: block; position: relative; padding: .55rem .625rem; border-bottom: 1px solid var(--line); }
  small { display: block; color: #485e7b; font-size: .8rem; }
  input { appearance: none; position: absolute; inset: 0; margin: 0; cursor: pointer; }
  label:not(.compact):hover { background: var(--tint); }
  label:has(input:checked) { background: var(--tint); box-shadow: inset 3px 0 var(--accent); font-weight: 650; }
  .compact { padding: 0; border: none; min-width: 0; text-transform: capitalize; font-weight: 600; }
  select { display: block; width: 100%; margin-top: .3rem; padding: .625rem .25rem; font: 400 1rem var(--sans); color: inherit; }
  @media (max-width: 40rem) {
    .compact { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); align-items: center; }
    select { margin: 0; }
  }
</style>
