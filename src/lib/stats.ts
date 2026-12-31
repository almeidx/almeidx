import { projects } from "@/data/projects";
import { buildDays, type CommitContributions, type Day, type SubjectContribution } from "@/lib/activity";

export interface Package {
	downloads: number;
	version: string;
}

export interface Release {
	date: string;
	/** Bytes of the x86_64 pacman package, for the projects that ship one. */
	packageSize: number | undefined;
	url: string;
	version: string;
}

const GITHUB_USER = "almeidx";
const PULL_REQUEST_QUERY = `author:${GITHUB_USER} org:discordjs is:pr is:merged is:public`;

/** How many days of activity to list, picked from the most recent active days in the window. */
const ACTIVITY_DAYS = 7;
const ACTIVITY_WINDOW_DAYS = 14;

const token: string | undefined = import.meta.env.GITHUB_TOKEN;

if (!token) {
	throw new Error(
		"GITHUB_TOKEN is not set. The activity log needs GitHub's GraphQL API, which rejects anonymous requests.",
	);
}

const githubHeaders = { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}` };

async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T | undefined> {
	const response = await fetch(url, { headers });

	if (response.status === 404) {
		return undefined;
	}

	if (!response.ok) {
		throw new Error(`${url} responded with ${response.status}`);
	}

	return (await response.json()) as T;
}

async function graphql<T>(query: string, variables: Record<string, string | null>): Promise<T> {
	const response = await fetch("https://api.github.com/graphql", {
		body: JSON.stringify({ query, variables }),
		headers: githubHeaders,
		method: "POST",
	});

	const result = (await response.json()) as { data?: T; errors?: { message: string }[]; message?: string };

	if (!response.ok || result.errors || !result.data) {
		const reason = result.errors?.map((error) => error.message).join("; ") ?? result.message ?? response.status;
		throw new Error(`GitHub GraphQL request failed: ${reason}`);
	}

	return result.data;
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
	const release = await fetchJson<{
		assets: { name: string; size: number }[];
		html_url: string;
		published_at: string;
		tag_name: string;
	}>(`https://api.github.com/repos/${repo}/releases/latest`, githubHeaders);

	return (
		release && {
			date: release.published_at,
			packageSize: release.assets.find(({ name }) => name.endsWith("-x86_64.pkg.tar.zst"))?.size,
			url: release.html_url,
			version: release.tag_name.replace(/^v/, ""),
		}
	);
}

async function fetchMergedPullRequestCount(): Promise<number> {
	const result = await fetchJson<{ total_count: number }>(
		`https://api.github.com/search/issues?q=${encodeURIComponent(PULL_REQUEST_QUERY)}&per_page=1`,
		githubHeaders,
	);

	if (!result) {
		throw new Error("GitHub search is unavailable");
	}

	return result.total_count;
}

async function fetchCommitContributions(from: string) {
	const data = await graphql<{
		user: { contributionsCollection: { commitContributionsByRepository: CommitContributions[] } };
	}>(
		`query ($from: DateTime!) {
			user(login: "${GITHUB_USER}") {
				contributionsCollection(from: $from) {
					commitContributionsByRepository(maxRepositories: 100) {
						repository { isPrivate name }
						contributions(first: 100) { nodes { commitCount occurredAt } }
					}
				}
			}
		}`,
		{ from },
	);

	return data.user.contributionsCollection.commitContributionsByRepository;
}

async function fetchSubjectContributions(
	connection: "issueContributions" | "pullRequestContributions" | "pullRequestReviewContributions",
	from: string,
): Promise<SubjectContribution[]> {
	interface Page {
		nodes: SubjectContribution[];
		pageInfo: { endCursor: string | null; hasNextPage: boolean };
	}

	const field = connection === "issueContributions" ? "issue" : "pullRequest";
	const contributions: SubjectContribution[] = [];
	let cursor: string | null = null;

	do {
		const data: { user: { contributionsCollection: { page: Page } } } = await graphql(
			`query ($from: DateTime!, $cursor: String) {
				user(login: "${GITHUB_USER}") {
					contributionsCollection(from: $from) {
						page: ${connection}(first: 100, after: $cursor) {
							pageInfo { endCursor hasNextPage }
							nodes {
								occurredAt
								subject: ${field} { number title url repository { isPrivate name } }
							}
						}
					}
				}
			}`,
			{ cursor, from },
		);

		const { nodes, pageInfo } = data.user.contributionsCollection.page;
		contributions.push(...nodes);
		cursor = pageInfo.hasNextPage ? pageInfo.endCursor : null;
	} while (cursor);

	return contributions;
}

/**
 * Per-day counts of contributions the token cannot read, which is how GitHub reports private work.
 * The query asks for that number and nothing else, so there is no detail to leak.
 */
async function fetchRestrictedCounts(dates: string[]): Promise<Map<string, number>> {
	const fields = dates.map(
		(date, index) =>
			`d${index}: contributionsCollection(from: "${date}T00:00:00Z", to: "${date}T23:59:59Z") { restrictedContributionsCount }`,
	);

	const data = await graphql<{ user: Record<string, { restrictedContributionsCount: number }> }>(
		`query { user(login: "${GITHUB_USER}") { ${fields.join("\n")} } }`,
		{},
	);

	return new Map(dates.map((date, index) => [date, data.user[`d${index}`]!.restrictedContributionsCount]));
}

async function fetchActivity(): Promise<Day[]> {
	const today = new Date();
	const dates = Array.from({ length: ACTIVITY_WINDOW_DAYS + 1 }, (_, index) =>
		new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - index))
			.toISOString()
			.slice(0, 10),
	);
	const from = `${dates.at(-1)}T00:00:00Z`;

	const [commits, issues, opened, reviewed, restricted] = await Promise.all([
		fetchCommitContributions(from),
		fetchSubjectContributions("issueContributions", from),
		fetchSubjectContributions("pullRequestContributions", from),
		fetchSubjectContributions("pullRequestReviewContributions", from),
		fetchRestrictedCounts(dates),
	]);

	return buildDays(GITHUB_USER, { commits, issues, opened, restricted, reviewed }, ACTIVITY_DAYS);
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

/** Link to the same search the merged pull request count comes from. */
export const pullRequestsUrl = `https://github.com/search?q=${encodeURIComponent(PULL_REQUEST_QUERY)}&type=pullrequests`;

// Fetched once per build (or dev server module load). Packages are keyed by npm name, releases by repository.
export const [packages, releases, mergedPullRequestCount, activity] = await Promise.all([
	collect(
		projects.flatMap((project) => project.npm ?? []),
		fetchPackage,
	),
	collect(
		projects.filter((project) => !project.npm).map((project) => project.repo),
		fetchRelease,
	),
	fetchMergedPullRequestCount(),
	fetchActivity(),
]);
