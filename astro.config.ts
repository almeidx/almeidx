import { execFileSync } from "node:child_process";
import { versionCheck } from "@almeidx/version-check-vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

const fonts = "./node_modules/@fontsource-variable";

// Not WORKERS_CI_COMMIT_SHA: builds started by a deploy hook set it to the branch name.
const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();

export default defineConfig({
	build: {
		format: "file",
	},
	fonts: [
		{
			cssVariable: "--font-atkinson-next",
			name: "Atkinson Hyperlegible Next",
			options: {
				variants: [
					{
						src: [`${fonts}/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2`],
						weight: "200 800",
					},
				],
			},
			provider: fontProviders.local(),
		},
		{
			cssVariable: "--font-atkinson-mono",
			fallbacks: ["Atkinson Mono Fallback", "monospace"],
			name: "Atkinson Hyperlegible Mono",
			optimizedFallbacks: false,
			options: {
				variants: [
					{
						src: [`${fonts}/atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2`],
						weight: "200 800",
					},
				],
			},
			provider: fontProviders.local(),
		},
	],
	site: "https://almeidx.dev",
	trailingSlash: "never",
	vite: {
		plugins: [tailwindcss(), versionCheck({ buildId: commit })],
	},
});
