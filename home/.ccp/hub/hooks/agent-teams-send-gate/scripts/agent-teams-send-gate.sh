#!/bin/bash
# agent-teams-send-gate — PreToolUse hook (Bash)
# Requires explicit user confirmation ("ask") before running any write command
# via agent-teams (or agent-messenger teams / amsg teams).
#
# Read commands (snapshot, list, history, get, search, file download, auth, etc.)
# pass silently.

set -u

input=$(cat)
case "$input" in
  *agent-teams*|*agent-messenger*|*amsg*) ;;
  *) exit 0 ;;
esac

command -v jq >/dev/null 2>&1 || exit 0

printf '%s' "$input" | jq -c --arg sq "'" '
  def even(c): ([scan(c)] | length) % 2 == 0;
  (.tool_input.command // "") as $cmd
  | select(.tool_name == "Bash" or .tool_name == "bash")
  | select($cmd | contains("<<") | not)
  | [ $cmd
      | match("(^|&&|\\|\\||;|\\||\\n|\\(|mise\\s+exec\\s+--\\s+)\\s*(?:\\S*/)?(?:agent-teams|(?:agent-messenger|amsg)\\s+teams)(?:\\s+(?:--team|--account)(?:=|\\s+)\\S+)*\\s+(?:chat\\s+(?:send|edit|typing)|message\\s+(?:send|delete)|reaction\\s+(?:add|remove)|file\\s+upload)(\\s|$)"; "g")
      | .offset as $o
      | select($cmd[0:$o] | (even("\"") and even($sq)))
    ]
  | select(length > 0)
  | {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: "Microsoft Teams write command detected. Sending, replying, editing, deleting, reacting, or uploading in Teams always requires explicit user approval. Verify account, target chat/channel, and exact content before approving."
      }
    }
' 2>/dev/null

exit 0
