// claimedLabel is this port's own classification (see feature-tests/README.md for the rules).
export const FEATURES = {
	'css-inlining': {
		claimedLabel: 'first-party',
		method:
			'Svelte built-in <svelte:options css="injected" /> (compiler inlines component CSS as <style> in SSR head) + Void `export const layout = false` to drop the app stylesheet. Void documents no CSS inlining. https://svelte.dev/docs/svelte/svelte-options , https://void.cloud/guide/pages-routing/layouts',
	},
	'font-optimization': {
		claimedLabel: 'third-party',
		method:
			'@fontsource-variable/geist (self-hosted, font-display: swap) + <svelte:head> <link rel=preload as=font> using a Vite ?url import. Void has no font API. https://fontsource.org/docs/getting-started/install , https://void.cloud/guide/pages-routing/head',
	},
	'image-pipeline': {
		claimedLabel: 'third-party',
		method:
			'@unpic/svelte <Image cdn="ipx" layout="fixed"> + ipx/sharp behind a Void route (routes/ipx/[...path].ts). Void has no image API. https://unpic.pics/img/svelte , https://void.cloud/guide/server-routing',
	},
	caching: {
		claimedLabel: 'first-party',
		method:
			'void.config.ts routing.headers Cache-Control on a routes/ endpoint, verified by browser HTTP cache reuse. ISR (`revalidate`) is Cloudflare-only and not used on target node. https://void.cloud/guide/edge/headers , https://void.cloud/guide/edge/revalidation',
	},
	'route-prefetching': {
		claimedLabel: 'first-party',
		method: '@void/svelte <Link prefetch="hover">. https://void.cloud/reference/api/pages#prefetching',
	},
	islands: {
		claimedLabel: 'first-party',
		method:
			"Void island page (islands.island.svelte) + import Counter from './_IslandCounter.svelte' with { island: 'load' }. https://void.cloud/guide/pages-routing/islands",
	},
	'render-modes': {
		claimedLabel: 'first-party',
		method:
			"void.config.ts output: 'static' (build-time prerender) + `export const prerender = false` (SSR) + `export const ssr = false` (CSR) in .server.ts. https://void.cloud/guide/ssg , https://void.cloud/guide/pages-routing/overview",
	},
	reactivity: {
		claimedLabel: 'first-party',
		method: 'Svelte 5 runes ($state) via @void/svelte; component script runs once. https://svelte.dev/docs/svelte/$state',
	},
	'bundle-analysis': {
		claimedLabel: 'third-party',
		method:
			'rollup-plugin-visualizer in vite.config.ts behind ANALYZE=1 (client environment only). Void documents no analyzer. https://github.com/btd/rollup-plugin-visualizer',
	},
	'third-party-scripts': {
		claimedLabel: 'manual',
		method:
			"Hand-written deferred tag through Void defineHead({ script: [{ src, defer: '' }] }); Void has no third-party script API (no Partytown integration). https://void.cloud/guide/pages-routing/head",
	},
	'multi-host-deployment': {
		claimedLabel: 'first-party',
		method:
			"void.config.ts `target` ('node' | 'bun' | 'deno' | 'cloudflare'), switched by VOID_TARGET env. https://void.cloud/reference/config#target , https://void.cloud/integrations/nodejs-bun-deno",
	},
	'streaming-ssr': {
		claimedLabel: 'first-party',
		method: "Void loader `defer()` deferred prop streamed in the same response. https://void.cloud/guide/pages-routing/loaders#deferred-props",
	},
	'early-hints': {
		claimedLabel: 'manual',
		method:
			'Void sends no 103 / Link header; hand-written middleware/10.early-hints.ts copies stylesheet + modulepreload URLs into a Link header. https://void.cloud/guide/server-routing#middleware',
	},
};
