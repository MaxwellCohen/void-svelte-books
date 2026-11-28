<script lang="ts">
	import type { Props } from './streaming-ssr.server';
	let { fast, slow }: Props = $props();
</script>
<p id="fast">{fast}</p>
{#if slow.loading}<p id="slow">loading…</p>{:else if slow.error}<p id="slow">error</p>{:else}<p id="slow">{slow.value}</p>{/if}
