import { key2swu, swu2key } from '@sutton-signwriting/core/convert';
import categories from './inventory.json';

export { categories };
export const bases = categories.flatMap(category => category.groups.flatMap(group =>
  group.bases.map(base => ({ ...base, category, group }))
));

export function codePoint(key: string) {
  return 'U+' + key2swu(key).codePointAt(0)!.toString(16).toUpperCase();
}

export function symbolKey(input: string) {
  const match = /^s([1-3][a-f0-9]{2})([0-5][a-f0-9])?$/i.exec(input);
  if (!match) return;
  const key = 'S' + match[1].toLowerCase();
  if (bases.some(base => base.key === key)) return key + (match[2]?.toLowerCase() ?? '00');
}

export function selection(hash: string) {
  const parts = hash.slice(1).split('/');
  const section = parts[0] === 'iswa';
  if (section) parts.shift();
  const mode = parts[0] === 'swu' ? 'swu' : 'key';
  const symbol = parts.map(symbolKey).findLast(Boolean);
  const base = bases.find(item => item.key === symbol?.slice(0, 4))
    ?? bases.find(item => parts.includes(item.category.id)) ?? bases[0];
  return { section, mode, base, symbol: symbol ?? base.key + '00' };
}

export function lookup(input: string) {
  const query = input.trim().toLowerCase();
  if (!query) return [];
  const hex = /^(?:u\+)?([a-f0-9]{5})$/.exec(query);
  const character = hex ? String.fromCodePoint(parseInt(hex[1], 16)) : query;
  const key = symbolKey(query) ?? (/^[\u{40001}-\u{4f480}]$/u.test(character)
    ? symbolKey(swu2key(character)) : undefined);
  if (key) return [key];

  const exact = bases.filter(base => base.name.toLowerCase() === query);
  const matches = exact.length ? exact : bases.filter(base => base.name.toLowerCase().includes(query));
  return matches.map(base => base.key + '00');
}
