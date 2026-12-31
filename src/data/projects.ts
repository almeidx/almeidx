import type { ImageMetadata } from "astro";
import blinkLibraryDark from "@/assets/projects/blink-library-dark.png";
import blinkLibraryLight from "@/assets/projects/blink-library-light.png";
import blinkRegionDark from "@/assets/projects/blink-region-dark.png";
import blinkRegionLight from "@/assets/projects/blink-region-light.png";
import buckyDark from "@/assets/projects/bucky-dark.png";
import buckyLight from "@/assets/projects/bucky-light.png";
import versiDark from "@/assets/projects/versi-dark.png";
import versiLight from "@/assets/projects/versi-light.png";
import watchpointAppsDark from "@/assets/projects/watchpoint-apps-dark.png";
import watchpointAppsLight from "@/assets/projects/watchpoint-apps-light.png";
import watchpointPerformanceDark from "@/assets/projects/watchpoint-performance-dark.png";
import watchpointPerformanceLight from "@/assets/projects/watchpoint-performance-light.png";

/** One view of an app, captured in each theme. */
export interface Screenshot {
	alt: string;
	dark: ImageMetadata;
	light: ImageMetadata;
}

export interface Project {
	description: string;
	icon: string;
	npm?: string;
	/** Route of the project's own landing page on this site. */
	page?: string;
	repo: string;
	screenshots?: Screenshot[];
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
				page: "/versi",
				repo: "almeidx/versi",
				screenshots: [
					{ alt: "Versi listing the installed Node.js versions by release line", dark: versiDark, light: versiLight },
				],
				title: "Versi",
			},
			{
				description: "A native screenshot and screen recording app for KDE Plasma, inspired by ShareX",
				icon: "blink.svg",
				page: "/blink",
				repo: "almeidx/blink",
				screenshots: [
					{
						alt: "Blink's region capture: an area being selected over a desktop with drawings on it",
						dark: blinkRegionDark,
						light: blinkRegionLight,
					},
					{
						alt: "Blink's library of saved screenshots and recordings, grouped by day",
						dark: blinkLibraryDark,
						light: blinkLibraryLight,
					},
				],
				title: "Blink",
			},
			{
				description: "A native Linux task manager modelled on the Windows Task Manager",
				icon: "watchpoint.svg",
				page: "/watchpoint",
				repo: "almeidx/watchpoint",
				screenshots: [
					{
						alt: "Watchpoint's Apps tab, with the usage of each running app",
						dark: watchpointAppsDark,
						light: watchpointAppsLight,
					},
					{
						alt: "Watchpoint's Performance tab, with the CPU history graph",
						dark: watchpointPerformanceDark,
						light: watchpointPerformanceLight,
					},
				],
				title: "Watchpoint",
			},
			{
				description: "A desktop browser for S3-compatible object storage",
				icon: "bucky.svg",
				page: "/bucky",
				repo: "almeidx/bucky",
				screenshots: [{ alt: "Bucky showing the folders and files of a bucket", dark: buckyDark, light: buckyLight }],
				title: "Bucky",
			},
			{
				description: "A native NextDNS switch for the KDE Plasma system tray",
				icon: "nextray.svg",
				page: "/nextray",
				repo: "almeidx/nextray",
				title: "Nextray",
			},
		],
		title: "Desktop Apps",
	},
	{
		projects: [
			{
				description: "Compare versions of npm packages and WordPress plugins with a visual diff viewer",
				icon: "diff.svg",
				page: "/diff",
				repo: "almeidx/diff",
				title: "Diff",
				website: "https://diff.almeidx.dev",
			},
			{
				description: "A browser-based TypeScript/JavaScript REPL powered by WebContainers",
				icon: "repl.svg",
				page: "/repl",
				repo: "almeidx/repl",
				title: "REPL",
				website: "https://repl.almeidx.dev",
			},
			{
				description: "A client-side tool for parsing, editing, and converting PHP serialized data",
				icon: "serialize.svg",
				page: "/serialize",
				repo: "almeidx/serialize",
				title: "Serialize",
				website: "https://serialize.almeidx.dev",
			},
			{
				description: "A filterable Dead by Daylight reference site for killers, survivors, and perks",
				icon: "fogdex.svg",
				page: "/fogdex",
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
				page: "/uatu",
				repo: "almeidx/uatu",
				title: "Uatu",
			},
			{
				description:
					"Diff locally installed WordPress plugins against their upstream versions, and upgrade them while keeping your changes",
				icon: "wpdiff.svg",
				page: "/wpdiff",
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
