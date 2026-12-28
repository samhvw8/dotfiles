---
type: Tool
title: okf CLI and its hooks
description: How this repo installs okf (github:samhvw8/okf) and wires it into Claude Code, agy, omp, opencode and pi, and which files own each piece.
tags: [okf, hooks, ccp, agy, omp, opencode, mise]
keywords: [okf hook, okf install, stop-gate, okf-docs, okf-stop, okf-prompt, OKF_CACHE_DIR, OKF_TEMPLATES, okf validate]
resource: https://github.com/samhvw8/okf
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-29T20:30:00+07:00 }
---

# What it is

`okf` reads, searches, validates and scaffolds OKF bundles, and runs the agent hooks. It replaced the Python validator, `okf_init.py` and the bash `okf-docs`/`okf-stop` hooks (2026-11-29).

# Where each piece lives

| Piece | Owner | Notes |
|---|---|---|
| Binary | `mise/config.toml` tools: `"github:samhvw8/okf" = { version = "latest", minimum_release_age = "0s" }` | Own tool, so no release-age delay, like hordo and panograph |
| `OKF_CACHE_DIR`, `OKF_TEMPLATES` | `mise/conf.d/dotfiles.toml` `[env]` | Keeps `.okfcache/` out of bundles; `okf init` reads the skill's `templates/` |
| Skill `okf` | ccp source `samhvw8/okf` (`ccp.toml`) | Replaced `scaccogatto/okf-skills` completely (all old skills — `okf`, `validate`, `visualize`, `backfill` — and the `scaccogatto/okf-skills` source were removed) |
| Claude Code hooks | Hub item `okf` from the ccp source `samhvw8/okf` (`hooks/okf`), linked in `default` and `growtrics`. It runs `okf hook session-start` and `okf hook prompt` directly. Stop: this repo's hub item `stop-gate`, in both profiles, runs `okf hook stop`. Update with `okf install --harness ccp --no-stop --yes` | The hub wrappers `okf-docs`, `okf-prompt` and `okf-stop` were removed on 2026-12-03. Missing okf never blocks. `stop-gate` gives the check a 12 s limit (`STOP_GATE_TIMEOUT`) under the hook's 15 s, and falls back to the mise shim when `okf` is not on PATH; `STOP_GATE_OKF_SCRIPT` names a script to run in its place (the tests use it). `verify-stop` was removed from `stop-gate` on 2026-12-02 so verification is a dynamic rule/skill reminder rather than a blocking Stop regex |
| Permission | `Bash(okf:*)` in the `base` template and in `profiles/default/settings-fragment.json` | The fragment's `permissions.allow` replaces the template's list, so both carry it |
| agy hooks | ccp's own `plugins/ccp/` (written by `ccp agy sync`) | `ccp hook-adapt` runs the Claude hooks and runs UserPromptSubmit only on `invocationNum == 0`. A separate `plugins/okf/` was removed on 2026-11-29: ccp's duplicate check reads only `~/.gemini/config/hooks.json`, so every okf hook ran twice |
| omp, opencode and pi hooks | okf itself: `~/.omp/agent/extensions/okf-docs.ts`, `~/.config/opencode/plugins/okf.ts`, `~/.pi/agent/extensions/okf-docs.ts` and `~/.pi/agent/skills/okf/`. Not in this repository since 2026-12-03 | `okf install --harness opencode,omp,pi --yes --force` writes them from the binary, so they match its version; `dot:update` and `dot:up` run it. `--force` because a machine that pulled this change still has a dangling link at the old path. Each runs `okf hook session-start` once per session and `okf hook prompt` per prompt. `okf install --check` reports drift. omp Stop still runs through `verify-stop.ts` → `stop-gate.sh`; opencode and pi have no stop hook |
| Rule | `rules/documentation.md` | Tells every harness to use `okf find`/`okf show` and `okf validate --strict` |

# Checks

`okf hook session-start` and `okf hook stop` are held to the retired bash hooks by behaviour judges in the private `okf-evals` repo; `mise run usage-report` there measures real use against the 2026-09..11 baseline.
