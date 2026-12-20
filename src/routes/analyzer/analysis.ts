import { parse as parseSwu } from '@sutton-signwriting/core/swu';
import { compose, isType, parse } from '@sutton-signwriting/core/fsw';
import { fsw2swu, key2swu, swu2fsw } from '@sutton-signwriting/core/convert';
import { re } from '@sutton-signwriting/core/style';

// A style can contain space-separated class names. Keep those spaces inside the segment.
const stylePattern = (re as { full: string }).full;
const passageParts = new RegExp(String.raw`\s+|(?:${stylePattern}|[^\s-])+`, 'g');

function appearance(style: string) {
  // The validated style is -general-perSymbol-classes!id!. Keep the visual
  // sections verbatim because recomposing can shorten color names to hex.
  return style.split('-', 3).join('-');
}

function parseUnit(input: string) {
  const fsw = swu2fsw(input);
  const sign = parse.sign(fsw);
  const symbol = parse.symbol(fsw);
  const style = sign.style ?? symbol.style ?? '';
  const spelling = fsw.slice(0, fsw.length - style.length);
  let segment;
  let swu: string;
  if (sign.box && compose.sign(sign) === fsw) {
    segment = {
      kind: 'sign' as const, box: sign.box, max: sign.max, sequence: sign.sequence,
      symbols: sign.spatials ?? [], geometry: sign.spatials ? spelling + appearance(style) : null
    };
    swu = fsw2swu(spelling) + style;
  } else if (symbol.symbol && compose.symbol(symbol) === fsw) {
    const kind: 'punctuation' | 'symbol' = isType(symbol.symbol, 'punctuation') ? 'punctuation' : 'symbol';
    segment = {
      kind, coord: symbol.coord, symbols: [{ symbol: symbol.symbol, coord: symbol.coord }],
      geometry: symbol.symbol + appearance(style)
    };
    swu = (symbol.coord ? fsw2swu(spelling) : key2swu(symbol.symbol)) + style;
  } else return;

  if (swu === fsw || swu2fsw(swu) !== fsw) return;
  if (input === fsw) return { ...segment, style, encoding: 'FSW', equivalent: swu };
  if (input === swu) return { ...segment, style, encoding: 'SWU', equivalent: fsw };
}

function splitPassage(part: string) {
  // The package can skip unfamiliar text. Only split when it accounts for every character.
  const signs = parse.text(part);
  if (signs.length > 1 && signs.join('') === part) return signs;
  const unicode = parseSwu.text(part);
  return unicode.length > 1 && unicode.join('') === part ? unicode : [part];
}

export function analyze(input: string) {
  const units = [];
  const counts = { sign: 0, symbol: 0, punctuation: 0 };
  let equivalent = '';
  let offset = 0;
  for (const part of (input.match(passageParts) ?? []).flatMap(splitPassage)) {
    offset += part.length;
    if (!part.trim()) {
      equivalent += part;
      continue;
    }
    const item = parseUnit(part);
    if (!item || (units.length && item.encoding !== units[0].encoding)) return;
    // Each spatial key and coordinate takes 13 ASCII or 6 UTF-16 code units.
    // Standalone symbols have a single endpoint, just before any style.
    const end = offset - item.style.length;
    const size = item.encoding === 'FSW' ? 13 : 6;
    const symbolEnds = item.symbols.map((_, i) => end - (item.symbols.length - i - 1) * size);
    units.push({ ...item, raw: part, symbolEnds });
    counts[item.kind]++;
    equivalent += item.equivalent;
  }
  if (!units.length) return;
  const { encoding, kind } = units[0];
  return {
    encoding, units, counts, equivalent,
    kind: units.length > 1 ? 'passage' as const : kind,
    target: encoding === 'FSW' ? 'SWU' : 'FSW'
  };
}

export type Analysis = NonNullable<ReturnType<typeof analyze>>;
export type SegmentKind = Analysis['units'][number]['kind'];
