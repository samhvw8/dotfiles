---
type: Reference
title: "git-coworktree (copy-on-write worktrees)"
description: "The pinned git-coworktree tool, where agents use it, the Claude Code hook that makes them use it, and how to bump the pin."
resource: https://github.com/dwisiswant0/git-coworktree
tags: [git, worktree, agents, mise, claude-code]
status: stable
generated: { by: claude-code/claude-fable-5-2, at: 2026-12-02T23:41:00Z }
sources:
  - id: repo
    resource: https://github.com/dwisiswant0/git-coworktree/tree/v0.1.1
    title: dwisiswant0/git-coworktree at tag v0.1.1
  - id: cc-hooks
    resource: https://code.claude.com/docs/en/hooks
    title: Claude Code hooks reference
---

# What it is

`git coworktree add` is `git worktree add` with copy-on-write clones (APFS, btrfs, XFS): the same
options and output.[^repo] It also places the ignored files that the repo's `.worktreeinclude`
lists. Every other subcommand (`list`, `remove`) is git's own.

On this setup the disk gain is small: tracked files are small, and pnpm and uv already clone from
their stores. The gain is setup time and getting `.env` and `node_modules/` into a new worktree.
Never list `.venv` in `.worktreeinclude`: it holds absolute paths.

# Where each piece lives

| Piece | Where |
|---|---|
| Tool | `mise/config.toml`: `"github:dwisiswant0/git-coworktree" = "0.1.1"` |
| Recipe for every harness | hub skill `agent-ops`, `worktree.md` |
| Claude Code hook | hub item `hooks/coworktree-add` (PreToolUse, `Bash`), linked to `default` and `growtrics` |

# The hook

`coworktree-add.sh` denies a shell command that runs a plain `git worktree add` (also with
`git -C <path>`) and names `git coworktree add`. The agent sends the command again with that one
word changed.

- **It denies; it does not rewrite.** In auto mode Claude Code rejects a call whose input a hook
  changed after the review, so a rewrite costs the same one retry.[^cc-hooks] A rewrite with
  `permissionDecision: allow` would skip the review of the whole command.
- **Silent when** `git-coworktree` is not installed, the command has a heredoc, the match is inside
  quotes, or `git` is not at the start of a command.
- **Way out:** `command git worktree add ...` passes. Use it when coworktree fails.
- **Not covered:** worktrees Claude Code makes itself (`claude -w`, subagent isolation) do not go
  through the shell tool. That needs `WorktreeCreate` and `WorktreeRemove` hooks, which are not
  installed: the upstream scripts in `contrib/claude-code` take any path on remove.
- omp and opencode get no hooks from ccp; they follow the `agent-ops` recipe.

Test: `bash home/.ccp/hub/hooks/coworktree-add/tests/test-coworktree-add.sh` (19 cases).

# Bump the pin

Review the diff from the pinned tag first. Then check that the release archive was built from the
reviewed commit:

```bash
gh attestation verify <archive> -R dwisiswant0/git-coworktree --format json
```

Review record for 0.1.1: tag `v0.1.1` = commit `4f5e181`; two independent reviews judged the
binary sound and the `contrib/claude-code` hook scripts not ready.

[^repo]: git-coworktree README and `add.go` at v0.1.1.
[^cc-hooks]: Claude Code hooks reference, "PreToolUse `updatedInput` in auto mode".
