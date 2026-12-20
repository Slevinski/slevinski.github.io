<script lang="ts">
  import { handTransform } from '../../../lib/iswa/alphabet';

  let { name, symbol, examples }: { name: string; symbol: string; examples: string[] } = $props();
  let missing = $state<string[]>([]);
  let available = $derived(examples.filter(key => !missing.includes(key)));
  let requested = $derived(symbol.slice(0, 5) + '0');
  let preview = $derived(available.includes(requested) ? requested : available[0]);
</script>

{#if preview}
  <details name="hands" data-search-exclude>
    <summary aria-label={'Hand examples for ' + name} title={'Hand examples for ' + name}>
      {#key preview}
        <img loading="lazy" src={'/iswa-hands/bw/' + preview + '.png'} alt={name + ' ' + preview}
          style:transform={handTransform(symbol)} onerror={() => missing.push(preview)} />
      {/key}
      {#if requested !== preview}<small>Fill {preview[4]}</small>{/if}
    </summary>
    <div role="group" aria-label={name}>
      {#each available as key (key)}
        <figure>
          <img loading="lazy" src={'/iswa-hands/bw/' + key + '.png'} alt={name + ' ' + key} onerror={() => missing.push(key)} />
          <figcaption>Fill {key[4]}</figcaption>
        </figure>
      {/each}
    </div>
  </details>
{/if}

<style>
  details { width: 4.5rem; }
  summary {
    position: relative;
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    height: 3.5rem;
    border: 1px solid var(--line);
    color: var(--accent);
    background: white;
    cursor: pointer;
  }
  small { position: absolute; bottom: 0; left: 0; background: white; font-weight: 600; }
  summary::-webkit-details-marker { display: none; }
  summary::after { content: '+'; font-size: 1.25rem; }
  details[open] summary::after { content: '−'; }
  summary:hover, details[open] summary { border-color: var(--accent); }
  img { display: block; width: 3rem; height: 3rem; object-fit: contain; }
  div {
    display: flex;
    gap: .5rem;
    flex-wrap: wrap;
    margin: .5rem 0 0 -4rem;
    width: min(35.5rem, 100cqw - 1.5rem);
  }
  figure { background: white; margin: 0; text-align: center; padding: .25rem; font-size: .8rem; }
  figure img { width: 5rem; height: 5rem; }
</style>
