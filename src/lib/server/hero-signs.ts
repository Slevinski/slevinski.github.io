import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import { spellings } from '../home-signs';

// Outline the glyphs once so home doesn't download the two full Alphabet fonts.
const require = createRequire(import.meta.url);
const { fsw }: typeof import('@sutton-signwriting/font-ttf') = require('@sutton-signwriting/font-ttf');
const fontFiles = ['Fill', 'Line'].map(face =>
  require.resolve(`@sutton-signwriting/font-ttf/font/SuttonSignWriting${face}.ttf`)
);

export const heroSigns = Object.entries(spellings).map(([caption, sign]) => {
  const svg = new Resvg(fsw.signSvg(sign), {
    font: { fontFiles, loadSystemFonts: false }
  }).toString();
  return { caption, svg, href: `/analyzer/#fsw/${sign}` };
});
