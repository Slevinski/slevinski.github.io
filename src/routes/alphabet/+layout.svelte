<script lang="ts">
  import { page } from '$app/state';

  let { children } = $props();
  const destinations = [
    ['/alphabet/', 'Alphabet Viewer'],
    ['/alphabet/reference/', 'Browse All Base Symbols'],
    ['/alphabet/about/', 'About ISWA 2010']
  ];
</script>

<nav class="context" aria-label="Alphabet">
  {#each destinations as [path, title]}
    <a href={path} aria-current={page.url.pathname === path ? 'page' : undefined}>{title}</a>
  {/each}
</nav>
{@render children()}

<style>
  nav { display: flex; flex-wrap: wrap; gap: .25rem 1rem; }
  [aria-current] { color: inherit; font-weight: bold; text-decoration: none; }
</style>
