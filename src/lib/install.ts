export interface InstallOptions {
	/** Debian and Ubuntu releases the package installs on. */
	deb: string;
	/** Lines that add another apt repository the package depends on. */
	debPrerequisites?: string;
	name: string;
	/** RHEL family releases the package installs on. */
	rpm: string;
	/** Lines that add another dnf repository the package depends on. */
	rpmPrerequisites?: string;
}

export interface InstallMethod {
	command: string;
	id: string;
	label: string;
	systems: string;
}

const REPOSITORY = "https://pkgs.almeidx.dev";
const KEY_FINGERPRINT = "E24E5216F8F7623055A806469D332CA71800DFB8";

const lines = (...parts: (string | undefined)[]) => parts.filter(Boolean).join("\n");

/** Commands that add the package repository and install a package from it, per package manager. */
export function installMethods(options: InstallOptions): InstallMethod[] {
	return [
		{
			command: lines(
				`curl -fsSL ${REPOSITORY}/key.asc | sudo pacman-key --add -`,
				`sudo pacman-key --lsign-key ${KEY_FINGERPRINT}`,
				`printf '\\n[almeidx]\\nServer = ${REPOSITORY}/arch/$arch\\n' | sudo tee -a /etc/pacman.conf`,
				`sudo pacman -Sy ${options.name}`,
			),
			id: "pacman",
			label: "pacman",
			systems: "Arch Linux, CachyOS",
		},
		{
			command: lines(
				"sudo install -d /etc/apt/keyrings",
				options.debPrerequisites,
				`sudo curl -fsSL ${REPOSITORY}/key.asc -o /etc/apt/keyrings/almeidx.asc`,
				`echo "deb [signed-by=/etc/apt/keyrings/almeidx.asc] ${REPOSITORY}/apt stable main" |`,
				"  sudo tee /etc/apt/sources.list.d/almeidx.list",
				`sudo apt update && sudo apt install ${options.name}`,
			),
			id: "apt",
			label: "apt",
			systems: options.deb,
		},
		{
			command: lines(
				options.rpmPrerequisites,
				"sudo tee /etc/yum.repos.d/almeidx.repo << 'EOF'",
				"[almeidx]",
				"name=almeidx",
				`baseurl=${REPOSITORY}/rpm/$basearch`,
				"gpgcheck=1",
				"repo_gpgcheck=1",
				`gpgkey=${REPOSITORY}/key.asc`,
				"EOF",
				`sudo dnf install ${options.name}`,
			),
			id: "dnf",
			label: "dnf",
			systems: options.rpm,
		},
	];
}
