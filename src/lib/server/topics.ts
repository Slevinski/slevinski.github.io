const files = import.meta.glob<string>('../../content/topics/*.md', {
  eager: true, query: '?raw', import: 'default'
});

export const topics = Object.entries(files).map(([file, markdown]) => ({
  slug: file.split('/').at(-1)!.slice(0, -3),
  title: markdown.split('\n')[0].slice(2),
  markdown
}));
