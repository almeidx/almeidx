export interface Decision {
	action: "ban" | "unban";
	/** The server where the moderator made it. */
	origin: string;
}

const REASON = "posting scam links";

/** What the audit log of `server` says about a decision. The bot's reasons are worded as it writes them. */
export function auditLogEntry({ action, origin }: Decision, server: string): { author: string; reason: string } {
	const isBan = action === "ban";

	if (server === origin) {
		return { author: "You", reason: isBan ? REASON : "No reason" };
	}

	return { author: "Ban Sync", reason: isBan ? `Banned from ${origin} for: ${REASON}` : `Unbanned from ${origin}` };
}
