export interface InstallOptions {
	/** Debian and Ubuntu releases the package installs on. */
	deb: string;
	/** Lines that add another apt repository, one only this package needs. */
	debPrerequisites?: string;
	name: string;
	/** RHEL family releases the package installs on. */
	rpm: string;
	/** Lines that add another dnf repository, one only this package needs. */
	rpmPrerequisites?: string;
}

export interface InstallMethod {
	id: string;
	install: string;
	label: string;
	/** Adds the package repository. The same for every package, and safe to run again. */
	setup: string;
	systems: string;
}

const REPOSITORY = "https://pkgs.almeidx.dev";
const KEY_FINGERPRINT = "E24E5216F8F7623055A806469D332CA71800DFB8";

const lines = (...parts: (string | undefined)[]) => parts.filter(Boolean).join("\n");

/** Commands that add the package repository, and that install a package from it, per package manager. */
export function installMethods(options: InstallOptions): InstallMethod[] {
	return [
		{
			id: "pacman",
			install: `sudo pacman -Syu ${options.name}`,
			label: "pacman",
			// pacman prints an error on every run when a repository is listed twice.
			setup: lines(
				`curl -fsSL ${REPOSITORY}/key.asc | sudo pacman-key --add -`,
				`sudo pacman-key --lsign-key ${KEY_FINGERPRINT}`,
				"grep -q '^\\[almeidx\\]' /etc/pacman.conf ||",
				`  printf '\\n[almeidx]\\nServer = ${REPOSITORY}/arch/$arch\\n' | sudo tee -a /etc/pacman.conf`,
			),
			systems: "Arch Linux, CachyOS",
		},
		{
			id: "apt",
			install: lines(options.debPrerequisites, `sudo apt update && sudo apt install ${options.name}`),
			label: "apt",
			setup: lines(
				"sudo install -d /etc/apt/keyrings",
				`sudo curl -fsSL ${REPOSITORY}/key.asc -o /etc/apt/keyrings/almeidx.asc`,
				`echo "deb [signed-by=/etc/apt/keyrings/almeidx.asc] ${REPOSITORY}/apt stable main" |`,
				"  sudo tee /etc/apt/sources.list.d/almeidx.list",
			),
			systems: options.deb,
		},
		{
			id: "dnf",
			install: lines(options.rpmPrerequisites, `sudo dnf install ${options.name}`),
			label: "dnf",
			setup: lines(
				"sudo tee /etc/yum.repos.d/almeidx.repo << 'EOF'",
				"[almeidx]",
				"name=almeidx",
				`baseurl=${REPOSITORY}/rpm/$basearch`,
				"gpgcheck=1",
				"repo_gpgcheck=1",
				`gpgkey=${REPOSITORY}/key.asc`,
				"EOF",
			),
			systems: options.rpm,
		},
	];
}
