<script lang="ts">
	import { Link } from '@void/svelte';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Props = {
		'aria-label'?: string;
		children?: Snippet;
		class?: string;
		href: string;
		preload?: boolean;
	} & Omit<HTMLAnchorAttributes, 'class' | 'href' | 'children'>;

	let {
		'aria-label': ariaLabel,
		children,
		class: className,
		href,
		preload = true,
		...rest
	}: Props = $props();
</script>

<!-- Void's Link does client-side navigation; `prefetch="hover"` runs the target loader on hover/focus. -->
<Link aria-label={ariaLabel} class={className} {href} prefetch={preload ? 'hover' : false} {...rest}>
	{@render children?.()}
</Link>
