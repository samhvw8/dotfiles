---
type: Reference
title: "Dotfile tasks"
description: "The dot:* mise tasks, their chezmoi equivalents, and the pre-commit hook that uses dot:check."
resource: https://github.com/samhvw8/dotfiles/blob/main/mise/conf.d/dotfiles.toml
tags: [mise, tasks, git]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-10-02T10:00:00Z }
sources:
  - id: conf
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/conf.d/dotfiles.toml
    title: Shared dotfiles config
  - id: save
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-save.sh
    title: dot-save.sh
  - id: git-helper
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-git.sh
    title: dot-git.sh
  - id: pull
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-pull.sh
    title: dot-pull.sh
  - id: push
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-push.sh
    title: dot-push.sh
  - id: rm
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-rm.py
    title: dot-rm.py
  - id: status
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-status.py
    title: dot-status.py
  - id: add
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-add.sh
    title: dot-add.sh
  - id: check
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-check.py
    title: dot-check.py
  - id: up
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-up.sh
    title: dot-up.sh
  - id: pre-apply
    resource: https://github.com/samhvw8/dotfiles/blob/main/mise/scripts/dot-pre-apply.py
    title: dot-pre-apply.py
---

# Tasks

Defined in `mise/conf.d/dotfiles.toml`, so they run from any directory.[^conf]

| Task | Does |
|------|------|
| `mise run dot:save` | Runs `dot:check`, `git add -A`, commits with a chezmoi-style message (`Update .zshrc Add …`); never pushes[^save] |
| `mise run dot:pull` | Pulls `main` from origin. On `main` it rebases only local `dot:save` commits on top (using `old_origin` or `--fork-point` so force-pushed upstream commits are dropped, not replayed) and autostashes uncommitted edits; on any other branch it updates `main` without switching when `main` has no unpushed commits, and refuses otherwise[^pull] |
| `mise run dot:push` | Runs `dot:check` and `dot:pull`, lists the commits not yet on origin, then pushes `main`. Uncommitted edits stay local; it says so and points at `dot:save`[^push] |
| `mise run dot:cd` | Starts `$SHELL` in `~/.dotfiles`; `exit` returns to the previous shell. A task runs in a child process and cannot change the calling shell's directory, so it opens a nested shell instead[^conf] |
| `mise run dot:add <path>…` | Moves each path from `~` into `home/`, `git add`s it, runs `mise dot apply`, then `dot:check`[^add] |
| `mise run dot:status` | Lists dotfiles whose `mise dot status` state is not `applied`, then `git status --short`; prints nothing when both are clean[^status] |
| `mise run dot:diff [git args]` | `mise dot diff`, then `git diff HEAD` in the repository; extra arguments go to git[^conf] |
| `mise run dot:update` | `dot:pull`, pulls `~/.dotfiles-private` when present, `dot-pre-apply.py`[^pre-apply] (unlinks stale `ccp` source symlinks in `~/.ccp/hub/` that are dropped from `ccp.toml` or point to an old source), `mise dot apply --yes`, `dot:local`, `mise install`, `ccp bootstrap`, then `dot:check`: files added on another machine get linked, tools added to the config get installed (never upgraded; that stays a deliberate `mise up`; one exception: an `okf` without the `install` subcommand is upgraded, because the task runs `okf install`), and skills installed from ccp sources are fetched (a pull only brings `ccp.toml`, not the skills). When `harness-ops` is installed, it also refreshes `harness-ops herdr-mod install` (if Herdr is present) and `harness-ops rex-mod install --wire [--reload] --force` (if Rex is present)[^conf] |
| `mise run dot:up` | The deliberate upgrade that `dot:update` never does, implemented in `mise/scripts/dot-up.sh`: `mise self-update --yes`, `mise up` (newest version within each pin; pins are not bumped), `ccp source update`, `ccp hub update --all`, `okf install --harness opencode,omp,pi --yes --force`, `pano install --harness opencode,omp,pi --no-mcp --yes --force`, `harness-ops herdr-mod install` (when Herdr is installed), `harness-ops rex-mod install --wire [--reload] --force` (when Rex is installed), the cua-driver script (below) where `/Applications/CuaDriver.app` exists, then `dot:check`. Both ccp steps are needed: sources and GitHub-installed hub items update separately, and sources go first. If any step fails, the script still runs the remaining independent steps and exits non-zero at the end with the failed steps listed. Run `mise cache clear` by hand only when an upgrade fails[^up] |
| `mise run dot:rm <path>…` | Stops managing each path: links in `~` that point into `home/<path>` become real copies, `home/<path>` is deleted and the deletion staged, and a `[dotfiles]` entry named `~/<path>` is removed[^rm] |
| `mise run dot:destroy <path>…` | Like `dot:rm`, but deletes the links from `~` instead of copying them. It asks first, and needs `--yes` without a terminal. Files in `~` that are not links into the repository are kept[^rm] |
| `mise run dot:check` | **Fails** on committed `home/` files that no `[dotfiles]` entry links; **warns** about ccp hub items that are neither source-installed nor in the repository[^check] |

