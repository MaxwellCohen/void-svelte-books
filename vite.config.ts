import tailwindcss from '@tailwindcss/vite';
import { voidSvelte } from '@void/svelte/plugin';
import { defineConfig } from 'vite';
import { voidPlugin } from 'void';
import { visualizer } from 'rollup-plugin-visualizer';

// ANALYZE=1 writes a treemap of the client bundle to dist/stats/client.html.
const analyze = process.env.ANALYZE
  ? [{ ...visualizer({ filename: 'dist/stats/client.html', gzipSize: true }), applyToEnvironment: (e: { name: string }) => e.name === 'client' }]
  : [];

export default defineConfig({
  plugins: [tailwindcss(), voidPlugin(), voidSvelte(), ...analyze],
});
