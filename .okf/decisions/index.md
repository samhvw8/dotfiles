# Decisions

* [Replace chezmoi with mise dotfiles](chezmoi-to-mise.md) - Why the repository moved from chezmoi to mise [dotfiles] and bootstrap in repository mode.
* [ccp owns ~/.claude](ccp-owns-claude-link.md) - Why ~/.claude is not a mise [dotfiles] entry and is only created by ccp when missing.
* [Per-directory link entries](per-directory-link-entries.md) - Why home/ is linked with one entry per directory plus explicit top-level files.
* [zsh startup choices](zsh-startup.md) - Measured choices that bring a new zsh to about 0.18s: usage-driven plugin removal, patched forks, cached init and completions.
* [mise replaces Homebrew](mise-replaces-homebrew.md) - Why macOS packages and apps come from mise's brew and brew-cask managers, and why zerobrew and nanobrew were rejected.
* [Subagent model tiering](subagent-model-tiering.md) - Which subagent jobs run on Haiku 5.5, Sonnet 5.5 or Opus 5.5; draft, tracks the gatherer A/B and rollout.
* [Live teams via harness-ops](live-teams-via-harness-ops.md) - Why live debate, council, brainstorm and swarm modes run on agent-ops (harness-ops) sessions instead of Claude Code agent teams; the role roster and the director-manager-worker swarm; draft.

<!-- okf:index -->
* [Live teams run on harness-ops sessions, not Claude Code agent teams](live-teams-via-harness-ops.md) - 2026-11-15: Why live debate, council, brainstorm and swarm modes use agent-ops (harness-ops) sessions with a board, lead turns and duels; the role roster; the director-manager-worker swarm.
* [Subagent model tiering: where Haiku 5.5 fits](subagent-model-tiering.md) - 2026-10-22: Which subagent jobs run on Haiku 5.5, Sonnet 5.5 or Opus 5.5, based on 30 days of session usage and an A/B test of the gatherer agent; tracks the rollout.
* [mise replaces Homebrew](mise-replaces-homebrew.md) - 2026-10-08: Why macOS packages and apps are installed by mise's own brew and brew-cask managers, and why zerobrew and nanobrew were rejected.
* [zsh startup choices](zsh-startup.md) - 2026-09-24: Measured choices that bring a new zsh to about 0.18s: usage-driven plugin removal, patched plugin and zi forks, cached init and completions, no deferred or cached mise.
* [Per-directory link entries](per-directory-link-entries.md) - 2026-09-24: Why home/ is linked with one entry per directory plus explicit top-level files instead of a single ~ entry.
* [Replace chezmoi with mise dotfiles](chezmoi-to-mise.md) - 2026-09-24: Why the repository moved from chezmoi to mise [dotfiles] and bootstrap in repository mode, without mise's auto-sync.
* [ccp owns ~/.claude](ccp-owns-claude-link.md) - 2026-09-24: Why ~/.claude is not a mise [dotfiles] entry and is only created by ccp when missing.
<!-- /okf:index -->
