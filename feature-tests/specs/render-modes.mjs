import fs from 'node:fs';
import { check, html } from '../assert.mjs';

const stamp = (doc) => doc.match(/id="stamp">([^<]+)</)?.[1];

export default async ({ browser, base }) => {
	const file = 'dist/client/feature-tests/render-modes/prerendered.html';
	check(fs.existsSync(file), `${file} missing`);
	const built = stamp(fs.readFileSync(file, 'utf8'));
	check(built, 'prerendered file has no stamp');
	const s1 = stamp(await html(base, '/feature-tests/render-modes/ssr'));
	await new Promise((r) => setTimeout(r, 20));
	const s2 = stamp(await html(base, '/feature-tests/render-modes/ssr'));
	check(s1 && s2 && s1 !== s2, `ssr stamp did not change (${s1}, ${s2})`);
	const shell = await html(base, '/feature-tests/render-modes/csr');
	check(!stamp(shell), 'csr shell already has the stamp');
	const page = await browser.newPage();
	await page.goto(base + '/feature-tests/render-modes/csr');
	const csr = await page.textContent('#stamp', { timeout: 10000 });
	check(/^\d{4}-/.test(csr ?? ''), 'csr page did not render in the browser');
	// On target:node the server re-renders even prerendered routes (no static bypass); record it.
	const p1 = stamp(await html(base, '/feature-tests/render-modes/prerendered'));
	const p2 = stamp(await html(base, '/feature-tests/render-modes/prerendered'));
	await page.close();
	const served = p1 === built && p2 === built ? 'served from the file' : `node server re-renders it per request (${p1} vs ${p2}, build ${built})`;
	return `prerender: ${file} with build-time stamp ${built} (${served}); ssr (prerender=false) ${s1} -> ${s2}; csr (ssr=false) shell has no content, browser rendered ${csr}`;
};
