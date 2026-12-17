---
type: Reference
title: "agy (Antigravity CLI) configuration"
description: "Which parts of ~/.gemini live in this repository, which ccp writes, which stay machine-local, and how auto mode behaves in headless runs."
resource: https://github.com/samhvw8/dotfiles/tree/main/home/.gemini
tags: [agy, antigravity, ccp, agents, mcp]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-15T17:40:00Z }
sources:
  - id: ccp-agy
    resource: https://github.com/samhvw8/claude-code-profile/blob/main/.okf/features/agy.md
    title: ccp agy integration
  - id: agy-docs
    resource: https://antigravity.google/docs/customization-discovery?tab=cli
    title: Antigravity customization discovery
  - id: agy-settings
    resource: https://antigravity.google/docs/cli/reference
    title: Antigravity CLI settings keys
---

# Who owns what

agy (`antigravity-cli` in `mise/config.toml`) reads its global customizations from
`~/.gemini/config/` and its CLI settings from `~/.gemini/antigravity-cli/settings.json`.[^agy-docs]

| Path | Owner |
|------|-------|
| `~/.gemini/antigravity-cli/settings.json` | This repository. `agentMode: auto` with `enableTerminalSandbox`, notifications on, tips and surveys off, and a small `permissions.allow` list |
| `~/.gemini/config/mcp_config.json` | This repository. Stdio and HTTP MCP servers without secrets |
| `~/.gemini/config/AGENTS.md`, `GEMINI.md`, `agents/`, `rules/`, `skills/` | ccp: written by `ccp agy sync` from the active profile[^ccp-agy] (`CLAUDE.md` link, output style, converted agents and rules, skill links). Do not store them here. Running `agy-custom-agents off` (`home/.local/bin/agy-custom-agents`) locally disables custom subagents by creating `~/.gemini/config/.disable-custom-agents` and symlinking `~/.gemini/config/agents` to `mise/empty-dir` (default ON on other machines; `agy-custom-agents on` restores `agents/`) |
| `~/.gemini/config/plugins/local-secrets/` | Machine-local, never stored: an agy plugin whose `mcp_config.json` holds MCP servers with tokens (`artifact-server`, copied from `~/.claude.json`) |
| `~/.gemini/config/hooks.json`, `hooks/` | `hooks.json` is machine-local (written by herdr's agent-state installer, plus the optional local `no-custom-agents` entry). `home/.gemini/config/hooks/` scripts are stored in this repository, including `agy-no-custom-agents.sh` which gates `define_subagent` and non-built-in `invoke_subagent` calls when `~/.gemini/config/.disable-custom-agents` exists (`AGY_ALLOW_CUSTOM_AGENTS=1` bypasses for one session) |
| `~/.gemini/config/config.json`, `projects/` | Machine-local: written by agy (remote-control hostname, project IDs) |

Both stored files use absolute `/Users/samhv` paths, because agy's global config does not expand
`~` or environment variables. Only the full install links them, which matches where agy is installed.
agy may rewrite `settings.json` (for example `/model` or a newly trusted folder). If a save replaces
the link with a plain file, `mise dot status` shows it: copy the file back into `home/` and re-link it.
agy rewrites `settings.json` when it starts, so the link does not hold for long; expect to merge the
live file back. `trustedWorkspaces` passed through `--settings` does work for one session (no trust
prompt, nothing saved), unlike `permissions` (tested 2026-11-15).

# Plugin MCP servers

agy names a plugin's server `<plugin>_<server>`, so the token-holding server is
`local-secrets_artifact-server`, and a permission rule must use that name
(`mcp(local-secrets_artifact-server/<tool>)`). `agy mcp list` shows only the servers in the
global `mcp_config.json`. `agy plugin list` shows the plugin.

# Auto mode and headless runs

In `auto` mode, agy's tool-safety check flags `call_mcp_tool` and `invoke_subagent` and waits for
approval. A headless run (`agy -p`) cannot approve, so the turn hangs until `--print-timeout`.
Interactive sessions show the prompt. For a headless job that needs MCP or subagents, pass
`--settings='{"agentMode":""}'` and put the allow rules in the global `settings.json`, or run it
interactively. agy ignores `permissions` passed through `--settings` (tested 2026-11-15: a
session-only allow rule still prompted, even with the sandbox off).

`command(harness-ops)` in the global allow list lets agy members of an agent-ops live team or swarm
message other sessions without a prompt. Without it, the auto-mode reviewer asks a person before
every `harness-ops send` to a session agy did not start. In the sandbox each call still fails once
(the sandbox blocks the iTerm2 API socket) and the allowed retry runs outside it. See
[live teams via harness-ops](/decisions/live-teams-via-harness-ops.md).

`agy agents` lists only agents that can be picked as the main agent. The agents ccp writes are
subagents only (`mainAgent: false`), so that list is empty by design.

# New machine

After `mise bootstrap` links these files and `ccp bootstrap` runs, run `ccp agy sync` once. From
then on ccp keeps agy current. Re-create the `local-secrets` plugin by hand, or ask an agent to copy
the `artifact-server` entry from `~/.claude.json`.

On a new Mac, `.claude.json` is never copied (it holds the login), so it also lacks the user-scope
MCP servers, including `artifact-server`, which `art-put` reads its token from. Copy each missing entry
with `claude mcp add-json -s user <name> '<json>'`, once for `~/.claude.json` and once per profile with
`CLAUDE_CONFIG_DIR=~/.ccp/profiles/<name>`. Then log in to the OAuth servers (`notion`, `nexus`,
`sam-atlassian`) with `/mcp`, because their tokens live in each Mac's keychain.

[^ccp-agy]: ccp agy integration docs.
[^agy-docs]: Antigravity customization discovery docs.
