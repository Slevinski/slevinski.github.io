import { defineParams } from '@sveltejs/kit/params';

export const seriesSlugs = [
  'foundations',
  'evidence-and-adoption',
  'signed-language-writing-critical-review',
  'writing-and-representation',
  'formal-signwriting',
  'language-and-literacy-research',
  'infrastructure-and-program',
  'unicode-and-signwriting'
];

export const params = defineParams({
  series: slug => seriesSlugs.includes(slug) ? slug : undefined
});
