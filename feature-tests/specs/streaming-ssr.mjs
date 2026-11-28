import http from 'node:http';
import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const chunks = await new Promise((resolve, reject) => {
		const t0 = Date.now();
		const out = [];
		http.get(base + '/feature-tests/streaming-ssr', (res) => {
			res.on('data', (d) => out.push({ t: Date.now() - t0, text: d.toString() }));
			res.on('end', () => resolve(out));
		}).on('error', reject);
	});
	const firstWithFast = chunks.find((c) => c.text.includes('shell-ready'));
	const withSlow = chunks.find((c) => c.text.includes('slow-done'));
	check(firstWithFast && withSlow, 'missing fast or slow value in the response');
	check(firstWithFast.t < 1000, `shell arrived after ${firstWithFast.t}ms`);
	check(withSlow.t >= 1400, `slow value arrived at ${withSlow.t}ms, before the 1.5s delay`);
	check(!firstWithFast.text.includes('slow-done'), 'slow value already in the shell chunk');
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/streaming-ssr');
	await page.waitForFunction(() => document.querySelector('#slow')?.textContent === 'slow-done', null, { timeout: 10000 });
	await page.close();
	return `one response, ${chunks.length} chunks: shell with fast value at ${firstWithFast.t}ms, deferred value at ${withSlow.t}ms; browser swapped #slow to "slow-done"`;
};
