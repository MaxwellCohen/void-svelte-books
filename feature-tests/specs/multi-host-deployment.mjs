import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { check } from '../assert.mjs';

// Each build writes dist/. bun/deno are tried with the app's output:'static' first, then with
// output:'server', because Void 1.12's prerender step imports their SSG adapter under Node.
const builds = [
	{ name: 'cloudflare', env: {}, out: ['dist/ssr/wrangler.json', 'dist/client'] },
	{ name: 'bun', env: {}, out: ['dist/ssr/index.js', 'dist/client'] },
	{ name: 'bun', env: { VOID_OUTPUT: 'server' }, out: ['dist/ssr/index.js', 'dist/client'], run: true },
	{ name: 'deno', env: {}, out: ['dist/ssr/index.js', 'dist/client'] },
	{ name: 'deno', env: { VOID_OUTPUT: 'server' }, out: ['dist/ssr/index.js', 'dist/client'] },
	{ name: 'node', env: {}, out: ['dist/ssr/index.js', 'dist/client'] },
];

const runtime = (entry) =>
	/cloudflare:workers/.test(entry) ? 'Workers entry' : /Bun\.serve/.test(entry) ? 'Bun.serve' : /Deno\.serve/.test(entry) ? 'Deno.serve' : 'node-server';

/** Start the bun build on a spare port and fetch `/` once. */
async function smokeBun() {
	const port = 4338;
	const child = spawn('bun', ['dist/ssr/index.js'], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
	try {
		for (let i = 0; i < 50; i++) {
			try {
				const res = await fetch(`http://localhost:${port}/`);
				return `bun serves / ${res.status}`;
			} catch {
				await new Promise((r) => setTimeout(r, 200));
			}
		}
		return 'bun server did not answer';
	} finally {
		child.kill('SIGTERM');
	}
}

export default async ({ sh }) => {
	const ok = new Set();
	const notes = [];
	for (const b of builds) {
		const label = `${b.name}${b.env.VOID_OUTPUT ? `(output:${b.env.VOID_OUTPUT})` : ''}`;
		fs.rmSync('dist', { recursive: true, force: true });
		try {
			sh('npm run build', { VOID_TARGET: b.name, ...b.env });
		} catch (error) {
			const text = String(error.stdout ?? '') + String(error.stderr ?? error.message);
			notes.push(`${label} FAILED: ${text.match(/(ReferenceError|Error): [^\n]*/)?.[0] ?? 'build error'}`);
			continue;
		}
		const missing = b.out.filter((p) => !fs.existsSync(p));
		if (missing.length) {
			notes.push(`${label} missing ${missing.join(',')}`);
			continue;
		}
		ok.add(b.name);
		const entry = fs.readFileSync('dist/ssr/index.js', 'utf8');
		notes.push(`${label} -> ${b.out.join('+')} (${runtime(entry)})${b.run ? `, ${await smokeBun()}` : ''}`);
	}
	check(ok.size >= 2, `fewer than 2 targets built. ${notes.join('; ')}`);
	return `${ok.size} targets built (${[...ok].join(', ')}): ${notes.join('; ')}`;
};
