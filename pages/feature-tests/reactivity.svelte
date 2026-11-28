<script lang="ts">
	import { onMount } from 'svelte';
	// The component script runs once per mount. Runes update only the bound text node; the script
	// (and so this counter) never runs again.
	const w = globalThis as { __ftRenderCount?: number };
	if (typeof window !== 'undefined') w.__ftRenderCount = (w.__ftRenderCount ?? 0) + 1;
	let renders = $state(0);
	onMount(() => (renders = w.__ftRenderCount ?? 0));
	let count = $state(0);
</script>
<main class="p-6">
	<h1>reactivity</h1>
	<button id="ft-increment" onclick={() => count++}>increment</button>
	<p>count: <span id="ft-count">{count}</span></p>
	<p>renders: <span id="ft-renders">{renders}</span></p>
</main>
