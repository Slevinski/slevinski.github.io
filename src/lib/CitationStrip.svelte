<script lang="ts">
  import type { Snippet } from 'svelte';

  let { creator, designation, version, source, sourceLabel = 'GitHub source', license, children }: {
    creator: string;
    designation: string;
    version?: string;
    source?: string;
    sourceLabel?: string;
    license?: string;
    children: Snippet;
  } = $props();
</script>

<section aria-label="Citation">
  <div><strong>{creator}</strong> <span>{designation}{version ? ' · ' + version : ''}</span></div>
  <div>{@render children()}</div>
  {#if source}
    <div><a href={source}>{sourceLabel} <span aria-hidden="true">↗</span></a> {license ?? ''}</div>
  {/if}
</section>

<style>
  section, div {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: .375rem .75rem;
  }
  section {
    justify-content: space-between;
    margin: 0;
    padding-block: 1.125rem;
    border-bottom: 1px solid var(--line);
    color: #43506a;
    font: 430 .875rem/1.5 var(--sans);
  }
  strong { color: var(--ink); font-weight: 650; }
  @media (max-width: 55rem) {
    section { font-size: .8125rem; padding-block: .875rem; }
  }
</style>
