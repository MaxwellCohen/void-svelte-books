<script lang="ts">
	const features = [
		'css-inlining', 'font-optimization', 'image-pipeline', 'caching', 'route-prefetching', 'islands',
		'render-modes/prerendered', 'render-modes/ssr', 'render-modes/csr', 'reactivity',
		'third-party-scripts', 'streaming-ssr', 'early-hints'
	];
</script>
<main class="p-6">
	<h1 class="text-2xl font-bold">Feature tests</h1>
	<ul class="list-disc pl-6">
		{#each features as f}<li><a class="underline" href="/feature-tests/{f}">{f}</a></li>{/each}
	</ul>
	<p>bundle-analysis and multi-host-deployment are build-only; see feature-tests/README.md.</p>
</main>
