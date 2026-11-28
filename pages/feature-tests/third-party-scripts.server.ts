import { defineHead } from 'void';
// defer: downloaded in parallel, runs after parsing, never parser-blocking.
export const head = defineHead(() => ({
	title: 'third-party-scripts',
	script: [{ src: '/ft/fake-third-party.js', defer: '' }],
}));
