<script lang="ts">
  import '@fontsource-variable/public-sans';
  import '@fontsource-variable/public-sans/wght-italic.css';
  import '@fontsource-variable/source-serif-4/standard.css';
  import '@fontsource-variable/source-serif-4/standard-italic.css';
  import './site.css';
  import { page } from '$app/state';
  import { marked } from 'marked';
  import contact from '../content/home-contact.md?raw';
  import ToolLinks from '../lib/ToolLinks.svelte';

  let { children } = $props();
</script>

<header id="home" data-sveltekit-reload>
  <div class="masthead">
    <a class="identity" href="/">
      <img src="/steve-slevinski.jpg" width="46" height="46" alt="" />
      Steve Slevinski
    </a>
    <nav aria-label="Main">
      <a href="/my-story/">About</a>
      <a href="/publications/">Publications</a>
      <a href="/infrastructure/">Infrastructure</a>
      <button popovertarget="tools">Tools</button>
      <div id="tools" popover>
        <ToolLinks />
        <a href="https://www.sutton-signwriting.io/">Technology and Software <span aria-hidden="true">↗</span></a>
      </div>
      <a href="/support/">Support</a>
    </nav>
    <div class="utilities">
      <a href="/search/" aria-label="Search" title="Search">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.6" fill="none">
          <circle cx="8" cy="8" r="6" />
          <path d="m12.5 12.5 5 5" />
        </svg>
      </a>
      <a href="/#contact">Contact</a>
    </div>
  </div>
</header>

<main>
  {@render children()}
</main>

{#snippet resources()}
  <a href="https://signwriting.org/">signwriting.org</a>
  <a href="https://office.signwriting.org/" title="Coordination, correspondence and partnerships">Sutton SignWriting Office</a>
  <a href="https://www.sutton-signwriting.io/">sutton-signwriting.io</a>
  <a href="https://signbank.org/sp20/">SignPuddle</a>
  <a href="https://github.com/sutton-signwriting">GitHub</a>
  <a href="https://www.patreon.com/signwriting">Patreon</a>
{/snippet}

{#if page.route.id === '/'}
  <footer id="contact" class="contact">
    <h2>Contact</h2>
    <div>
      {@html marked.parse(contact, { async: false })}
      <div class="resources">{@render resources()}</div>
    </div>
    <a href="#home">Back to top <span aria-hidden="true">↑</span></a>
  </footer>
{:else}
  <footer id="contact">
    <a href="mailto:slevinski@signwriting.org">slevinski@signwriting.org</a>
    <div class="resources">{@render resources()}</div>
  </footer>
{/if}

<style>
  .contact {
    display: grid;
    align-items: baseline;
    gap: clamp(1.125rem, 3vw, 2.75rem);
    padding-block: 2.5rem;
    font-size: 1rem;
  }

  .contact :global(p) { margin: 0 0 .7rem; }
  .contact :global(a) { font-weight: 550; }
  .contact > a { font-size: .875rem; white-space: nowrap; }
  .resources { display: flex; flex-wrap: wrap; gap: .375rem 1rem; }

  @media (min-width: 65rem) {
    .contact { grid-template-columns: auto 1fr auto; }
  }
</style>
