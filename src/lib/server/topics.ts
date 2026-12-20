const files = import.meta.glob<string>('../../content/topics/*.md', {
  eager: true, query: '?raw', import: 'default'
});

export const topics = Object.entries(files).map(([file, contents]) => {
  const [heading, introduction, ...body] = contents.trim().split(/\r?\n\r?\n/);
  return {
    slug: file.split('/').at(-1)!.slice(0, -3),
    title: heading.slice(2),
    introduction,
    markdown: body.join('\n\n')
  };
});

export const topicLinks = topics.map(({ slug, title }) => ({ slug, title }));
