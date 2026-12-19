<script lang="ts">
  import type { selectDocument } from '../../../../lib/server/document';

  type Entry = Awaited<ReturnType<typeof selectDocument>>['entry'];
  let { base, entry, view, routeKey = '0', graphKey = routeKey }: {
    base: string;
    entry: Entry;
    view?: string;
    routeKey?: string;
    graphKey?: string;
  } = $props();
</script>

<a href={base + 'presentation/' + routeKey + '/'} aria-current={view === 'presentation' ? 'page' : undefined}>Presentation</a>
{#if entry.graph}
  <a href={base + 'graph/' + graphKey + '/'} aria-current={view === 'graph' ? 'page' : undefined}>Graph</a>
{/if}
{#if entry.links.length}
  <a href={base + 'links/' + routeKey + '/'} aria-current={view === 'links' ? 'page' : undefined}>{view ? 'Links' : 'Collected links'}</a>
{/if}
