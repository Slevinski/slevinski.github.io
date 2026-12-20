<script lang="ts">
  let { group, items, current }: {
    group: 'topics' | 'reader-paths';
    items: readonly { slug: string; title: string }[];
    current?: string;
  } = $props();
</script>

<h2 id={group === 'topics' ? 'topics' : 'reading'}>{group === 'topics' ? 'Topics' : 'Reading paths'}</h2>
<ul>
  {#each items as item}
    <li><a href="/publications/{group}/{item.slug}/"
      aria-current={current === item.slug ? 'page' : undefined}>{item.title}</a></li>
  {/each}
</ul>

<style>
  [aria-current] { font-weight: 650; color: var(--ink); text-decoration: none; }
  [aria-current]:hover { text-decoration: underline; }
</style>
