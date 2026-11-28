import { check } from '../assert.mjs';

export default async ({ browser, base }) => {
	const page = await browser.newPage();
	const external = [];
	const fonts = [];
	page.on('request', (r) => {
		if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) external.push(r.url());
		if (r.resourceType() === 'font') fonts.push(r.url());
	});
	await page.goto(base + '/feature-tests/font-optimization');
	await page.evaluate(() => document.fonts.ready);
	const preload = await page.$$eval('link[rel=preload][as=font]', (els) => els.map((e) => e.href));
	check(preload.length > 0, 'no <link rel=preload as=font>');
	check(preload[0].startsWith(base), `preload is not same-origin: ${preload[0]}`);
	const faces = await page.evaluate(async () => {
		const out = [];
		for (const sheet of document.styleSheets) {
			for (const rule of sheet.cssRules) if (rule instanceof CSSFontFaceRule) out.push(rule.cssText);
		}
		return out;
	});
	const geist = faces.filter((f) => f.includes('Geist Variable'));
	check(geist.length > 0, 'no Geist @font-face');
	check(geist.every((f) => /font-display:\s*swap/.test(f)), 'a Geist @font-face lacks font-display');
	check(await page.evaluate(() => document.fonts.check('16px "Geist Variable"')), 'Geist did not load');
	check(external.length === 0, `Google Fonts requests: ${external.join(', ')}`);
	check(fonts.every((u) => u.startsWith(base)), `cross-origin font requests: ${fonts.join(', ')}`);
	const preloaded = fonts.some((u) => u === preload[0]);
	await page.close();
	return `preload as=font ${new URL(preload[0]).pathname}; ${geist.length} Geist @font-face, all font-display:swap; ${fonts.length} same-origin font request(s)${preloaded ? ' incl. the preloaded file' : ''}; 0 Google Fonts requests`;
};
