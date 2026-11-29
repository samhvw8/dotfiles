---
type: Tool
title: okf CLI and its hooks
description: How this repo installs okf (github:samhvw8/okf) and wires it into Claude Code and agy, and which files own each piece.
tags: [okf, hooks, ccp, agy, mise]
keywords: [okf hook, okf-docs, okf-stop, okf-prompt, OKF_CACHE_DIR, OKF_TEMPLATES, okf validate]
resource: https://github.com/samhvw8/okf
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-29T11:00:00+07:00 }
---

# What it is

`okf` reads, searches, validates and scaffolds OKF bundles, and runs the agent hooks. It replaced the Python validator, `okf_init.py` and the bash `okf-docs`/`okf-stop` hooks (2026-11-29).

# Where each piece lives

| Piece | Owner | Notes |
|---|---|---|
| Binary | `mise/config.toml` tools: `"github:samhvw8/okf" = { version = "latest", minimum_release_age = "0s" }` | Own tool, so no release-age delay, like ccp and codegraph |
| `OKF_CACHE_DIR`, `OKF_TEMPLATES` | `mise/conf.d/dotfiles.toml` `[env]` | Keeps `.okfcache/` out of bundles; `okf init` reads the skill's `templates/` |
| Skill `okf` | ccp source `samhvw8/okf` (`ccp.toml`) | Replaced the `scaccogatto/okf-skills` `okf` and `validate` skills; `visualize` and `backfill` stay from that source |
| Claude Code hooks | hub items `okf-docs` (SessionStart), `okf-prompt` (UserPromptSubmit), `okf-stop` (Stop) | Each script is a wrapper: `exec okf hook <name> "$@"`. Missing okf prints one stderr line and never blocks |
| agy hooks | `home/.gemini/config/plugins/okf/` (plugin.json, hooks.json) | Calls the same wrappers with `--format agy` (SessionStart, PreInvocation, Stop) |
| Rule | `rules/documentation.md` | Tells every harness to use `okf find`/`okf show` and `okf validate --strict` |

# Checks

`okf hook session-start` and `okf hook stop` are held to the retired bash hooks by behaviour judges in the private `okf-evals` repo; `mise run usage-report` there measures real use against the 2026-09..11 baseline.
