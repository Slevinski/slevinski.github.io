<script lang="ts">
  let { github, zenodo }: { github: string; zenodo: string } = $props();
</script>

<span>
  <a href={github}>GitHub <span aria-hidden="true">↗</span></a>
  <a href={zenodo}>Zenodo <span aria-hidden="true">↗</span></a>
</span>

<style>
  a { font-weight: 550; }
  a + a { margin-left: .875rem; }
</style>
