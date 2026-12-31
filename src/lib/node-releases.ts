/** Life cycle dates of a Node.js release line, as published by the Node.js Release working group. */
export interface ReleaseLine {
	alpha?: string;
	codename?: string;
	end: string;
	lts?: string;
	maintenance?: string;
	start: string;
}

/** Version without its `v`, release date, and whether it fixed vulnerabilities. */
export type NodeRelease = [version: string, date: string, security: boolean];

async function fetchJson<T>(url: string): Promise<T> {
	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`${url} responded with ${response.status}`);
	}

	return (await response.json()) as T;
}

const [schedule, index] = await Promise.all([
	fetchJson<Record<string, ReleaseLine>>("https://raw.githubusercontent.com/nodejs/Release/main/schedule.json"),
	fetchJson<{ date: string; security: boolean; version: string }[]>("https://nodejs.org/dist/index.json"),
]);

/** Release lines by major version, oldest first. */
export const lines = Object.entries(schedule)
	.filter(([key]) => !key.startsWith("v0."))
	.map(([key, line]) => ({ ...line, major: Number(key.slice(1)) }));

/** Every stable release, newest first. */
export const nodeReleases = index
	.filter(({ version }) => !version.includes("-"))
	.map(({ date, security, version }): NodeRelease => [version.slice(1), date, security]);
