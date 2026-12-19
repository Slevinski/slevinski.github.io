<script lang="ts">
  import { marked } from 'marked';
  import brief from '../content/home-brief.md?raw';
  import introduction from '../content/home-publications.md?raw';
  import type { PageData } from './$types';

  let { release }: { release: PageData['release'] } = $props();
</script>

<section id="research" aria-labelledby="platform">
  <h2 id="platform">{release.title}</h2>
  {@html marked.parse(introduction, { async: false })}
  <div class="sources">
    <div>
      <strong>Complete release {release.version}</strong>
      <a href={release.github}>GitHub <span aria-hidden="true">↗</span></a>
      <a href={release.zenodo}>Zenodo <span aria-hidden="true">↗</span></a>
    </div>
    <span>{@html marked.parseInline(brief.trim(), { async: false })}</span>
  </div>
  <ol>
    {#each release.series as series, index}
      <li>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <a href="/publications/{series.slug}/">{series.title}</a>
        <p>{series.annotation}</p>
      </li>
    {/each}
  </ol>
</section>

<style>
  section { margin: 0; padding-block: 2.5rem; }
  section > :global(p) { margin: .75rem 0; }
  .sources {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    font-size: .875rem;
  }

  strong { display: block; margin-bottom: .25rem; }
  .sources :global(a) { font-weight: 550; }
  .sources a + a { margin-left: .875rem; }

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

  @media (width < 65rem) {
    .sources { display: grid; justify-content: start; }
  }

  @media (max-width: 40rem) {
    section { padding-block: 1.875rem; }
    li { padding-left: 2rem; }
  }
</style>
