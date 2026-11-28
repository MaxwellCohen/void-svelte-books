<script lang="ts">
	import type { ErrorPageProps } from '@void/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import { useRouter } from '@void/svelte';

	let { error }: ErrorPageProps = $props();
	const router = useRouter();
	// A 404 under /<digits> came from the book loader.
	const isBook = $derived(/^\/\d+$/.test(router.url.pathname));
</script>

<EmptyState
	body={isBook ? "We couldn't find a book with that id." : "That page isn't in the catalog."}
	title={isBook ? 'Book not found' : 'Page not found'}
>
	<Button class="mt-1" href="/" variant="secondary">Back to the shelf</Button>
</EmptyState>
