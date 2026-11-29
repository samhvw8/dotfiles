/**
 * blast-radius-guard — omp equivalent of Claude Code & agy permissions.ask
 * for high-blast-radius external/CI commands (git push, gh pr merge,
 * gh release, git tag). Leaves `mise run dot:push` unaffected.
 */
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

const GUARDED: { label: string; pattern: RegExp }[] = [
	{ label: "git push", pattern: /(?:^|[;&|]\s*)(?:command\s+)?git\s+(?:-[^\s]+\s+)*push\b/ },
	{ label: "gh pr merge", pattern: /(?:^|[;&|]\s*)(?:command\s+)?gh\s+pr\s+merge\b/ },
	{ label: "gh release", pattern: /(?:^|[;&|]\s*)(?:command\s+)?gh\s+release\b/ },
	{ label: "git tag", pattern: /(?:^|[;&|]\s*)(?:command\s+)?git\s+(?:-[^\s]+\s+)*tag\b/ },
];

export default function blastRadiusGuard(pi: ExtensionAPI) {
	pi.on("tool_call", async (event, ctx) => {
		if (event.toolName !== "bash") return;
		const cmd = typeof event.input?.command === "string" ? event.input.command : "";
		if (!cmd) return;

		const hit = GUARDED.find(g => g.pattern.test(cmd));
		if (!hit) return;

		if (ctx?.hasUI && typeof ctx.ui?.confirm === "function") {
			const ok = await ctx.ui.confirm(
				`Confirm ${hit.label}`,
				`Allow high-blast-radius command?\n\n${cmd}`,
			);
			if (ok) return;
			return { block: true, reason: `User declined ${hit.label}.` };
		}

		return {
			block: true,
			reason: `Blocked ${hit.label}: requires explicit user confirmation before pushing, merging, releasing, or tagging.`,
		};
	});
}
