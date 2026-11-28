import { check } from '../assert.mjs';

const MARKER = 'FT_STATIC_ONLY_MARKER_9f3b2c';

export default async ({ browser, base }) => {
	const page = await browser.newPage();
	const scripts = [];
	page.on('response', async (res) => {
		if (res.request().resourceType() === 'script' || res.url().endsWith('.js'))
			scripts.push({ url: res.url(), body: await res.text().catch(() => '') });
	});
	await page.goto(base + '/feature-tests/islands');
	check((await page.getAttribute('#ft-static', 'data-marker')) === MARKER, 'static component not rendered');
	await page.waitForSelector('[data-island="counter"][data-hydrated="true"]', { timeout: 10000 });
	await page.click('#ft-island-button');
	await page.click('#ft-island-button');
	const count = await page.textContent('#ft-island-count');
	check(count === '2', `island count is ${count}`);
	await page.waitForLoadState('networkidle');
	const inline = await page.$$eval('script:not([src])', (els) => els.map((e) => e.textContent ?? ''));
	const leaking = scripts.filter((s) => s.body.includes(MARKER)).map((s) => s.url);
	check(leaking.length === 0, `marker shipped in ${leaking.join(', ')}`);
	check(!inline.some((s) => s.includes(MARKER)), 'marker shipped in an inline script');
	await page.close();
	return `islands.island.svelte + import … with { island: 'load' }: counter hydrated and reached 2; ${scripts.length} JS file(s) (${scripts.map((s) => s.url.split('/').pop()).join(', ')}), none contain the static marker`;
};
