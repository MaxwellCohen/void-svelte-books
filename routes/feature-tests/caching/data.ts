import { defineHandler } from 'void';

let counter = 0;

// Cache-Control for this path comes from `routing.headers` in void.config.ts.
export const GET = defineHandler(() => {
	counter += 1;
	return { counter, at: Date.now() };
});
