import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	const imageRequests = [];
	page.on('request', (r) => r.resourceType() === 'image' && imageRequests.push(r.url()));
	await page.goto(base + '/feature-tests/image-pipeline');
	await page.waitForLoadState('networkidle');
	const info = await page.$eval('#ft-hero', (img) => ({
		width: img.getAttribute('width'),
		height: img.getAttribute('height'),
		srcset: img.getAttribute('srcset') ?? '',
		current: img.currentSrc,
	}));
	check(info.width && info.height, `hero <img> lacks width/height (${info.width}x${info.height})`);
	const widths = [...info.srcset.matchAll(/\s(\d+)w/g)].map((m) => Number(m[1]));
	check(widths.length >= 2, `srcset has ${widths.length} width(s)`);
	const lazy = await page.$eval('#ft-offscreen', (img) => img.getAttribute('loading'));
	check(lazy === 'lazy', `offscreen loading=${lazy}`);
	const offscreenFetched = await page.$eval('#ft-offscreen', (img) => img.complete && img.naturalWidth > 0);
	// ipx modifiers contain commas, so take the URL before each width descriptor.
	const first = new URL(info.srcset.match(/(\S+)\s+\d+w/)[1], base).href;
	const res = await fetch(first);
	const type = res.headers.get('content-type') ?? '';
	check(res.ok && /image\/(avif|webp)/.test(type), `${first} -> ${res.status} ${type}`);
	const bytes = (await res.arrayBuffer()).byteLength;
	await page.close();
	return `srcset ${widths.join(',')}w; <img width=${info.width} height=${info.height}>; offscreen loading=lazy (loaded before scroll: ${offscreenFetched}); ${new URL(first).pathname} -> ${type} ${bytes} B from ipx/sharp`;
};
