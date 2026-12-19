<script lang="ts">
  import type { selectDocument } from '../../../../lib/server/document';

  type Entry = Awaited<ReturnType<typeof selectDocument>>['entry'];
  let { base, entry, view, routeKey = '0' }: {
    base: string;
    entry: Entry;
    view?: string;
    routeKey?: string;
  } = $props();
</script>

<a href={base + 'presentation/' + routeKey + '/'} aria-current={view === 'presentation' ? 'page' : undefined}>{view ? 'Presentation' : 'View presentation'}</a>
{#if entry.graph}
  · <a href={base + 'graph/' + routeKey + '/'} aria-current={view === 'graph' ? 'page' : undefined}>{view ? 'Graph' : 'Explore graph'}</a>
{/if}
{#if entry.links.length}
  · <a href={base + 'links/' + routeKey + '/'} aria-current={view === 'links' ? 'page' : undefined}>{view ? 'Links' : 'Collected links'}</a>
{/if}
