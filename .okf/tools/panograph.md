---
type: Tool
title: Panograph (`pano`) CLI, MCP, and hooks
description: How this repo installs Panograph (github:samhvw8/panograph), wires its MCP server and <2 ms hooks across all harnesses, and replaces legacy codegraph-remind.
tags: [panograph, pano, hooks, hordo, agy, omp, opencode, pi, mise, mcp]
keywords: [pano, pano hook, pano install, pano init, pano_query, pano_impact, pano_audit, codegraph-remind, telemetry]
resource: https://github.com/samhvw8/panograph
generated: { by: human:samhv, at: 2026-12-26T18:00:00+07:00 }
---

# What it is

`pano` (Panograph) is a single-binary Rust code-intelligence kernel replacing `codegraph` (`github:colbymchenry/codegraph`) and the legacy `codegraph-remind` hook scripts across all harnesses. It indexes multi-language repositories into `.panograph/` (SQLite v3 + read-only `mmap` `graph.cg` v2 + `<6 ms` `delta.cg` + bit-31 linked git worktree overlays), opens legacy `.codegraph/codegraph.db` (`v18`) repositories strictly read-only, exposes a 3-tool MCP server (`pano_query`, `pano_impact`, `pano_audit`), and runs `<2 ms` daemonless hooks (`session-start`, `prompt`, `pre-tool`) with SSD-safe local JSONL telemetry (`~/.local/state/panograph/usage.jsonl`).

# Where each piece lives

| Piece | Owner | Notes |
| --- | --- | --- |
| Binary | `mise/config.toml` tools: `"github:samhvw8/panograph" = { version = "latest", minimum_release_age = "0s" }` | Own tool, zero release-age delay; exposes `~/.local/share/mise/shims/pano` |
| Skill `panograph` | `hordo` source `samhvw8/panograph` (`home/.hordo/hordo.toml`), linked in `default` and `growtrics` | Teaches `pano_query`, `pano_impact`, `pano_audit`, CLI `pano find`/`blast`/`simulate`/`check`/`init`, and 14-predicate selector algebra |
| Claude Code, `agy`, and `codex` hooks | `hordo` source `samhvw8/panograph` (`hooks/panograph`), linked in `default` and `growtrics` | Runs `pano hook session-start`, `pano hook prompt`, and `pano hook pre-tool` (replacing `codegraph-remind` and `agy-codegraph-remind.sh`). `hordo hook-adapt` ports them automatically to `agy` (`plugins/hordo/`) and `codex` |
| `omp`, `opencode`, and `pi` hook adapters | `pano` binary itself: `~/.omp/agent/extensions/panograph.ts`, `~/.config/opencode/plugins/panograph.ts`, `~/.pi/agent/extensions/panograph.ts` | Written by `pano install --harness opencode,omp,pi --no-mcp --replace-codegraph --yes --force` from `dot:update` and `dot:up` (matching `okf install`), never committed under `home/` |
| MCP server (`panograph`) | `mise/scripts/setup-claude-mcp.sh` + `home/.gemini/config/mcp_config.json` | Registers `~/.local/share/mise/shims/pano mcp` in Claude user scope, `~/.omp/agent/mcp.json`, `~/.gemini/config/mcp_config.json`, and `~/.pi/agent/mcp.json`, removing legacy `codegraph` entries |
| Permissions | `home/.hordo/hub/settings-templates/base/settings.json`, `home/.hordo/profiles/default/settings-fragment.json`, `home/.gemini/antigravity-cli/settings.json` | Allows `mcp__panograph`, `Bash(pano:*)`, `command(pano*)`, and `mcp(panograph/pano_query|pano_impact|pano_audit)` |
| Global git ignore | `home/.config/git/ignore` | Ignores `.panograph/` alongside `.codegraph/` |
| Routing rules | `home/.hordo/hub/rules/{codegraph,agy-tools,context-discipline,eval-and-tools}.md`, `home/.hordo/profiles/default/CLAUDE.md`, `home/.config/opencode/opencode-overlay.md` | Routes structural code questions to Panograph first; warns agents to ask before running `pano init` or `pano migrate` on legacy `.codegraph/` or uninitialized repos |
