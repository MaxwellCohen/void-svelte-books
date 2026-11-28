import { defineHandler, defineHead } from 'void';
import type { InferProps } from 'void';
import { getBookById } from '#lib/server/books';
import { getApiDelayMs, parseSearchParams } from '#lib/url-state';

// output:'static' prerenders by default; this page reads the request, so render it per request.
export const prerender = false;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
	const searchParams = parseSearchParams(c.req.queries() as Record<string, string[]>);
	const delayMs = getApiDelayMs(searchParams);

	try {
		const book = await getBookById(c.req.param('id') ?? '', delayMs);
		return { book };
	} catch (err) {
		const message = err instanceof Error ? err.message : '';
		// A 404 from the loader renders pages/_not-found.svelte inside the layout.
		if (message === 'Book not found' || message === 'Invalid book ID') return c.notFound();
		throw err;
	}
});

export const head = defineHead<Props>((_c, props) => ({ title: props.book.title }));
