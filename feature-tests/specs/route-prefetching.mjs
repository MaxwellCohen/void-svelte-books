import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/route-prefetching');
	await page.waitForLoadState('networkidle');
	const seen = [];
	page.on('request', (r) => seen.push({ url: r.url(), t: Date.now(), headers: r.headers() }));
	await page.hover('#ft-prefetch-link');
	const target = (r) => r.url.includes('/feature-tests/route-prefetching/target');
	for (let i = 0; i < 50 && !seen.some(target); i++) await page.waitForTimeout(100);
	const before = seen.filter(target);
	check(before.length > 0, 'no request for the target after hover');
	const clickAt = Date.now();
	await page.click('#ft-prefetch-link');
	await page.waitForSelector('#ft-target');
	const all = seen.filter(target);
	const docNav = all.some((r) => r.headers['sec-fetch-mode'] === 'navigate');
	check(!docNav, 'click did a full document navigation');
	await page.close();
	return `Link prefetch="hover": ${before.length} request(s) for ${new URL(before[0].url).pathname}${new URL(before[0].url).search} ${clickAt - before[0].t}ms before click; ${all.length} target request(s) total, client-side navigation`;
};
