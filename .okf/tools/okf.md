---
type: Tool
title: okf CLI and its hooks
description: How this repo installs okf (github:samhvw8/okf) and wires it into Claude Code, agy, omp and opencode, and which files own each piece.
tags: [okf, hooks, ccp, agy, omp, opencode, mise]
keywords: [okf hook, okf-docs, okf-stop, okf-prompt, OKF_CACHE_DIR, OKF_TEMPLATES, okf validate]
resource: https://github.com/samhvw8/okf
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-29T20:30:00+07:00 }
---

# What it is

`okf` reads, searches, validates and scaffolds OKF bundles, and runs the agent hooks. It replaced the Python validator, `okf_init.py` and the bash `okf-docs`/`okf-stop` hooks (2026-11-29).

# Where each piece lives

| Piece | Owner | Notes |
|---|---|---|
| Binary | `mise/config.toml` tools: `"github:samhvw8/okf" = { version = "latest", minimum_release_age = "0s" }` | Own tool, so no release-age delay, like ccp and codegraph |
| `OKF_CACHE_DIR`, `OKF_TEMPLATES` | `mise/conf.d/dotfiles.toml` `[env]` | Keeps `.okfcache/` out of bundles; `okf init` reads the skill's `templates/` |
| Skill `okf` | ccp source `samhvw8/okf` (`ccp.toml`) | Replaced the `scaccogatto/okf-skills` `okf` and `validate` skills; `visualize` and `backfill` stay from that source |
| Claude Code hooks | hub items `okf-docs` (SessionStart), `okf-prompt` (UserPromptSubmit), `okf-stop` (Stop, run by `stop-gate` in `default`; linked directly in `growtrics`) | Each script is a wrapper: `exec okf hook <name> "$@"`. Missing okf prints one stderr line and never blocks. `stop-gate` runs `verify-stop` and `okf-stop` at the same time, each with a 12 s limit (`STOP_GATE_TIMEOUT`) under the hook's 15 s: before 2026-11-30 it ran verify first, and a slow verify made Claude Code kill the gate, so the okf check never ran (7 termctl stops) |
| Permission | `Bash(okf:*)` in the `base` template and in `profiles/default/settings-fragment.json` | The fragment's `permissions.allow` replaces the template's list, so both carry it |
| agy hooks | ccp's own `plugins/ccp/` (written by `ccp agy sync`) | `ccp hook-adapt` runs the Claude hooks and runs UserPromptSubmit only on `invocationNum == 0`. A separate `plugins/okf/` was removed on 2026-11-29: ccp's duplicate check reads only `~/.gemini/config/hooks.json`, so every okf hook ran twice |
| omp hooks | `home/.omp/agent/extensions/okf-docs.ts` | Runs the wrappers: session-start once per session and cwd into the system prompt (cache-stable); `okf hook prompt` per prompt as a hidden custom message. Stop runs through `verify-stop.ts` → `stop-gate.sh` |
| opencode hooks | `home/.config/opencode/plugins/okf.ts` | `session.hook("prompt")`: first prompt puts session-start in a durable instruction entry (key `okf-docs`); every prompt gets `okf hook prompt` appended. No stop hook |
| Rule | `rules/documentation.md` | Tells every harness to use `okf find`/`okf show` and `okf validate --strict` |

# Checks

`okf hook session-start` and `okf hook stop` are held to the retired bash hooks by behaviour judges in the private `okf-evals` repo; `mise run usage-report` there measures real use against the 2026-09..11 baseline.
