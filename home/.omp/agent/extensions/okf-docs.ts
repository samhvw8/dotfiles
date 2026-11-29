/**
 * okf-docs — omp adapter for the okf hooks (https://github.com/samhvw8/okf).
 *
 * Delegates to the hub wrappers, which run the okf binary, so the text and the
 * bundle search have one source of truth:
 *   - session start: `okf hook session-start` (bundle pointer + root index), built once
 *     per session and cwd and appended to the system prompt, so it stays byte-stable
 *     for prompt caching.
 *   - each user prompt: `okf hook prompt` (matching sections and decisions, or nothing),
 *     added as a hidden custom message, so the system prompt never changes per turn.
 * The stop check runs through verify-stop.ts -> stop-gate.sh -> okf-stop.
 * Silent on any failure: a missing okf or a timeout never blocks a turn.
 */
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

const HUB = path.join(os.homedir(), ".ccp/hub/hooks");
const SESSION_START = path.join(HUB, "okf-docs/scripts/okf-docs.sh");
const PROMPT = path.join(HUB, "okf-prompt/scripts/okf-prompt.sh");

function run(script: string, input: Record<string, unknown>): string | undefined {
	if (!fs.existsSync(script)) return undefined;
	const r = spawnSync("bash", [script], { input: JSON.stringify(input), encoding: "utf8", timeout: 5_000 });
	if (r.status !== 0) return undefined;
	const out = (r.stdout ?? "").trim();
	return out || undefined;
}

export default function okfDocs(pi: ExtensionAPI) {
	let session = `omp-${randomUUID()}`;
	let note: string | null | undefined;
	let noteCwd: string | undefined;

	pi.on("session_start", () => {
		session = `omp-${randomUUID()}`;
		note = undefined;
	});

	pi.on("before_agent_start", async (event, ctx) => {
		if (note === undefined || noteCwd !== ctx.cwd) {
			note = run(SESSION_START, { session_id: session, cwd: ctx.cwd, source: "startup", harness: "omp" }) ?? null;
			noteCwd = ctx.cwd;
		}
		const prompt = (event as { prompt?: string }).prompt ?? "";
		const hint = prompt.trim() ? run(PROMPT, { session_id: session, cwd: ctx.cwd, prompt, harness: "omp" }) : undefined;
		if (!note && !hint) return;
		return {
			...(note ? { systemPrompt: [...event.systemPrompt, note] } : {}),
			...(hint ? { message: { customType: "okf-context", content: hint, display: false } } : {}),
		};
	});
}
