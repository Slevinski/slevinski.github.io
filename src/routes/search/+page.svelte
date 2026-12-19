<script lang="ts">
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/search.md?raw';
  import kinds from '../../lib/search-kinds.json';
</script>

<svelte:head>
  <script defer src="/search.js"></script>
</svelte:head>

<div class="context">Sutton SignWriting</div>
<ReadingPage {markdown} />
<search>
  <label>Search the site
    <input type="search" name="query" autocomplete="off" />
  </label>
  <label>Kind
    <select name="kind">
      <option value="all">All</option>
      {#each Object.entries(kinds) as [value, label]}
        <option {value}>{label}</option>
      {/each}
    </select>
  </label>
</search>
<noscript>Enable JavaScript to search the site.</noscript>
<p role="status">Loading index…</p>
<ul aria-label="Search results"></ul>

<style>
  search { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2rem; }
  label { display: grid; gap: 0.3rem; font-weight: 600; }
  label:first-child { flex: 1 1 16rem; min-width: 0; }
  input, select {
    min-width: 0;
    font: inherit;
    font-weight: normal;
    color: inherit;
    padding: 0.5rem;
    border: 1px solid #64758d;
    border-radius: 0.25rem;
    background: white;
  }
  ul { padding: 0; list-style: none; }
  ul :global(li) { padding: 0.8rem 0; border-top: 1px solid var(--line); }
  ul :global(a) { display: block; font: 1.35rem/1.4 var(--serif); }
</style>
