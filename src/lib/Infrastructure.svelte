<script lang="ts">
  import { marked, type Tokens } from 'marked';
  import CurrentWork from './CurrentWork.svelte';
  import ReadingPage from './ReadingPage.svelte';
  import markdown from '../content/infrastructure.md?raw';

  let { featured = false }: { featured?: boolean } = $props();

  // Lead each group with the project to feature on home.
  const highlights = marked.lexer(markdown)
    .filter((token): token is Tokens.List => token.type === 'list')
    .map(list => list.items[0].raw.trimEnd())
    .join('\n');
</script>

<div class="infrastructure">
  {#if featured}
    <section aria-labelledby="infrastructure">
      <h2 id="infrastructure"><a href="/infrastructure/">Infrastructure</a></h2>
      {@html marked.parse(highlights, { async: false })}
    </section>
  {:else}
    <ReadingPage context="site" {markdown} />
  {/if}
</div>
<CurrentWork />

<style>
  .infrastructure :global(h2) {
    margin-top: 2.25rem;
  }

  .infrastructure :global(ul) {
    list-style: none;
    padding: 0;
  }

  .infrastructure :global(li) {
    margin-top: 1rem;
  }

  @media (min-width: 48rem) {
    section :global(ul) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 3rem;
      margin-top: 0;
    }
  }

  .infrastructure :global(li a) {
    font-weight: 600;
  }

  .infrastructure :global(li strong) {
    display: inline-block;
    margin-left: 0.35rem;
    padding: 0.05rem 0.5rem;
    border-radius: 0.35rem;
    background: var(--tint);
    color: var(--accent);
    font-size: 0.85rem;
  }
</style>
