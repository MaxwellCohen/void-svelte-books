import { defineConfig } from 'void/config';

// THEME_SCRIPT runs before first paint so the stored dark/light choice applies without a flash.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||((t==='system'||!t)&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default defineConfig({
  // Default Void target: Cloudflare Workers, deployed with `void deploy`.
  cloudflare: { name: 'void-svelte-books', workers_dev: true, preview_urls: false, routes: [] },
  worker: { compatibility_date: '2026-11-01', compatibility_flags: ['nodejs_compat'] },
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
