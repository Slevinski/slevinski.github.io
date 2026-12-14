import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';

// US SignPuddle (sgn4), entries 3309 and 4204 respectively.
const spellings = {
  SIGN: 'AS10011S10019S2e704S2e748M525x535S2e748483x510S10011501x466S2e704510x500S10019476x475',
  WRITING: 'AS1eb20S15a37S20e00S26a07M529x525S15a37470x491S1eb20489x506S20e00500x491S26a07508x475'
};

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
  return { caption, svg };
});
