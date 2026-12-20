<script lang="ts">
  import { handImage, symbolForm } from '../../../lib/iswa/alphabet';

  let { name, symbol, examples }: { name: string; symbol: string; examples: string[] } = $props();
  let missing = $state<string[]>([]);
  let available = $derived(examples.filter(key => !missing.includes(key)));
  let { hand: requested, transform } = $derived(symbolForm(symbol));
  let preview = $derived(available.includes(requested) ? requested : available[0]);
</script>

{#snippet image(key: string, orientation?: string)}
  <img loading="lazy" src={handImage(key)} alt={name + ' ' + key} style:transform={orientation}
    onerror={() => missing.push(key)} />
{/snippet}

{#if preview}
  <details name="hands" data-search-exclude>
    <summary aria-label={'Hand examples for ' + name} title={'Hand examples for ' + name}>
      {#key preview}
        {@render image(preview, transform)}
      {/key}
      {#if requested !== preview}<small>Fill {symbolForm(preview).fill}</small>{/if}
    </summary>
    <div role="group" aria-label={name}>
      {#each available as key (key)}
        <figure>
          {@render image(key)}
          <figcaption>Fill {symbolForm(key).fill}</figcaption>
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
  /* The name beside the preview can wrap to four lines on a phone. */
  @container (max-width: 24rem) { div { margin-top: 2.75rem; } }
  figure { background: white; margin: 0; text-align: center; padding: .25rem; font-size: .8rem; }
  figure img { width: 5rem; height: 5rem; }
</style>
