import { defineConfig } from 'void/config';

// THEME_SCRIPT runs before first paint so the stored dark/light choice applies without a flash.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((t==='system'||!t)&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default defineConfig({
  // `node` builds dist/ssr/index.js (a @hono/node-server entry) so the production build runs locally.
  // VOID_TARGET lets the multi-host-deployment test build the same app for other runtimes.
  target: (process.env.VOID_TARGET as 'node' | 'bun' | 'deno' | 'cloudflare' | undefined) ?? 'node',
  // Prerender pages at build time by default; dynamic pages and `prerender = false` stay SSR.
  // VOID_OUTPUT=server is used by the multi-host test for bun/deno (see feature-tests/README.md).
  output: (process.env.VOID_OUTPUT as 'server' | 'static' | undefined) ?? 'static',
  routing: {
    headers: {
      '/feature-tests/caching/data': ['Cache-Control: public, max-age=5'],
    },
  },
  head: {
    titleTemplate: '%s · Void Svelte Books',
    htmlAttrs: { lang: 'en' },
    bodyAttrs: {
      class: 'bg-surface text-black antialiased dark:bg-surface-dark dark:text-white',
    },
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      {
        name: 'description',
        content: 'Browse two million Goodreads books with Void and Svelte. URL-driven filters and search.',
      },
    ],
    link: [{ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    script: [{ innerHTML: THEME_SCRIPT }],
  },
});
