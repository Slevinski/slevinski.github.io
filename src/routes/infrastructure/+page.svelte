<script lang="ts">
  import '../resource-rows.css';
  import CurrentWork from '../../lib/CurrentWork.svelte';
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/infrastructure.md?raw';
</script>

<section class="resource-rows" aria-label="Infrastructure">
  <ReadingPage context="site" {markdown} />
</section>
<CurrentWork />

<style>
  :global(main):has(.resource-rows) { max-width: none; }
  section { margin: 0; }
  section > :global(p) { max-width: 72ch; margin: 0 0 2rem; }
  section > :global(p:first-of-type) {
    margin-bottom: .75rem;
    font: 400 clamp(1.125rem, 1.6vw, 1.25rem)/1.6 var(--serif);
  }
</style>
