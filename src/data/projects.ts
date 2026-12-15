import type { ImageMetadata } from "astro";
import versiScreenshot from "@/assets/projects/versi.png";

export interface Project {
	description: string;
	icon: string;
	npm?: string;
	repo: string;
	screenshot?: ImageMetadata;
	title: string;
	website?: string;
}

export const groups: { projects: Project[]; title: string }[] = [
	{
		projects: [
			{
				description: "Owner and developer of the Discord leveling bot with no paywalls",
				icon: "lurkr.png",
				repo: "almeidx/lurkr-website",
				title: "Lurkr",
				website: "https://lurkr.gg",
			},
			{
				description: "Contributor to the leading Discord bot library for JavaScript/TypeScript",
				icon: "discord-js.png",
				npm: "discord.js",
				repo: "discordjs/discord.js",
				title: "Discord.js",
				website: "https://discord.js.org",
			},
			{
				description: "Maintainer of TypeScript definitions for the Discord API",
				icon: "discord-api-types.png",
				npm: "discord-api-types",
				repo: "discordjs/discord-api-types",
				title: "Discord API Types",
				website: "https://discord-api-types.dev",
			},
		],
		title: "Featured",
	},
	{
		projects: [
			{
				description: "A native GUI application for managing Node.js versions",
				icon: "versi.svg",
				repo: "almeidx/versi",
				screenshot: versiScreenshot,
				title: "Versi",
			},
			{
				description: "A native screenshot and screen recording app for KDE Plasma, inspired by ShareX",
				icon: "blink.svg",
				repo: "almeidx/blink",
				title: "Blink",
			},
			{
				description: "A native Linux task manager modelled on the Windows Task Manager",
				icon: "watchpoint.svg",
				repo: "almeidx/watchpoint",
				title: "Watchpoint",
			},
			{
				description: "A desktop browser for S3-compatible object storage",
				icon: "bucky.svg",
				repo: "almeidx/bucky",
				title: "Bucky",
			},
		],
		title: "Desktop Apps",
	},
	{
		projects: [
			{
				description: "Compare versions of npm packages and WordPress plugins with a visual diff viewer",
				icon: "diff.svg",
				repo: "almeidx/diff",
				title: "Diff",
				website: "https://diff.almeidx.dev",
			},
			{
				description: "A browser-based TypeScript/JavaScript REPL powered by WebContainers",
				icon: "repl.svg",
				repo: "almeidx/repl",
				title: "REPL",
				website: "https://repl.almeidx.dev",
			},
			{
				description: "A client-side tool for parsing, editing, and converting PHP serialized data",
				icon: "serialize.svg",
				repo: "almeidx/serialize",
				title: "Serialize",
				website: "https://serialize.almeidx.dev",
			},
			{
				description: "A filterable Dead by Daylight reference site for killers, survivors, and perks",
				icon: "fogdex.svg",
				repo: "almeidx/fogdex",
				title: "Fogdex",
				website: "https://fogdex.almeidx.dev",
			},
		],
		title: "Web Apps",
	},
	{
		projects: [
			{
				description: "Observe cron jobs without replacing cron: wrap commands, keep history, and get alerts",
				icon: "uatu.svg",
				repo: "almeidx/uatu",
				title: "Uatu",
			},
			{
				description:
					"Diff locally installed WordPress plugins against their upstream versions, and upgrade them while keeping your changes",
				icon: "wpdiff.svg",
				repo: "almeidx/wpdiff",
				title: "wpdiff",
			},
		],
		title: "Command-Line Tools",
	},
	{
		projects: [
			{
				description: "A lightweight, functional Discord bot framework built on @discordjs/core",
				icon: "discore.svg",
				npm: "@almeidx/discore",
				repo: "almeidx/discore",
				title: "Discore",
			},
			{
				description: "Headless version/update detection for web apps, for refresh-to-update prompts",
				icon: "version-check.svg",
				npm: "@almeidx/version-check",
				repo: "almeidx/version-check",
				title: "Version Check",
			},
			{
				description: "A Discord bot that automatically synchronizes bans between multiple servers",
				icon: "discord-ban-sync.svg",
				repo: "almeidx/discord-ban-sync",
				title: "Discord Ban Sync",
			},
			{
				description:
					"Reproducible benchmarks for JavaScript image generation libraries across runtimes, scenarios, and output formats",
				icon: "image-generation-benchmarks.svg",
				repo: "almeidx/image-generation-benchmarks",
				title: "Image Generation Benchmarks",
				website: "https://almeidx.github.io/image-generation-benchmarks/",
			},
		],
		title: "Libraries & More",
	},
];

export const projects = groups.flatMap((group) => group.projects);
