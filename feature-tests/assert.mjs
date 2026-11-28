/** Throw with `message` unless `condition` holds. */
export function check(condition, message) {
	if (!condition) throw new Error(message);
}

/** Fetch a page's HTML from the running production server. */
export async function html(base, path) {
	const res = await fetch(base + path);
	check(res.ok, `${path} returned ${res.status}`);
	return res.text();
}
