<script lang="ts">
	import type { ErrorPageProps } from '@void/svelte';
	import { useRouter } from '@void/svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import ErrorState from '#lib/components/ui/ErrorState.svelte';

	let { error }: ErrorPageProps = $props();
	const router = useRouter();
</script>

<ErrorState body={error.message} title="Something went wrong">
	<Button class="mt-1" href={router.url.pathname} size="sm" variant="secondary">Try again</Button>
</ErrorState>
