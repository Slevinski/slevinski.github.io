import './fonts.css';

export const fonts = import.meta.env.SSR ? undefined : Promise.all([
  import('@sutton-signwriting/font-ttf'),
  document.fonts.load('30px SuttonSignWritingLine'),
  document.fonts.load('30px SuttonSignWritingFill')
]).then(([renderer]) => renderer);
