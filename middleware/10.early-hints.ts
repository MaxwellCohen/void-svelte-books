import { defineMiddleware } from 'void';

/**
 * Void 1.12 sends no 103 Early Hints and no `Link` preload header. This hand-written middleware
 * copies the page's stylesheet and modulepreload URLs into a `Link` header for one test page.
 */
export default defineMiddleware(async (c, next) => {
	await next();
	if (c.req.path !== '/feature-tests/early-hints') return;
	if (!c.res.headers.get('content-type')?.includes('text/html')) return;
	const html = await c.res.clone().text();
	const links = [
		...[...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)].map((m) => `<${m[1]}>; rel=preload; as=style`),
		...[...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)].map((m) => `<${m[1]}>; rel=modulepreload`),
	];
	if (links.length) c.res.headers.set('Link', links.join(', '));
});
