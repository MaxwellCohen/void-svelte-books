import { defineHandler } from 'void';
import type { InferProps } from 'void';
export type Props = InferProps<typeof loader>;
export const loader = defineHandler(() => ({ renderedAt: new Date().toISOString() }));
