import assert from "node:assert/strict";
import { test } from "node:test";
import { buildDays } from "./activity.ts";

await test("private contributions are counted and never described", () => {
	const days = buildDays(
		"someone",
		{
			commits: [
				{
					contributions: { nodes: [{ commitCount: 2, occurredAt: "2026-01-02T08:00:00Z" }] },
					repository: { isPrivate: false, name: "open" },
				},
				{
					contributions: {
						nodes: [
							{ commitCount: 3, occurredAt: "2026-01-02T08:00:00Z" },
							{ commitCount: 5, occurredAt: "2026-01-01T08:00:00Z" },
						],
					},
					repository: { isPrivate: true, name: "secret-repo" },
				},
			],
			issues: [
				{
					occurredAt: "2026-01-02T09:00:00Z",
					subject: {
						number: 3,
						repository: { isPrivate: false, name: "open" },
						title: "bug: public report",
						url: "https://github.com/someone/open/issues/3",
					},
				},
				{
					occurredAt: "2026-01-02T09:30:00Z",
					subject: {
						number: 4,
						repository: { isPrivate: true, name: "secret-repo" },
						title: "bug: secret report",
						url: "https://github.com/employer/secret-repo/issues/4",
					},
				},
			],
			opened: [
				{
					occurredAt: "2026-01-02T10:00:00Z",
					subject: {
						number: 1,
						repository: { isPrivate: false, name: "open" },
						title: "feat: public work",
						url: "https://github.com/someone/open/pull/1",
					},
				},
				{
					occurredAt: "2026-01-02T11:00:00Z",
					subject: {
						number: 7,
						repository: { isPrivate: true, name: "secret-repo" },
						title: "feat: secret work",
						url: "https://github.com/employer/secret-repo/pull/7",
					},
				},
			],
			restricted: new Map([
				["2026-01-03", 0],
				["2026-01-02", 4],
			]),
			reviewed: [
				{
					occurredAt: "2026-01-02T12:00:00Z",
					subject: {
						number: 8,
						repository: { isPrivate: true, name: "secret-repo" },
						title: "fix: secret review",
						url: "https://github.com/employer/secret-repo/pull/8",
					},
				},
			],
		},
		7,
	);

	assert.doesNotMatch(JSON.stringify(days), /secret|employer/);

	// 3 commits, 1 issue, 1 opened and 1 reviewed pull request the token could read, plus 4 it could not.
	assert.deepEqual(
		days.map((day) => [day.date, day.privateCount]),
		[
			["2026-01-02", 10],
			["2026-01-01", 5],
		],
	);

	const [latest, privateOnly] = days;
	assert.deepEqual(latest?.commits, [{ count: 2, repo: "open" }]);
	assert.deepEqual(
		latest?.issues.map((issue) => issue.title),
		["bug: public report"],
	);
	assert.deepEqual(
		latest?.opened.map((pullRequest) => pullRequest.title),
		["feat: public work"],
	);
	assert.deepEqual(latest?.reviewed, []);
	assert.deepEqual(
		[privateOnly?.commits, privateOnly?.issues, privateOnly?.opened, privateOnly?.reviewed],
		[[], [], [], []],
	);
});
