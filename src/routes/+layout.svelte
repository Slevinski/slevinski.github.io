<script lang="ts">
  import '@fontsource-variable/public-sans';
  import '@fontsource-variable/public-sans/wght-italic.css';
  import '@fontsource-variable/source-serif-4/standard.css';
  import '@fontsource-variable/source-serif-4/standard-italic.css';
  import './site.css';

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
        <a href="/alphabet/">Alphabet Viewer</a>
        <a href="/alphabet/reference/">Browse All Base Symbols</a>
        <a href="/analyzer/">Formal SignWriting Analyzer</a>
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

<footer id="contact">
  <a href="mailto:slevinski@signwriting.org">slevinski@signwriting.org</a>
  <a href="https://github.com/Slevinski">GitHub</a>
  <a href="https://office.signwriting.org/">Sutton SignWriting Office</a>
  <a href="https://www.sutton-signwriting.io/">sutton-signwriting.io</a>
  <a href="https://www.patreon.com/signwriting">Patreon</a>
</footer>
