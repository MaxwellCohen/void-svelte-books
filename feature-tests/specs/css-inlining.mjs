import { check, html } from '../assert.mjs';

export default async ({ base }) => {
	const doc = await html(base, '/feature-tests/css-inlining');
	const styles = [...doc.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
	const route = styles.find((s) => s.includes('ft-css-inline-marker'));
	check(route, 'no inline <style> with the route CSS');
	check(/border:\s*3px dashed #010203/.test(route), 'route rule missing from inline style');
	const sheets = [...doc.matchAll(/<link[^>]*rel="?stylesheet"?[^>]*>/g)].map((m) => m[0]);
	check(sheets.length === 0, `render-blocking stylesheet links: ${sheets.join(' ')}`);
	return `inline <style id=svelte-…> (${route.length} chars) holds the .ft-css-inline-marker rule; 0 <link rel=stylesheet> on the page`;
};
