<script lang="ts">
  let { items }: { items: { slug: string; title: string; annotation: string }[] } = $props();
</script>

<ol>
  {#each items as series, index}
    <li>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <a href="/publications/{series.slug}/">{series.title}</a>
      <p>{series.annotation}</p>
    </li>
  {/each}
</ol>

<style>
  ol {
    margin: 1.5rem 0 0;
    border-top: 2px solid var(--ink);
    padding: 0;
    list-style: none;
  }

  li {
    position: relative;
    padding: .9375rem 0 .9375rem 2.375rem;
    border-top: 1px solid var(--line);
  }

  li span {
    top: .9375rem;
    position: absolute;
    left: 0;
    color: var(--accent);
    font: 600 .8125rem/1.9 monospace;
  }

  li a { font: 580 1.1875rem/1.25 var(--serif); letter-spacing: -.015em; text-decoration: none; }
  li a:hover, li a:focus-visible { text-decoration: underline; }
  li p { margin: 0; font-size: .875rem; color: #43506a; }

  @media (min-width: 65rem) {
    li { display: grid; grid-template-columns: 1fr 1.2fr; gap: 1.125rem; align-items: baseline; }
  }

  @media (max-width: 40rem) {
    li { padding-left: 2rem; }
  }
</style>
