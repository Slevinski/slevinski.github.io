import { key2swu, swu2key } from '@sutton-signwriting/core/convert';
import categories from './inventory.json';

export { categories };
export const bases = categories.flatMap(category => category.groups.flatMap(group =>
  group.bases.map(base => ({ ...base, category, group }))
));
const byKey = new Map(bases.map(base => [base.key, base]));

export function symbolForm(symbol: string) {
  const fill = symbol[4];
  const turn = symbol[5];
  const rotation = parseInt(turn, 16);
  const hand = symbol.slice(0, 5) + '0';
  const transform = `rotate(${rotation % 8 * (rotation < 8 ? -45 : 45)}deg) scaleX(${rotation < 8 ? 1 : -1})`;
  return { fill, turn, hand, transform };
}

export function handImage(key: string) {
  return '/iswa-hands/bw/' + key + '.png';
}

export function codePoint(key: string) {
  return 'U+' + key2swu(key).codePointAt(0)!.toString(16).toUpperCase();
}

// Some bases have no fill-zero glyph. Only an explicit variant overrides the representative.
function resolveSymbol(input: string) {
  const match = /^s([1-3][a-f0-9]{2})([0-5][a-f0-9])?$/i.exec(input);
  if (!match) return;
  const base = byKey.get('S' + match[1].toLowerCase());
  if (!base) return;
  const symbol = match[2] ? base.key + match[2].toLowerCase() : base.representative;
  return { base, symbol, key: input };
}

function parseSelection(hash: string) {
  const parts = hash.slice(1).split('/');
  const section = parts[0] === 'iswa';
  if (section) parts.shift();
  const mode = parts[0] === 'swu' ? 'swu' : 'key';
  const selected = parts.map(resolveSymbol).findLast(item => item !== undefined);
  const base = selected?.base ?? bases.find(item => parts.includes(item.category.id)) ?? bases[0];
  // A group key selects its first base in the viewer but leaves the reference query empty.
  const hasGroup = parts.some(part => part.toLowerCase() === base.group.key.toLowerCase());
  const hasSymbol = selected && selected.key.toLowerCase() !== base.group.key.toLowerCase();
  return { section, mode, base, symbol: selected?.symbol ?? base.representative,
    hasCategory: parts.includes(base.category.id), hasGroup, hasSymbol };
}

export function selection(hash: string) {
  const { section, mode, base, symbol } = parseSelection(hash);
  return { section, mode, base, symbol, ...symbolForm(symbol) };
}

export function viewerHash(key: string, mode: string) {
  const { base, symbol } = resolveSymbol(key)!;
  return [mode, base.category.id, base.group.key, symbol].join('/');
}

export function lookupSymbol(query: string) {
  const hex = /^(?:u\+)?([a-f0-9]{5})$/.exec(query);
  const character = hex ? String.fromCodePoint(parseInt(hex[1], 16)) : query;
  return resolveSymbol(/^[\u{40001}-\u{4f480}]$/u.test(character) ? swu2key(character) : query);
}

export function lookup(input: string) {
  const query = input.trim().toLowerCase();
  if (!query) return [];
  const selected = lookupSymbol(query);
  if (selected) return [selected];

  const exact = bases.filter(base => base.name.toLowerCase() === query);
  const matches = exact.length ? exact : bases.filter(base => base.name.toLowerCase().includes(query));
  return matches.map(base => ({ base, symbol: base.representative }));
}

export function referenceFilters(hash: string) {
  const [path, search] = hash.split('?');
  const { mode, base, symbol, hasCategory, hasGroup, hasSymbol } = parseSelection(path);
  return {
    mode,
    category: hasSymbol || hasCategory ? base.category.id : '',
    group: hasSymbol || hasGroup ? base.group.key : '',
    query: new URLSearchParams(search).get('q') ?? (hasSymbol ? symbol : '')
  };
}

export function referenceHash({ mode, category, group, query }: ReturnType<typeof referenceFilters>) {
  const path = [mode, category, group].filter(Boolean).join('/');
  return path + (query ? '?' + new URLSearchParams({ q: query }) : '');
}
