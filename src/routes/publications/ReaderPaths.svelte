<script lang="ts">
  let { paths, current }: {
    paths: { slug: string; title: string }[];
    current?: string;
  } = $props();
</script>

<section>
  <h2 id="reading">Reader paths</h2>
  <ul>
    {#each paths as path}
      <li><a href="/publications/reader-paths/{path.slug}/"
        aria-current={current === path.slug ? 'page' : undefined}>{path.title}</a></li>
    {/each}
  </ul>
</section>

<style>
  [aria-current] { font-weight: bold; }
</style>
