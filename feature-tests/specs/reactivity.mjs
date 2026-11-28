import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/reactivity');
	await page.waitForFunction(() => globalThis.__ftRenderCount === 1);
	await page.waitForFunction(() => document.querySelector('#ft-renders')?.textContent === '1');
	await page.evaluate(() => {
		window.__mutations = [];
		new MutationObserver((list) => {
			for (const m of list) window.__mutations.push(m.target.id || m.target.parentElement?.id || m.target.nodeName);
		}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
	});
	for (let i = 0; i < 3; i++) await page.click('#ft-increment');
	await page.waitForFunction(() => document.querySelector('#ft-count')?.textContent === '3');
	const renders = await page.evaluate(() => globalThis.__ftRenderCount);
	const muts = await page.evaluate(() => window.__mutations);
	check(renders === 1, `component script ran ${renders} times`);
	check(muts.length > 0 && muts.every((m) => m === 'ft-count'), `mutations outside #ft-count: ${muts.join(',')}`);
	await page.close();
	return `3 clicks -> #ft-count "3"; render counter stayed 1; ${muts.length} DOM mutation(s), all on #ft-count`;
};
