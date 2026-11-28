<script lang="ts">
	import { Image } from '@unpic/svelte';
</script>
<main class="p-6">
	<h1>image-pipeline</h1>
	<!-- unpic builds the srcset; cdn="ipx" points it at the /_ipx route (ipx + sharp) in routes/_ipx. -->
	<Image id="ft-hero" src="/ft/photo.jpg" cdn="ipx" options={{ ipx: { baseURL: "/ipx" } }} operations={{ ipx: { f: "webp" } }} layout="fixed" width={800} height={500} alt="Hero" priority />
	<div style="height: 3000px" aria-hidden="true"></div>
	<Image id="ft-offscreen" src="/ft/photo.jpg" cdn="ipx" options={{ ipx: { baseURL: "/ipx" } }} operations={{ ipx: { f: "webp" } }} layout="fixed" width={800} height={500} alt="Offscreen" />
</main>
