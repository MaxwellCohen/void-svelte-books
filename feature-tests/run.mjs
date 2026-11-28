// npm run test:features: build, serve the production build, run every spec, write results.json.
// Specs are plain modules (feature-tests/specs/<id>.mjs) driven by playwright-core and the system
// Chrome; each default export returns an evidence string or throws with the failure reason.
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { FEATURES } from './features.mjs';

const root = path.resolve(import.meta.dirname, '..');
process.chdir(root);
const PORT = Number(process.env.FT_PORT ?? 4331);
if (PORT < 4330 || PORT > 4339) throw new Error('FT_PORT must be in 4330-4339');
const base = `http://localhost:${PORT}`;
const CHROME = '/home/maxc/.local/bin/google-chrome';

const sh = (cmd, env = {}) =>
	execSync(cmd, { stdio: 'pipe', env: { ...process.env, ...env }, maxBuffer: 64 << 20 }).toString();

// Build-only specs rebuild dist/, so they run after the browser specs, against a stopped server.
const BUILD_ONLY = new Set(['bundle-analysis', 'multi-host-deployment']);

function startServer() {
	const server = spawn('node', ['dist/ssr/index.js'], {
		env: { ...process.env, PORT: String(PORT) },
		stdio: ['ignore', 'inherit', 'inherit'],
	});
	return server;
}

async function waitFor(url) {
	for (let i = 0; i < 100; i++) {
		try {
			const res = await fetch(url);
			if (res.ok) return;
		} catch {}
		await new Promise((r) => setTimeout(r, 200));
	}
	throw new Error(`server did not answer ${url}`);
}

async function runSpec(id, ctx) {
	const started = Date.now();
	try {
		const mod = await import(`./specs/${id}.mjs`);
		const out = await mod.default(ctx);
		const { status = 'pass', evidence } = typeof out === 'string' ? { evidence: out } : out;
		return { status, evidence };
	} catch (error) {
		return { status: 'fail', evidence: String(error?.message ?? error).split('\n').slice(0, 4).join(' ') };
	} finally {
		console.log(`[ft] ${id} ${Date.now() - started}ms`);
	}
}

console.log('[ft] vite build');
sh('npm run build');

const results = {};
const server = startServer();
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
try {
	await waitFor(`${base}/feature-tests`);
	for (const id of Object.keys(FEATURES).filter((f) => !BUILD_ONLY.has(f))) {
		results[id] = await runSpec(id, { browser, base, root, sh });
	}
} finally {
	await browser.close();
	server.kill('SIGTERM');
}
for (const id of BUILD_ONLY) results[id] = await runSpec(id, { base, root, sh });

// Leave the default node build on disk so `npm start` keeps working after the run.
sh('npm run build');

const out = {
	framework: 'void-svelte',
	repo: 'void-svelte-books',
	commit: execSync('git rev-parse HEAD').toString().trim(),
	ranAt: new Date().toISOString(),
	results: Object.fromEntries(
		Object.entries(FEATURES).map(([id, f]) => [
			id,
			{
				claimedLabel: f.claimedLabel,
				status: results[id]?.status ?? 'fail',
				method: f.method,
				evidence: results[id]?.evidence ?? 'spec did not run',
				...(f.suggestedLabel ? { suggestedLabel: f.suggestedLabel } : {}),
				test: `feature-tests/specs/${id}.mjs`,
			},
		]),
	),
};
fs.writeFileSync('feature-tests/results.json', JSON.stringify(out, null, 2) + '\n');
console.table(Object.fromEntries(Object.entries(out.results).map(([k, v]) => [k, `${v.claimedLabel} ${v.status}`])));