`dot:save`, `dot:pull`, and `dot:push` clear folder-local git identity (`GIT_AUTHOR_*`, `GIT_COMMITTER_*`, `EMAIL`) and GitHub auth (`GH_TOKEN`, `GITHUB_TOKEN`, `GH_HOST`, custom `gh` wrappers on `PATH`) via `mise/scripts/dot-git.sh`[^git-helper], so running them from a work directory still uses the main account.

A path may be given as it lives in `~` or in `home/`; `-n` previews either
removal. Both refuse `~/.zshrc` and the mise config links, which each install
declares separately, and whole `symlink-each` roots such as `~/.config`.

# Other tasks

cua-driver is the `brew-cask:cuadriver` entry in `[bootstrap.packages]`
(`mise/config.toml`, full install only, macOS). mise installs the cask into
`/Applications/CuaDriver.app` without Homebrew.

`mise run cua:install` (alias `cua:update`) runs `mise/scripts/cua-driver.sh`,
and `dot:up` runs the same script. The script:

1. Adopts an app installed by hand. `[bootstrap.brew] adopt` takes an existing
   app only when it is identical to the cask's download, so the script first runs
   `cua-driver update --apply` (the vendor updater, which keeps the privacy
   grants) when the app exists, the cask is not installed, and the binary still
   exposes `update` (`update` was removed in `0.88.0`).
2. Runs `mise bootstrap packages apply` and `upgrade --yes` for the cask.
3. Keeps `~/.local/bin/cua-driver` linked to the app, because MCP configs name
   that path, and disables telemetry.
4. Replaces the ccp hub skill `hub/skills/cua-driver` via a shallow, blobless
   sparse checkout of `libs/cua-driver/rust/Skills/cua-driver` at tag
   `cua-driver-rs-v<version>` from `trycua/cua` when the versions differ
   (upstream dropped both `cua-driver skills` and the
   `cua-driver-rs-v<version>-skills.tar.gz` release asset in `0.88.0`). It leaves
   the change uncommitted for `dot:save`. The skill is a copy with no ccp source,
   so `ccp source update` and `ccp hub update` never touch it.
5. Registers the `cua-computer-use` MCP server with Claude Code if missing, and
   prints the permission status. Grants still need `cua-driver permissions grant`,
   by hand, once per machine.

Upstream removed `cua-driver skills` in `0.88.0` (earlier versions wrote links
into agent skill folders, which hordo owns), so fetching the tagged folder keeps
all skill links owned by hordo.

cua-driver is not a `[tools]` entry. The grants follow the bundle ID and signing
team, not the path, but `cua-driver mcp` relaunches itself with
`open -a CuaDriver`, so the app must sit at `/Applications/CuaDriver.app`, and a
`github:trycua/cua` tool (`version_prefix = "cua-driver-rs-v"`,
`prerelease = true`) would put it in a mise folder that changes with every
version. A `cargo:` build would be unsigned and lose the grants on every upgrade.

Sessions that already run `cua-driver mcp` keep the old binary, or lose the
server when an upgrade stops the daemon, until they restart it.

# chezmoi equivalents

| chezmoi | Here |
|---------|------|
| `add` / `re-add` | `dot:add`; edits need no re-add because `~` links into the repository |
| `status` | `dot:status` |
| `diff` | `dot:diff` |
| `apply` | `mise dot apply` |
| `update` | `dot:update` |
| `forget` | `dot:rm` |
| `destroy` / `remove` | `dot:destroy` |
| `cd` | `dot:cd` |
| `edit` | `mise dot edit`, or edit through the link |
| `git …` | `git -C ~/.dotfiles …` |

# Pre-commit hook

`.githooks/pre-commit` runs `dot:check`; `setup.sh` enables it with
`git config core.hooksPath .githooks`.

Related: [everyday changes](/workflows/everyday-changes.md),
[linking model](/architecture/linking-model.md).

[^conf]: Shared dotfiles config
[^save]: dot-save.sh
[^git-helper]: dot-git.sh
[^pull]: dot-pull.sh
[^push]: dot-push.sh
[^rm]: dot-rm.py
[^status]: dot-status.py
[^add]: dot-add.sh
[^check]: dot-check.py
[^up]: dot-up.sh
[^pre-apply]: dot-pre-apply.py
