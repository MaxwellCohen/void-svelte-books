# Feature tests

`npm run test:features` builds the app, serves the production build (`node dist/ssr/index.js`) on
port 4331 (`FT_PORT`, 4330-4339), runs every spec in `specs/` with `playwright-core` and the system
Chrome (`/home/maxc/.local/bin/google-chrome`), runs the two build-only specs, rebuilds the default
node target, and writes `results.json`.

Each spec is a plain module whose default export returns an evidence string or throws the failure
reason. `features.mjs` holds each feature's `claimedLabel` and `method`. Labels: first-party (a Void
API/config, an `@void/*` package, or a Svelte built-in), experimental (flagged Void option),
third-party (a non-Void package), manual (hand-written). Test pages live under `pages/feature-tests/`.

| Spec | What it checks |
| --- | --- |
| css-inlining | `/feature-tests/css-inlining` has an inline `<style>` with the route rule and no `<link rel=stylesheet>` |
| font-optimization | Geist loads from this origin, every `@font-face` has `font-display`, a `preload as=font` link exists, no Google Fonts requests |
| image-pipeline | `<img>` has width/height and a 2+ width `srcset`, the offscreen image is `loading=lazy`, a srcset URL returns webp from ipx |
| caching | the data endpoint sends `Cache-Control: public, max-age=5`; a second browser fetch reuses the response, a fetch after 6s does not |
| route-prefetching | hovering the `Link` requests the target page before the click, then navigation is client-side |
| islands | the island counter hydrates and counts; no loaded JS (file or inline) contains the static component's marker |
| render-modes | the prerendered HTML file exists with a build-time stamp; the SSR stamp changes per request; the CSR shell is empty until the browser renders |
| reactivity | three clicks update `#ft-count`, the component script ran once, all DOM mutations are on `#ft-count` |
| third-party-scripts | the stand-in script tag in `<head>` is `defer`, and it ran after parsing |
| streaming-ssr | the shell (fast value) arrives before the 1.5s `defer()` value, in one response |
| early-hints | records 103s and `Link` headers on `/`, and checks the hand-written `Link` header on the test page |
| bundle-analysis | `ANALYZE=1 vite build` writes `dist/stats/client.html` |
| multi-host-deployment | builds `VOID_TARGET=cloudflare`, `bun`, `deno` and `node`, checks the output files, and starts the bun build once |

Notes:
- On `target: "node"` the server re-renders prerendered pages instead of serving the HTML file. The
  Void SSG docs say every page runs through the server when the app has middleware or a dynamic root page, and this app has both.
- With `output: "static"`, `bun` and `deno` builds fail in Void 1.12.2: the prerender step runs in
  Node and imports Hono's Bun/Deno SSG adapter (`ReferenceError: Bun is not defined`). The test
  records that failure and also builds those targets with `VOID_OUTPUT=server`.
