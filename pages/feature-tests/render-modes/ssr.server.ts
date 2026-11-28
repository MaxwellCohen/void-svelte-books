import { defineHandler } from 'void';
import type { InferProps } from 'void';
// Opt out of output:'static' prerendering: render on every request.
export const prerender = false;
export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ renderedAt: new Date().toISOString() }));
