<script lang="ts">
  import { marked } from 'marked';
  import markdown from '../content/current-work.md?raw';

  const [date, ...paragraphs] = markdown.trim().split(/\r?\n\r?\n/);
  const updated = new Date(date).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
</script>

<aside aria-labelledby="current-work">
  <h2 id="current-work">Current Work</h2>
  <time datetime={date}>{updated}</time>
  {@html marked.parse(paragraphs.join('\n\n'), { async: false })}
</aside>

<style>
  aside {
    margin-top: 2.5rem;
    border-left: 4px solid #086762;
    padding: clamp(1rem, 3vw, 1.5rem);
    background: #edf3ed;
  }

  time {
    display: block;
    margin-top: 0.5rem;
    color: #17554f;
    font-weight: 600;
  }

  aside :global(p:last-child) {
    margin-bottom: 0;
  }
</style>
