import fs from 'node:fs';
import { check } from '../assert.mjs';

export default async ({ sh }) => {
	fs.rmSync('dist/stats', { recursive: true, force: true });
	sh('npm run build', { ANALYZE: '1' });
	const file = 'dist/stats/client.html';
	check(fs.existsSync(file), `${file} not written`);
	const report = fs.readFileSync(file, 'utf8');
	check(report.includes('feature-tests'), 'report does not list the app modules');
	return `ANALYZE=1 vite build wrote ${file} (${Math.round(report.length / 1024)} KB treemap, lists pages/feature-tests modules)`;
};
