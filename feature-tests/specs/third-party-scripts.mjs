import { check, html } from '../assert.mjs';

export default async ({ browser, base }) => {
	const doc = await html(base, '/feature-tests/third-party-scripts');
	const head = doc.slice(0, doc.indexOf('</head>'));
	const tag = head.match(/<script[^>]*src="\/ft\/fake-third-party\.js"[^>]*>/)?.[0];
	check(tag, 'stand-in script not in <head>');
	check(/\s(defer|async)/.test(tag) || /type="module"/.test(tag), `parser-blocking tag: ${tag}`);
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/third-party-scripts', { waitUntil: 'load' });
	await page.waitForFunction(() => window.__fakeThirdParty !== undefined, null, { timeout: 10000 });
	const g = await page.evaluate(() => window.__fakeThirdParty);
	check(g.readyState !== 'loading', `script ran while the parser was blocked (readyState ${g.readyState})`);
	await page.close();
	return `${tag} in <head> via defineHead script; it set window.__fakeThirdParty with document.readyState="${g.readyState}" (ran after parsing)`;
};
