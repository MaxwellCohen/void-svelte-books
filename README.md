# Void Svelte Books

> `main` now builds for Cloudflare Workers (the Void default) and deploys with `void deploy`; see [Deploy](#deploy). Notes below about `target: "node"` and `npm start` describe the earlier local Node build.

The Books demo (book list at `/`, detail at `/<id>`) built with [Void](https://void.cloud) 1.12 in
Pages mode with the Svelte adapter (`@void/svelte`). Markup, styles, data layer and preview catalog
are copied from the SvelteKit port (`svelte-books`).

## Run

```sh
npm install
cp env.example .env   # optional: set POSTGRES_URL; blank uses the built-in preview catalog
npm run dev           # vite dev on http://localhost:4330
npm run build         # vite build -> dist/ssr (Node server) + dist/client (assets)
npm start             # node dist/ssr/index.js on PORT (default 4330), loads .env if present
```

`void.config.ts` sets `target: "node"`, so the build is a `@hono/node-server` app you can run locally
(the Void default target is Cloudflare Workers). `npm run preview` (`vite preview`) also works.

## Layout

- `pages/layout.svelte`: sidebar, search header, theme provider.
- `pages/index.svelte` + `index.server.ts`: book grid. The `loader` reads the query string
  (search, filters, page, `delay`) and returns `{ books, count, searchParams }` as props.
- `pages/[id].svelte` + `[id].server.ts`: book detail; `c.notFound()` renders `pages/_not-found.svelte`.
- `head()` exports set titles; site-wide head (meta, favicon, pre-paint theme script) is in `void.config.ts`.
- Navigation uses Void's `Link` (`prefetch="hover"`) and `useRouter().visit()` for filters/search.
- `src/lib/server/db`: Drizzle over Neon HTTP using `process.env.POSTGRES_URL`.

## Env

| Variable       | Purpose                                                        |
| -------------- | -------------------------------------------------------------- |
| `POSTGRES_URL` | Postgres connection string. Unset: preview catalog.            |
| `API_DELAY_MS` | Default artificial latency (ms) when the delay slider is Off.  |

The template is `env.example` rather than `.env.example`: Void 1.12 fails the build when any root
file matches `.env.*` (it expects `env.ts` to document keys, which only works on Cloudflare).

## Void quirks hit

- On `target: "node"`, page routes are matched before `public/` files, so the root `[id]` page
  answered `/favicon.svg` with 404. `middleware/00.public-files.ts` serves public files first.

## Deploy

`main` deploys to Cloudflare Workers at https://void-svelte-books.to-email-max.workers.dev with
`void deploy` from `.github/workflows/void-deploy.yml` on every push. The workflow needs the
`CLOUDFLARE_API_TOKEN` and `POSTGRES_URL` secrets and the `CLOUDFLARE_ACCOUNT_ID` variable.
`POSTGRES_URL` is stored as a Worker secret; without it the app shows the preview catalog.
