import type { Analysis } from './analysis';

// The renderer groups each spatial symbol's fill and outline in source order.
// Reveal those groups in the complete sign's coordinate system.
function* symbolReveals(result: Analysis, preview: HTMLElement) {
  for (const [index, unit] of result.units.entries()) {
    if (!unit.geometry) continue;
    const container = result.kind === 'passage' ? preview.children[index] : preview;
    const drawing = container.querySelector('svg');
    if (!drawing) continue;
    const nodes = unit.kind === 'sign' ? drawing.querySelectorAll('g') : [drawing];
    for (const [i, node] of nodes.entries()) {
      yield { drawing, node, end: unit.symbolEnds[i] };
    }
  }
}

export function animate(input: string, result: Analysis, playback: HTMLPreElement,
  preview: HTMLElement, onFinish: () => void) {
  const steps = Array.from(symbolReveals(result, preview));
  const characters = input[Symbol.iterator]();
  let next = 0;
  let typed = '';
  for (const { node } of steps) node.style.visibility = 'hidden';
  preview.scrollLeft = 0;
  playback.textContent = '';

  const timer = window.setInterval(() => {
    typed += characters.next().value;
    playback.textContent = typed;
    playback.scrollTop = playback.scrollHeight;
    if (next < steps.length && typed.length >= steps[next].end) {
      const { node, drawing } = steps[next++];
      node.style.visibility = '';
      const box = drawing.getBoundingClientRect();
      const view = preview.getBoundingClientRect();
      if (box.left < view.left) preview.scrollLeft += box.left - view.left - 16;
      else if (box.right > view.right) preview.scrollLeft += box.right - view.right + 16;
    }
    if (typed.length === input.length) finish();
  }, result.encoding === 'SWU' ? 48 : 20);

  function finish() {
    clearInterval(timer);
    for (const { node } of steps) node.style.visibility = '';
    playback.textContent = '';
    onFinish();
  }
  return finish;
}
