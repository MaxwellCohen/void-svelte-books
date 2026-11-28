<script lang="ts">
	import { onMount } from 'svelte';
	let count = $state(0);
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>
<div data-island="counter" data-hydrated={hydrated}>
	<button id="ft-island-button" onclick={() => count++}>+1</button>
	<span id="ft-island-count">{count}</span>
</div>
