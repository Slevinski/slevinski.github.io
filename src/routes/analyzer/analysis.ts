import { parse as parseSwu } from '@sutton-signwriting/core/swu';
import { compose, parse } from '@sutton-signwriting/core/fsw';
import { fsw2swu, key2swu, swu2fsw } from '@sutton-signwriting/core/convert';

function parseUnit(input: string) {
  const fsw = swu2fsw(input);
  const sign = parse.sign(fsw);
  const symbol = parse.symbol(fsw);
  let kind: 'sign' | 'symbol';
  let swu: string;
  if (sign.box && compose.sign(sign) === fsw) {
    kind = 'sign';
    swu = fsw2swu(fsw);
  } else if (symbol.symbol && compose.symbol(symbol) === fsw) {
    kind = 'symbol';
    swu = symbol.coord ? fsw2swu(fsw) : key2swu(symbol.symbol) + (symbol.style ?? '');
  } else return;

  if (swu === fsw || swu2fsw(swu) !== fsw) return;
  // Only send the parsed SignWriting geometry to the SVG renderer.
  const geometry = kind === 'sign' && !sign.spatials?.length ? null : fsw.split('-')[0];
  if (input === fsw) return { kind, geometry, encoding: 'FSW', equivalent: swu };
  if (input === swu) return { kind, geometry, encoding: 'SWU', equivalent: fsw };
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
  let equivalent = '';
  for (const part of input.split(/(\s+)/).flatMap(splitPassage)) {
    if (!part.trim()) {
      equivalent += part;
      continue;
    }
    const item = parseUnit(part);
    if (!item || (units.length && item.encoding !== units[0].encoding)) return;
    units.push(item);
    equivalent += item.equivalent;
  }
  if (!units.length) return;
  const { encoding, kind } = units[0];
  return {
    encoding, units, equivalent,
    kind: units.length > 1 ? 'passage' : kind,
    target: encoding === 'FSW' ? 'SWU' : 'FSW'
  };
}
