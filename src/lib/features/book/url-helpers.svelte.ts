import { useRouter } from '@void/svelte';
import {
	buildHref,
	parseSearchParams,
	stringifySearchParams,
	withFilters,
	type SearchParams
} from '#lib/url-state';

/**
 * URL-state helpers bound to the Void router. Call during component init (it reads context);
 * `router.url` is reactive, so `currentSearchParams()` inside `$derived` follows navigations.
 */
export function useUrlHelpers() {
	const router = useRouter();

	function currentSearchParams(): SearchParams {
		return parseSearchParams(Object.fromEntries(router.url.searchParams));
	}

	function pathname(): string {
		return router.url.pathname;
	}

	async function updateSearchParams(
		patch: Partial<SearchParams>,
		options?: { replace?: boolean; home?: boolean }
	) {
		const current = currentSearchParams();
		const next = withFilters(current, patch);
		// Explicit undefined delay must clear the param
		if ('delay' in patch && (patch.delay === undefined || patch.delay === '')) {
			delete next.delay;
		} else if (patch.delay) {
			next.delay = patch.delay;
		}

		const path = pathname();
		const goHome = options?.home ?? path === '/';
		const query = stringifySearchParams(next);
		const href = goHome ? buildHref(next) : query ? `${path}?${query}` : path;

		await router.visit(href, { replace: options?.replace ?? true, preserveState: true });
	}

	async function navigateSearch(next: SearchParams, replace: boolean) {
		await router.visit(buildHref(next), { replace, preserveState: true });
	}

	return { currentSearchParams, navigateSearch, pathname, updateSearchParams };
}
