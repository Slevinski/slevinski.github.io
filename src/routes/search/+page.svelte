<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/search.md?raw';
  import guidance from '../../content/search-guidance.json';
  import kinds from '../../lib/search-kinds.json';
</script>

<svelte:head>
  <script defer src="/search.js"></script>
</svelte:head>

<ReadingPage context="site" {markdown} titleSuffix="Sutton SignWriting · Steve Slevinski" />
<noscript>Search requires JavaScript. You can also <a href="/publications/">browse Publications</a>.</noscript>
<search hidden>
  <form method="get">
    <label>Search terms
      <input type="search" name="query" autocomplete="off" />
    </label>
    <label>Kind of result
      <select name="kind">
        <option value="all">All kinds</option>
        {#each Object.entries(kinds) as [value, label]}
          <option {value}>{label}</option>
        {/each}
      </select>
    </label>
    <button type="submit">Search</button>
  </form>
</search>
<p role="status" tabindex="-1" hidden data-empty={guidance.empty}
  data-filtered={guidance.filtered} data-unavailable={guidance.unavailable}>Loading search…</p>
<ul id="results" aria-label="Search results"></ul>

<style>
  :global(main):has(search) { max-width: none; }
  :global(main:has(search) > p:not([role])) { margin: 0 0 .75rem; max-width: 52rem; }
  :global(main:has(search) > p + p:not([role])) { font: .9375rem/1.5 var(--sans); }
  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 16rem auto;
    gap: 1rem;
    align-items: end;
    margin-top: 1.25rem;
    padding: clamp(1rem, 2vw, 1.5rem);
    background: var(--tint);
  }
  label { display: grid; gap: .25rem; font-size: .9375rem; font-weight: 600; }
  input, select, button {
    min-width: 0;
    box-sizing: border-box;
    height: 2.875rem;
    font: 1rem var(--sans);
    color: inherit;
    padding: .5rem .75rem;
    border: 1px solid #64758d;
    border-radius: .2rem;
    background: white;
  }
  button {
    padding-inline: 1.5rem;
    font-weight: 600;
    color: white;
    background: var(--accent);
    border: none;
    cursor: pointer;
  }
  button:hover { background: var(--navy); }
  @media (max-width: 46rem) {
    form { grid-template-columns: minmax(0, 1fr) auto; gap: .75rem; }
    label:first-child { grid-column: 1 / -1; }
  }
  @media (max-width: 26rem) {
    form { grid-template-columns: minmax(0, 1fr); margin-top: .875rem; }
    :global(main:has(search) > p:not([role])) { margin-bottom: .5rem; }
  }
  p[role=status] { margin: 1.25rem 0 .75rem; font: 600 1rem/1.5 var(--sans); }
  ul { margin: 0; padding: 0; list-style: none; }
  ul:not(:empty) { border-top: 2px solid var(--ink); }
  ul :global(li) { padding: 1rem 0; border-bottom: 1px solid var(--line); }
  ul :global(span) { font: 600 .875rem/1.5 var(--sans); color: #43506a; }
  ul :global(h2) { font-size: clamp(1.25rem, 2vw, 1.5rem); line-height: 1.25; letter-spacing: -.02em; }
  ul :global(p) { margin: .4rem 0; max-width: 80ch; font-size: .9375rem; }
  ul :global(small) { display: block; color: #43506a; font: .8125rem/1.5 var(--sans); }
  @media (min-width: 46rem) {
    ul :global(li) {
      display: grid;
      grid-template-columns: 12rem minmax(0, 1fr);
      align-items: baseline;
    }
    ul :global(p), ul :global(small) { grid-column: 2; }
  }
</style>
