<script lang="ts">
	import StaticInfo from './_StaticInfo.svelte';
	import IslandCounter from './_IslandCounter.svelte' with { island: 'load' };
</script>
<main class="p-6">
	<h1>islands</h1>
	<StaticInfo />
	<IslandCounter />
</main>
