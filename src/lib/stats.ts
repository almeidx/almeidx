import { projects } from "@/data/projects";

export interface Package {
	downloads: number;
	version: string;
}

export interface Release {
	date: string;
	url: string;
	version: string;
}

export interface PullRequest {
	mergedAt: string;
	number: number;
	repo: string;
	title: string;
	url: string;
}

const PULL_REQUEST_QUERY = "author:almeidx org:discordjs is:pr is:merged is:public";

const githubHeaders = {
	Accept: "application/vnd.github+json",
	...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
};

async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T | undefined> {
	const response = await fetch(url, { headers });

	if (response.status === 404) {
		return undefined;
	}

	if (!response.ok) {
		const hint = response.headers.get("x-ratelimit-remaining") === "0" ? " (rate limited; set GITHUB_TOKEN)" : "";
		throw new Error(`${url} responded with ${response.status}${hint}`);
	}

	return (await response.json()) as T;
}

async function fetchPackage(name: string): Promise<Package> {
	const [latest, downloads] = await Promise.all([
		fetchJson<{ version: string }>(`https://registry.npmjs.org/${name}/latest`),
		fetchJson<{ downloads: number }>(`https://api.npmjs.org/downloads/point/last-week/${name}`),
	]);

	if (!latest || !downloads) {
		throw new Error(`npm package ${name} does not exist`);
	}

	return { downloads: downloads.downloads, version: latest.version };
}

async function fetchRelease(repo: string): Promise<Release | undefined> {
	const release = await fetchJson<{ html_url: string; published_at: string; tag_name: string }>(
		`https://api.github.com/repos/${repo}/releases/latest`,
		githubHeaders,
	);

	return release && { date: release.published_at, url: release.html_url, version: release.tag_name.replace(/^v/, "") };
}

async function fetchPullRequests(): Promise<{ recent: PullRequest[]; total: number }> {
	// Search cannot sort by merge date, but a recently merged pull request is also recently updated.
	const result = await fetchJson<{
		items: {
			html_url: string;
			number: number;
			pull_request: { merged_at: string };
			repository_url: string;
			title: string;
		}[];
		total_count: number;
	}>(
		`https://api.github.com/search/issues?q=${encodeURIComponent(PULL_REQUEST_QUERY)}&sort=updated&per_page=30`,
		githubHeaders,
	);

	if (!result) {
		throw new Error("GitHub search is unavailable");
	}

	const recent = result.items
		.map((item) => ({
			mergedAt: item.pull_request.merged_at,
			number: item.number,
			repo: item.repository_url.slice(item.repository_url.lastIndexOf("/") + 1),
			title: item.title,
			url: item.html_url,
		}))
		.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));

	return { recent, total: result.total_count };
}

async function collect<T>(keys: string[], load: (key: string) => Promise<T | undefined>): Promise<Map<string, T>> {
	const values = await Promise.all(keys.map(load));
	const map = new Map<string, T>();

	for (const [index, key] of keys.entries()) {
		const value = values[index];

		if (value) {
			map.set(key, value);
		}
	}

	return map;
}

/** Link to the same search the pull request count and list come from. */
export const pullRequestsUrl = `https://github.com/search?q=${encodeURIComponent(PULL_REQUEST_QUERY)}&type=pullrequests`;

// Fetched once per build (or dev server module load), keyed by npm package name and by repository.
export const [packages, releases, pullRequests] = await Promise.all([
	collect(
		projects.flatMap((project) => project.npm ?? []),
		fetchPackage,
	),
	collect(
		projects.filter((project) => !project.npm).map((project) => project.repo),
		fetchRelease,
	),
	fetchPullRequests(),
]);
