<script lang="ts">
  import { marked } from 'marked';
  import markdown from '../content/current-work.md?raw';

  const [date, ...body] = markdown.trim().split(/\r?\n/);
  const updated = new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
</script>

<aside aria-labelledby="current-work">
  <div>
    <h2 id="current-work">Current Work</h2>
    <time class="label" datetime={date}>{updated}</time>
  </div>
  {@html marked.parse(body.join('\n'), { async: false })}
</aside>

<style>
  aside {
    background: var(--tint);
    padding: 2.5rem 1.625rem;
    font-size: .9375rem;
    line-height: 1.5;
    container-type: inline-size;
  }

  div { display: grid; gap: .625rem; }
  time { font-size: .75rem; }

  aside :global(ul) {
    margin: 1.375rem 0 0;
    list-style: none;
    padding: 0;
  }

  aside :global(li) { border-top: 1px solid var(--line); padding-block: 1.25rem; }
  aside :global(h3) { margin: 0; font: 660 1.125rem/1.35 var(--sans); letter-spacing: -.025em; }
  aside :global(p) { margin: .5rem 0 0; }
  aside :global(a) { font-weight: 550; }

  @container (min-width: 36rem) {
    div { display: flex; align-items: center; justify-content: space-between; }
    aside :global(ul) { display: grid; grid-template-columns: 1fr 1fr; column-gap: 1.875rem; }
  }

  @media (max-width: 53.125rem) {
    aside { margin-inline: calc(-1 * var(--gutter)); padding: 2.5rem var(--gutter); }
    aside :global(li:last-child) { padding-bottom: 0; }
  }

  @media (max-width: 40rem) {
    aside { padding-block: 1.875rem; }
    div { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; }
    time { font-size: .6875rem; }
  }
</style>
