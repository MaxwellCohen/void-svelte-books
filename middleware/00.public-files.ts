import { defineMiddleware } from 'void';

/**
 * With `target: "node"`, Void 1.12 matches page routes before files from `public/`, so the
 * root `pages/[id].svelte` route answers `/favicon.svg` and `/robots.txt` with a 404.
 * (On Cloudflare the asset layer runs first.) Serve built public files before the pages.
 */
export default defineMiddleware(async (c, next) => {
	const last = c.req.path.slice(c.req.path.lastIndexOf('/') + 1);
	const assets = (c.env as { ASSETS?: { fetch(request: Request): Promise<Response> } } | undefined)
		?.ASSETS;
	if ((c.req.method === 'GET' || c.req.method === 'HEAD') && last.includes('.') && assets) {
		const response = await assets.fetch(c.req.raw);
		if (response.ok) return response;
	}
	await next();
});
