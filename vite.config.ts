import { isLegacyFragment } from './src/lib/legacy.ts';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit({
    adapter: adapter(),
    prerender: {
      handleMissingId({ path, id, message }) {
        // Home routes Legacy Links in the browser. The artifact check verifies the exact fixture address.
        if (path === '/' && isLegacyFragment(id)) return;
        if (path === '/alphabet/' && /^key\/[a-z-]+\/S[0-9a-f]{3}\/S[0-9a-f]{5}$/.test(id)) return;
        throw new Error(message);
      }
    }
  })]
});
