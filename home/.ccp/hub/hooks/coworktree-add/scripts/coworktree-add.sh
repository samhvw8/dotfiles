#!/bin/bash
# coworktree-add — PreToolUse hook (Bash)
# Denies a plain "git worktree add" and names "git coworktree add" (the same
# options, copy-on-write clones), so the agent sends the command again.
#
# It denies and does not rewrite: in auto mode Claude Code rejects a call whose
# input a hook changed after the review, so a rewrite costs the same one retry.
#
# Input: JSON on stdin (tool_name, tool_input.command).
# Output: a PreToolUse deny decision as JSON, or nothing. Always exits 0.
# Silent when: git-coworktree is not installed; the command has a heredoc; the
# match is inside quotes; "git" is not at the start of a command (so
# "command git worktree add ..." passes: use that when coworktree fails).

set -u

input=$(cat)
case "$input" in
  *worktree*add*) ;;
  *) exit 0 ;;
esac

command -v jq >/dev/null 2>&1 || exit 0
command -v git-coworktree >/dev/null 2>&1 ||
  [ -x "$HOME/.local/share/mise/shims/git-coworktree" ] || exit 0

printf '%s' "$input" | jq -c --arg sq "'" '
  def even(c): ([scan(c)] | length) % 2 == 0;
  (.tool_input.command // "") as $cmd
  | select(.tool_name == "Bash" or .tool_name == "bash")
  | select($cmd | contains("<<") | not)
  | [ $cmd
      | match("(^|&&|\\|\\||;|\\||\\n|\\()\\s*git(\\s+-C\\s+\\S+)*\\s+worktree\\s+add(\\s|$)"; "g")
      | .offset as $o
      | select($cmd[0:$o] | (even("\"") and even($sq)))
    ]
  | select(length > 0)
  | {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: "Use \"git coworktree add\" in place of \"git worktree add\": the same options and output, with copy-on-write clones. Send the command again with only that word changed. If coworktree fails, run \"command git worktree add ...\"."
      }
    }
' 2>/dev/null

exit 0
