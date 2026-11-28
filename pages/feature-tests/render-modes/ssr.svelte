<script lang="ts">
	import type { Props } from './ssr.server';
	let { renderedAt }: Props = $props();
</script>
<p id="stamp">{renderedAt}</p>
