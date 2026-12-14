<script lang="ts">
  import { page } from '$app/state';

  let { children } = $props();
  const destinations = [
    ['/alphabet/', 'Alphabet Viewer'],
    ['/alphabet/reference/', 'Base Symbol Reference'],
    ['/alphabet/about/', 'About ISWA 2010']
  ];
</script>

<nav aria-label="Alphabet">
  {#each destinations as [path, title]}
    <a href={path} aria-current={page.url.pathname === path ? 'page' : undefined}>{title}</a>
  {/each}
</nav>
{@render children()}

<style>
  nav { display: flex; flex-wrap: wrap; gap: .5rem 1.5rem; margin-bottom: 1.5rem; }
  [aria-current] { color: inherit; font-weight: bold; text-decoration: none; }
</style>
