<script lang="ts">
  import './site.css';

  let { children } = $props();
</script>

<header id="home">
  <a href="/">Steve Slevinski</a>
  <nav aria-label="Main">
    <a href="/my-story/">My Story</a>
    <a href="/alphabet/">Alphabet</a>
    <a href="/infrastructure/">Infrastructure</a>
    <a href="/publications/">Publications</a>
    <a href="/support/">Support</a>
  </nav>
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
