import { defineHandler, defineHead } from 'void';
import type { InferProps } from 'void';
import { toBookFilters, toBookQuery } from '#lib/features/book/book-utils';
import { getBooksCount, getBooksPage } from '#lib/server/books';
import { getApiDelayMs, parseSearchParams } from '#lib/url-state';

// output:'static' prerenders by default; this page reads the request, so render it per request.
export const prerender = false;

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
	const searchParams = parseSearchParams(c.req.queries() as Record<string, string[]>);
	const delayMs = getApiDelayMs(searchParams);
	const query = toBookQuery(searchParams);

	const [books, count] = await Promise.all([
		getBooksPage(query, delayMs),
		getBooksCount(toBookFilters(query), delayMs)
	]);

	return { books, count, searchParams };
});

export const head = defineHead(() => ({ title: 'Books' }));
