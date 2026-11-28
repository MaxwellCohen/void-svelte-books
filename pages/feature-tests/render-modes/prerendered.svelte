<script lang="ts">
	import type { Props } from './prerendered.server';
	let { renderedAt }: Props = $props();
</script>
<p id="stamp">{renderedAt}</p>
