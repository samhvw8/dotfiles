# Tools

* [Shell setup](shell.md) - The zsh and tmux configuration: zi, the three plugins, completions and startup cost.
* [Dotfile tasks](dot-tasks.md) - The dot:* mise tasks, their chezmoi equivalents, and the pre-commit hook.
* [opencode configuration](opencode.md) - Which parts of ~/.config/opencode live in this repository, which ccp writes, and which stay machine-local.
* [agy (Antigravity CLI) configuration](agy.md) - Which parts of ~/.gemini live in this repository, which ccp writes, which stay machine-local, and how auto mode behaves in headless runs.
* [omp configuration](omp.md) - Which parts of ~/.omp/agent live in this repository, which ccp writes, and which stay machine-local.
* [git-coworktree (copy-on-write worktrees)](git-coworktree.md) - The pinned git-coworktree tool, where agents use it, the Claude Code hook that makes them use it, and how to bump the pin.
* [it2 (iTerm2 CLI)](it2.md) - The pinned it2 CLI for sending text to and reading from iTerm2 sessions, how mise installs it, and how to bump the pin safely.
* [ccline (Claude Code status line)](ccline.md) - The pinned ccline status line with quota pace bars: mise install, config under ~/.config/ccline, risk review, and how to bump the pin.
* [Parallax CLI](parallax.md) - How omp and agy reach Parallax through the parallax binary instead of an MCP server, how mise installs it from dl.3cxo.work, and how to share it with a px_ key.
* [okf CLI and its hooks](okf.md) - How this repo installs okf (github:samhvw8/okf) and wires it into Claude Code and agy, and which files own each piece.
* [Panograph (`pano`) CLI, MCP, and hooks](panograph.md) - How this repo installs Panograph (github:samhvw8/panograph), wires its MCP server and <2 ms hooks across all harnesses, and replaces legacy codegraph-remind.
* [Herdr](herdr.md) - The herdr TUI, the Herdr desktop app and herdr-core: what each one is, how each is installed here, and how Claude Code and omp report status.
