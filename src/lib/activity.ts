/** An issue or a pull request. */
export interface Subject {
	number: number;
	repo: string;
	title: string;
	url: string;
}

/** GitHub activity on one UTC day. */
export interface Day {
	commits: { count: number; repo: string }[];
	date: string;
	issues: Subject[];
	opened: Subject[];
	/** Contributions to private repositories. Only ever this number: nothing here says where or what they were. */
	privateCount: number;
	reviewed: Subject[];
	/** The GitHub profile, narrowed to this day. */
	url: string;
}

export interface Repository {
	isPrivate: boolean;
	name: string;
}

export interface CommitContributions {
	contributions: { nodes: { commitCount: number; occurredAt: string }[] };
	repository: Repository;
}

export interface SubjectContribution {
	occurredAt: string;
	subject: { number: number; repository: Repository; title: string; url: string };
}

/** Contributions as GitHub's API returns them, which may describe private repositories the token can read. */
export interface Contributions {
	commits: CommitContributions[];
	issues: SubjectContribution[];
	opened: SubjectContribution[];
	/** Per-day counts of the contributions GitHub withholds from the token, keyed by date. */
	restricted: Map<string, number>;
	reviewed: SubjectContribution[];
}

/**
 * Groups contributions into the most recent `limit` active days.
 *
 * This is the only place private contributions are handled, and everything the site shows comes from its result:
 * a private contribution adds to its day's `privateCount` and none of its fields are copied.
 */
export function buildDays(
	user: string,
	{ commits, issues, opened, restricted, reviewed }: Contributions,
	limit: number,
): Day[] {
	const days = new Map<string, Day>();

	// Commit contributions are stamped with midnight Pacific time of their day, so the UTC date is that day.
	function dayOf(timestamp: string) {
		const date = timestamp.slice(0, 10);
		let day = days.get(date);

		if (!day) {
			day = {
				commits: [],
				date,
				issues: [],
				opened: [],
				privateCount: 0,
				reviewed: [],
				url: `https://github.com/${user}?tab=overview&from=${date}&to=${date}`,
			};
			days.set(date, day);
		}

		return day;
	}

	for (const [date, count] of restricted) {
		if (count > 0) {
			dayOf(date).privateCount += count;
		}
	}

	for (const { contributions, repository } of commits) {
		for (const { commitCount, occurredAt } of contributions.nodes) {
			const day = dayOf(occurredAt);

			if (repository.isPrivate) {
				day.privateCount += commitCount;
			} else {
				day.commits.push({ count: commitCount, repo: repository.name });
			}
		}
	}

	for (const [key, contributions] of [
		["issues", issues],
		["opened", opened],
		["reviewed", reviewed],
	] as const) {
		for (const { occurredAt, subject } of contributions) {
			const day = dayOf(occurredAt);

			if (subject.repository.isPrivate) {
				day.privateCount += 1;
				continue;
			}

			// Several reviews of one pull request on the same day count once.
			if (!day[key].some((entry) => entry.url === subject.url)) {
				day[key].push({
					number: subject.number,
					repo: subject.repository.name,
					title: subject.title,
					url: subject.url,
				});
			}
		}
	}

	const recent = [...days.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);

	for (const day of recent) {
		day.commits.sort((a, b) => b.count - a.count);
	}

	return recent;
}
