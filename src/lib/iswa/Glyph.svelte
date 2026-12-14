<script lang="ts" module>
  export const ready = import.meta.env.SSR ? undefined : Promise.all([
      import('@sutton-signwriting/sgnw-components/dist/components/fsw-symbol.js'),
      import('@sutton-signwriting/font-ttf'),
      document.fonts.load('30px SuttonSignWritingLine'),
      document.fonts.load('30px SuttonSignWritingFill')
    ]).then(([component, { font }]) => {
      // The standalone component checks this flag before measuring the glyph.
      Object.assign(window, { sgnw: true });
      component.defineCustomElement();
      return font;
    });
</script>

<script lang="ts">
  let { symbol }: { symbol: string } = $props();
</script>

<fsw-symbol {symbol} aria-hidden="true"></fsw-symbol>

<style>
  @font-face {
    font-family: SuttonSignWritingLine;
    src: url('@sutton-signwriting/font-ttf/font/SuttonSignWritingLine.ttf');
  }
  @font-face {
    font-family: SuttonSignWritingFill;
    src: url('@sutton-signwriting/font-ttf/font/SuttonSignWritingFill.ttf');
  }
  fsw-symbol { display: inline-flex; color: black; background: white; }
  fsw-symbol :global(svg) { max-width: 100%; height: auto; }
</style>
