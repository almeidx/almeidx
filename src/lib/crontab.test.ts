import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCrontab, parseSchedule } from "./crontab.ts";

function wrap(line: string) {
	const [parsed] = parseCrontab(line);
	assert.ok(parsed && "job" in parsed, `${line} should be a job`);
	return parsed.job;
}

void test("wraps a plain command directly", () => {
	const job = wrap("0 2 * * * /usr/local/bin/backup");
	assert.equal(job.wrapped, "0 2 * * * /usr/bin/uatu run --name backup -- /usr/local/bin/backup");
	assert.deepEqual(job.schedule?.minutes, [120]);
});

void test("passes shell syntax as one quoted string", () => {
	assert.equal(
		wrap("0 1 * * * cd /srv/app && ./cleanup.sh | tee 'my log'").wrapped,
		String.raw`0 1 * * * /usr/bin/uatu run --name cleanup --shell -- 'cd /srv/app && ./cleanup.sh | tee '\''my log'\'''`,
	);
	assert.match(wrap("0 1 * * * LANG=C /opt/report").wrapped, /--name report --shell -- 'LANG=C/);
	assert.match(wrap("0 1 * * * /opt/report >> /var/log/report 2>&1").wrapped, /--name report --shell/);
});

void test("names a job after its script, and keeps names distinct", () => {
	assert.equal(wrap("0 0 * * * php -d memory_limit=1G /srv/shop/sync.php").name, "sync");
	const names = parseCrontab("0 1 * * * /a/run.sh\n0 2 * * * /b/run.sh").map((line) => "job" in line && line.job.name);
	assert.deepEqual(names, ["run", "run-2"]);
});

void test("leaves comments, variables and wrapped jobs alone", () => {
	const crontab = "# note\n\nMAILTO=me@example.com\n*/10 * * * * /usr/bin/uatu flush";
	assert.deepEqual(
		parseCrontab(crontab),
		crontab.split("\n").map((text) => ({ text })),
	);
});

void test("reports lines cron would reject", () => {
	for (const line of ["61 * * * * /bin/x", "* * * /bin/x", "*/0 * * * * /bin/x", "@sometimes /bin/x"]) {
		const [parsed] = parseCrontab(line);
		assert.ok(parsed && "error" in parsed, `${line} should be an error`);
	}
});

void test("reads nicknames, and gives @reboot no time", () => {
	assert.equal(wrap("@hourly /bin/x").schedule?.minutes.length, 24);
	assert.equal(wrap("@reboot /bin/x").schedule, undefined);
});

void test("expands steps, ranges, lists and names", () => {
	assert.deepEqual(parseSchedule("15,45 9-17/4 * jan mon-fri")?.minutes, [555, 585, 795, 825, 1035, 1065]);
	assert.equal(parseSchedule("5/20 0 * * *")?.minutes.join(), "5,25,45");
});

void test("runs on either day field when both are restricted, and on Sunday as 0 or 7", () => {
	const friday13 = parseSchedule("0 0 13 * fri")!;
	assert.equal(friday13.runsOn(new Date(2026, 0, 13)), true);
	assert.equal(friday13.runsOn(new Date(2026, 0, 16)), true);
	assert.equal(friday13.runsOn(new Date(2026, 0, 14)), false);
	assert.equal(parseSchedule("0 0 * * 7")!.runsOn(new Date(2026, 0, 4)), true);
	assert.equal(parseSchedule("0 0 * * 1-5")!.runsOn(new Date(2026, 0, 4)), false);
});
