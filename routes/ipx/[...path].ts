import { defineHandler } from 'void';

// unpic (cdn="ipx") emits /ipx/<modifiers>/<path>; ipx + sharp resize and re-encode files from public/.
let handler: ((request: Request) => Response | Promise<Response>) | undefined;

export const GET = defineHandler(async (c) => {
	if (!handler) {
		const { createIPX, createIPXFetchHandler, ipxFSStorage } = await import('ipx');
		handler = createIPXFetchHandler(createIPX({ storage: ipxFSStorage({ dir: './public' }) }));
	}
	const url = new URL(c.req.url);
	url.pathname = url.pathname.replace(/^\/ipx/, '') || '/';
	return handler(new Request(url, c.req.raw));
});
