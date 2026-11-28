import { defer, defineHandler } from 'void';
import type { InferProps } from 'void';
export const prerender = false;

export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({
	fast: 'shell-ready',
	slow: defer(async () => { await new Promise((r) => setTimeout(r, 1500)); return 'slow-done'; })
}));
