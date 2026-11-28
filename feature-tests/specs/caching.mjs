import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const direct = await fetch(base + '/feature-tests/caching/data');
	const cc = direct.headers.get('cache-control');
	check(cc === 'public, max-age=5', `cache-control is ${cc}`);
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/caching');
	const get = () => page.evaluate(() => fetch('/feature-tests/caching/data').then((r) => r.json()));
	const a = await get();
	const b = await get();
	check(b.counter === a.counter && b.at === a.at, `second fetch not reused (${a.counter} -> ${b.counter})`);
	await page.waitForTimeout(6000);
	const c = await get();
	check(c.counter > a.counter, `no fresh response after TTL (${c.counter})`);
	await page.close();
	return `routing.headers sets "${cc}" on /feature-tests/caching/data; browser counter ${a.counter} -> ${b.counter} (same timestamp) within TTL, ${c.counter} after 6s. Void ISR (revalidate) is Cloudflare-only, so not used on node`;
};
