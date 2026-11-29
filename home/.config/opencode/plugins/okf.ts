// okf — opencode 2 adapter for the okf hooks (https://github.com/samhvw8/okf).
//
// Delegates to the ccp hub wrappers, which run the okf binary, so the text and the
// bundle search have one source of truth:
//   - first prompt of a session: `okf hook session-start` (bundle pointer + root index)
//     goes in once as a durable session instruction entry (key "okf-docs").
//   - every prompt: `okf hook prompt` (matching sections and decisions, or nothing) is
//     appended to the prompt text.
// Silent on any failure: a missing okf or a timeout never blocks a prompt.
//
// opencode 2 plugins default-export { id, setup }; no imports from @opencode-ai/plugin,
// because this file lives in a dotfiles repo with no node_modules.
import { spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const HUB = join(homedir(), ".ccp/hub/hooks")
const SESSION_START = join(HUB, "okf-docs/scripts/okf-docs.sh")
const PROMPT = join(HUB, "okf-prompt/scripts/okf-prompt.sh")

function run(script: string, input: Record<string, unknown>): string | undefined {
  if (!existsSync(script)) return undefined
  const r = spawnSync("bash", [script], { input: JSON.stringify(input), encoding: "utf8", timeout: 5_000 })
  if (r.status !== 0) return undefined
  const out = (r.stdout ?? "").trim()
  return out || undefined
}

export default {
  id: "okf",
  setup: async (ctx: any) => {
    if (typeof ctx?.session?.hook !== "function") {
      console.warn("okf: this opencode has no session hooks; plugin inactive")
      return
    }
    const cwd = (): string => ctx?.location?.directory ?? process.cwd()
    const started = new Set<string>()
    await ctx.session.hook("prompt", async (event: any) => {
      try {
        const sessionID = String(event?.sessionID ?? "")
        if (sessionID && !started.has(sessionID)) {
          started.add(sessionID)
          const note = run(SESSION_START, { session_id: sessionID, cwd: cwd(), source: "startup", harness: "opencode" })
          if (note && typeof ctx.session.instructions?.entry?.put === "function") {
            await ctx.session.instructions.entry.put({ sessionID, key: "okf-docs", value: note })
          }
        }
        const text = event?.prompt?.text
        if (typeof text !== "string" || !text.trim()) return
        const hint = run(PROMPT, { session_id: sessionID, cwd: cwd(), prompt: text, harness: "opencode" })
        if (hint) event.prompt.text = `${text}\n\n${hint}`
      } catch (err) {
        console.warn("okf: hook failed", err)
      }
    })
  },
}
