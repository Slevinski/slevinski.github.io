<script lang="ts">
  import ReadingHead from '../../lib/ReadingHead.svelte';
</script>

<ReadingHead title="Search · Steve Slevinski" preview="Find a Series, entry or document by title or by words in the text." />
<svelte:head>
  <script defer src="/search.js"></script>
</svelte:head>

<h1>Search</h1>
<search>
  <label>Search the site
    <input type="search" name="query" autocomplete="off" />
  </label>
  <label>Kind
    <select name="kind">
      <option value="all">All</option>
      <option value="section">Section</option>
      <option value="page">Page</option>
      <option value="series">Series</option>
      <option value="entry">Entry</option>
      <option value="primary-document">Primary document</option>
      <option value="companion-document">Companion document</option>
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
    border: 1px solid #64847f;
    border-radius: 0.25rem;
    background: white;
  }
  ul { padding: 0; list-style: none; }
  ul :global(li) { padding: 0.8rem 0; border-top: 1px solid #b8c6bd; }
  ul :global(a) { display: block; font: 1.35rem/1.4 Georgia, serif; }
</style>
