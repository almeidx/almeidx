/** When a crontab line runs: its minutes of the day, and the days those apply to. */
export interface Schedule {
	/** Minutes after midnight, ascending. */
	minutes: number[];
	runsOn(date: Date): boolean;
}

export interface CronJob {
	command: string;
	name: string;
	/** Missing for `@reboot`, which has no time of day. */
	schedule: Schedule | undefined;
	/** The line with its command wrapped in `uatu run`. */
	wrapped: string;
}

/** A line of a crontab: a job, or anything else kept as it is. */
export type CrontabLine = { error: string; text: string } | { job: CronJob } | { text: string };

const UATU = "/usr/bin/uatu";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const NICKNAMES: Record<string, string> = {
	"@annually": "0 0 1 1 *",
	"@daily": "0 0 * * *",
	"@hourly": "0 * * * *",
	"@midnight": "0 0 * * *",
	"@monthly": "0 0 1 * *",
	"@weekly": "0 0 * * 0",
	"@yearly": "0 0 1 1 *",
};

/** Programs whose own name says nothing about the job they run. */
const RUNNERS: Record<string, true> = {
	bash: true,
	bun: true,
	cd: true,
	deno: true,
	env: true,
	flock: true,
	ionice: true,
	nice: true,
	node: true,
	perl: true,
	php: true,
	python: true,
	python3: true,
	ruby: true,
	sh: true,
	sudo: true,
	timeout: true,
};

function parseField(field: string, min: number, max: number, names: string[] = []): Set<number> | undefined {
	const values = new Set<number>();
	const toNumber = (text: string) => {
		const index = names.indexOf(text.toLowerCase());
		if (index >= 0) return index + min;
		return /^\d+$/.test(text) ? Number(text) : Number.NaN;
	};

	for (const part of field.split(",")) {
		const [range = "", stepText, ...rest] = part.split("/");
		const step = stepText === undefined ? 1 : Number(stepText);
		let [start, end] = [min, max];

		if (range !== "*") {
			const [from = "", to, ...more] = range.split("-");
			start = toNumber(from);
			end = to === undefined ? (stepText === undefined ? start : max) : toNumber(to);
			if (more.length > 0) return undefined;
		}

		if (rest.length > 0 || !Number.isInteger(step) || step < 1 || !(start >= min && end <= max && start <= end)) {
			return undefined;
		}

		for (let value = start; value <= end; value += step) values.add(value);
	}

	return values;
}

export function parseSchedule(expression: string): Schedule | undefined {
	const [minute = "", hour = "", dayOfMonth = "", month = "", dayOfWeek = ""] = expression.split(/\s+/);
	const minutes = parseField(minute, 0, 59);
	const hours = parseField(hour, 0, 23);
	const daysOfMonth = parseField(dayOfMonth, 1, 31);
	const months = parseField(month, 1, 12, MONTHS);
	// Both 0 and 7 are Sunday.
	const daysOfWeek = parseField(dayOfWeek, 0, 7, DAYS);

	if (!minutes || !hours || !daysOfMonth || !months || !daysOfWeek) return undefined;
	if (daysOfWeek.has(7)) daysOfWeek.add(0);

	return {
		minutes: [...hours].flatMap((h) => [...minutes].map((m) => h * 60 + m)).toSorted((a, b) => a - b),
		runsOn(date) {
			if (!months.has(date.getMonth() + 1)) return false;
			const inMonth = daysOfMonth.has(date.getDate());
			const inWeek = daysOfWeek.has(date.getDay());
			// Cron's oldest surprise: with both day fields restricted, either one is enough.
			return dayOfMonth.startsWith("*") || dayOfWeek.startsWith("*") ? inMonth && inWeek : inMonth || inWeek;
		},
	};
}

function nameJob(command: string): string {
	const words = command.split(/[\s|&;<>()'"]+/).filter((word) => word && !word.startsWith("-") && !/^\w+=/.test(word));
	const script = words
		.map((word) => word.split("/").at(-1)!)
		.find((word, index) => word && !RUNNERS[word] && words[index - 1] !== "cd" && !/^\d+$/.test(word));
	return (script ?? "job").replace(/\.\w+$/, "").replace(/[^\w.-]+/g, "-") || "job";
}

function wrap(name: string, command: string): string {
	// Operators, `cd` and leading assignments only mean something to a shell.
	const needsShell = /[|&;<>()]/.test(command) || /^(?:cd\s|\w+=)/.test(command);
	return needsShell
		? `${UATU} run --name ${name} --shell -- '${command.replaceAll("'", String.raw`'\''`)}'`
		: `${UATU} run --name ${name} -- ${command}`;
}

export function parseCrontab(crontab: string): CrontabLine[] {
	const names = new Map<string, number>();

	return crontab.split("\n").map((text) => {
		const line = text.trim();
		if (line === "" || line.startsWith("#") || /^\w+\s*=/.test(line) || line.includes("uatu ")) return { text };

		const match = /^(@\w+|\S+(?:\s+\S+){4})\s+(\S.*)$/.exec(line);
		if (!match) return { error: "Expected five time fields and a command", text };

		const [, when, command] = match as unknown as [string, string, string];
		const schedule = when === "@reboot" ? undefined : parseSchedule(NICKNAMES[when] ?? when);
		if (!schedule && when !== "@reboot") return { error: `"${when}" isn't a time cron understands`, text };

		const base = nameJob(command);
		const count = (names.get(base) ?? 0) + 1;
		names.set(base, count);
		const name = count === 1 ? base : `${base}-${count}`;

		return { job: { command, name, schedule, wrapped: `${when} ${wrap(name, command)}` } };
	});
}
