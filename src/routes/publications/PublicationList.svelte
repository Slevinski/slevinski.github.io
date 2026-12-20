<script module lang="ts">
  export const sections = {
    topics: { id: 'topics', label: 'Topics' },
    'reader-paths': { id: 'reading', label: 'Reading paths' }
  };

  export type PublicationListProps = {
    group: keyof typeof sections;
    items: readonly { slug: string; title: string }[];
    current?: string;
  };
</script>

<script lang="ts">
  let { group, items, current }: PublicationListProps = $props();
</script>

<h2 id={sections[group].id}>{sections[group].label}</h2>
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
