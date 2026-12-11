---
type: Playbook
title: "Keep ccp hub items"
description: "Which parts of ~/.ccp live in the repository and how to store hub items created by hand."
tags: [ccp, claude-code]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-17T03:30:00Z }
sources:
  - id: check
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-check.py
    title: dot-check.py
---

# What is stored

`home/.ccp` holds `ccp.toml` (the sources and what each installed), `ccp.lock` (the commit each
source is locked to; written by ccp next to the real `ccp.toml`, never edited by hand), the hub (skills, agents, hooks, rules, bundles,
output styles)
and profile files (`settings.json`, `profile.toml`, `CLAUDE.md`). Not stored:
skills installed from ccp sources (`~/.ccp/sources`, `~/.ccp/store`; `ccp
bootstrap` fetches them again) and Claude Code runtime data.

# Store an item you created by hand

`mise run dot:check` lists hub items that are neither source-installed nor in
the repository.[^check]

```bash
mise run dot:add ~/.ccp/hub/skills/my-skill
mise run dot:save
```

`ccp bootstrap --push` wrote to chezmoi and no longer applies.

# A source that ships a hook

`ccp install` links skills and agents from a source, but not its hooks. Add the hook as a hub item
with only a `hooks.json`, and call the source's own launcher from it. ccp copies a command as written
when it has no `${CLAUDE_PLUGIN_ROOT}`, so no wrapper script is needed.
Example: `hub/hooks/impeccable` runs `"$HOME/.ccp/hub/skills/impeccable/scripts/impeccable" hook`.
Keep `skills/impeccable/scripts/impeccable" hook` in that command: the engine matches it to report
the hook as wired. Without the match, `impeccable context` can write a second hook entry.

Do not run `npx impeccable install` or `impeccable hooks on` for this: they write hook entries outside ccp.
`"npm:impeccable"` in `mise/config.toml` runs `mise/scripts/impeccable-postinstall.sh` as its `postinstall` hook so `ccp source update pbakaus/impeccable` stays in sync on bare `mise up` or `mise install`.
After `ccp source update` changes the pinned engine, run the launcher once with `engine-probe` and with
`npm:impeccable` off `PATH` to fill the pinned cache. Otherwise the launcher uses the older or newer engine on `PATH`.

# A rule for Claude Code only

Every file in a profile's `rules/` also reaches omp: `ccp omp sync` copies all of them into
`~/.omp/agent/RULES.md`, by a ccp decision. Hooks never go to omp or opencode, so a Claude-only
rule goes in a hook that prints the text as `additionalContext`. Example:
`hub/hooks/auto-mode-rules` (UserPromptSubmit, only while `permission_mode` is `auto`).

If `mise run dot:add` stops with "Permission denied" after it moved and staged the files, make
the links back by hand: a real folder under `~/.ccp/hub/hooks/<name>/` with one symlink per file
into `home/.ccp/hub/hooks/<name>/`, the same layout as the other hooks. Then
`ccp link default hooks/<name>`.

# `~/.claude`

ccp owns the `~/.claude` link (`ccp use -g <profile>`); bootstrap only creates
it when missing. See [the decision](/decisions/ccp-owns-claude-link.md).

# A second Claude account (`growtrics` profile)

The `growtrics` profile runs a second Claude account beside `default`. Its
`profile.toml` lists the same hub items. `CLAUDE.md` and
`settings-fragment.json` in `home/.ccp/profiles/growtrics/` are relative symlinks to
`../default/`, so both profiles take one set of instructions and settings.
After a settings change, run `ccp profile sync growtrics` too.
Its `settings.json` is a real file in `~/.ccp/profiles/growtrics/`, not in the repository. When
the sync lists edits it kept, discard them with `ccp profile sync growtrics --force`. Never run
`ccp profile capture growtrics`: its fragment is the default profile's, so a capture writes
growtrics' local edits into the shared fragment.

Start it with its own config directory, not with `ccp use growtrics -g`:

```bash
CLAUDE_CONFIG_DIR=$HOME/.ccp/profiles/growtrics claude
```

`ccp use -g` repoints `~/.claude`, so both profiles would share one login.

These are not in the repository and need a manual copy for each profile:

| Item | Where | How it was filled |
|---|---|---|
| User-scope MCP servers | `~/.ccp/profiles/growtrics/.claude.json` (`mcpServers`) | Copied from `~/.claude.json` with `jq`, no account keys |
| Plugins | `~/.ccp/profiles/growtrics/plugins/` | `claude plugin marketplace add` and `claude plugin install` with `CLAUDE_CONFIG_DIR` set |
| Login | macOS keychain, one entry per config directory | `/login` in the `growtrics` session |

# Output styles

ccp manages `output-styles` as a hub item type linked in `profile.toml`.
Styles live in `hub/output-styles/`.
`ccp profile style --profile <name>` selects the active style in `settings-fragment.json` and `settings.json`, and propagates it to Claude Code, `agy` (`GEMINI.md`), `omp` (`APPEND_SYSTEM.md`), `opencode` (`output-style.md`), and `pi` (`APPEND_SYSTEM.md`).
The active default style is `STE Shaped` (`hub/output-styles/ste-shaped.md`).

[^check]: dot-check.py
