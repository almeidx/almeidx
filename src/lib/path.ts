/** Maps a built file path such as `/projects.html` or `/index.html` to the route it is served from. */
export function normalizePath(pathname: string) {
	const path = pathname.replace(/\/+$/, "") || "/";

	if (path === "/index" || path === "/index.html") {
		return "/";
	}

	return path.replace(/\.html$/, "");
}
