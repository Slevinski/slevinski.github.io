import type { Analysis } from './analysis';

// The renderer groups each spatial symbol's fill and outline in source order.
// Reveal those groups in the complete sign's coordinate system.
function* symbols(input: string, result: Analysis, preview: HTMLElement) {
  let offset = 0;
  for (const [index, unit] of result.units.entries()) {
    offset = input.indexOf(unit.raw, offset) + unit.raw.length;
    if (!unit.geometry) continue;
    const container = result.kind === 'passage' ? preview.children[index] : preview;
    const drawing = container.querySelector('svg');
    if (!drawing) continue;
    const end = offset - unit.style.length;
    if (unit.kind !== 'sign') {
      yield { drawing, node: drawing, end };
      continue;
    }
    // A key and coordinate occupy 13 ASCII or 6 UTF-16 code units.
    const size = unit.encoding === 'FSW' ? 13 : 6;
    const groups = drawing.querySelectorAll('g');
    for (const [i, node] of groups.entries()) {
      yield { drawing, node, end: end - (groups.length - i - 1) * size };
    }
  }
}

export function animate(input: string, result: Analysis, editor: HTMLTextAreaElement,
  preview: HTMLElement, onFinish: () => void) {
  const steps = Array.from(symbols(input, result, preview));
  const characters = input[Symbol.iterator]();
  const { selectionStart, selectionEnd, selectionDirection, scrollTop } = editor;
  let next = 0;
  let typed = '';
  for (const { node } of steps) node.style.visibility = 'hidden';
  preview.scrollLeft = 0;
  editor.value = '';

  const timer = window.setInterval(() => {
    typed += characters.next().value;
    editor.value = typed;
    editor.scrollTop = editor.scrollHeight;
    if (next < steps.length && typed.length >= steps[next].end) {
      const { node, drawing } = steps[next++];
      node.style.visibility = '';
      const overflow = drawing.getBoundingClientRect().right - preview.getBoundingClientRect().right;
      if (overflow > 0) preview.scrollLeft += overflow + 16;
    }
    if (typed.length === input.length) finish();
  }, result.encoding === 'SWU' ? 48 : 20);

  function finish() {
    clearInterval(timer);
    for (const { node } of steps) node.style.visibility = '';
    editor.value = input;
    editor.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
    editor.scrollTop = scrollTop;
    onFinish();
  }
  return finish;
}
