<!-- css="injected": the Svelte compiler emits this component's CSS into an inline <style> in the SSR head. -->
<svelte:options css="injected" />
<script module lang="ts">
	// Skip the shared layout so the app-wide Tailwind stylesheet link is not on this page.
	export const layout = false;
</script>
<main class="ft-css-inline-marker"><h1>css-inlining</h1><p>Dashed border comes from an inline style.</p></main>
<style>
	.ft-css-inline-marker { border: 3px dashed #010203; padding: 1rem; }
</style>
