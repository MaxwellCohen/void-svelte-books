import http from 'node:http';
import { check } from '../assert.mjs';

/** Record 103 responses and the final Link header for one path. */
function probe(url) {
	return new Promise((resolve, reject) => {
		const info = [];
		const req = http.get(url, (res) => {
			res.resume();
			res.on('end', () => resolve({ early: info, link: res.headers.link }));
		});
		req.on('information', (i) => info.push(i.statusCode));
		req.on('error', reject);
	});
}

export default async ({ base }) => {
	const home = await probe(base + '/');
	const page = await probe(base + '/feature-tests/early-hints');
	check(page.link && /rel=(preload|modulepreload)/.test(page.link), 'no preload Link header');
	const count = page.link.split(',').length;
	return `Void default (/): ${home.early.length} 103 response(s), Link header ${home.link ? 'present' : 'absent'}; /feature-tests/early-hints: hand-written middleware sends Link with ${count} preload/modulepreload entries; no 103 (Void documents no Early Hints API)`;
};
