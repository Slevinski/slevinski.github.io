import { readdirSync } from 'node:fs';

export function load() {
  const hands: Record<string, string[]> = {};
  for (const file of readdirSync('static/iswa-hands/bw').sort()) {
    if (!file.endsWith('.png')) continue;
    const base = file.slice(0, 4);
    (hands[base] ??= []).push(file.slice(0, -4));
  }
  return { hands };
}
