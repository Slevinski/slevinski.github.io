<script lang="ts">
  import CurrentWork from '../../lib/CurrentWork.svelte';
  import ReadingPage from '../../lib/ReadingPage.svelte';
  import markdown from '../../content/infrastructure.md?raw';
</script>

<div class="infrastructure">
  <ReadingPage context="site" {markdown} />
</div>
<CurrentWork />

<style>
  .infrastructure { margin-bottom: 2.5rem; }

  .infrastructure :global(h2) {
    margin-top: 2.25rem;
  }

  .infrastructure :global(ul) {
    list-style: none;
    padding: 0;
  }

  .infrastructure :global(li) {
    margin-top: 1rem;
  }

  .infrastructure :global(li a) {
    font-weight: 600;
  }

  .infrastructure :global(li strong) {
    display: inline-block;
    margin-left: 0.35rem;
    padding: 0.05rem 0.5rem;
    border-radius: 0.35rem;
    background: var(--tint);
    color: var(--accent);
    font-size: 0.85rem;
  }
</style>
