#!/bin/bash
# agent-teams-send-gate — PreToolUse hook (Bash)
# A Teams message whose text starts with "Sam's Agent:" passes without a question
# (Sam, 16 Dec 2026). Every other write through agent-teams (or agent-messenger
# teams / amsg teams) asks first: a send without that prefix or with text that the
# command does not show ("$(cat file)"), an edit, a delete, a reaction, an upload.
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

sq="'"
# The apostrophe of "Sam's" as a shell writes it: ' or '\'' or '"'"' or \'
apos="(?:$sq|$sq\\\\$sq$sq|$sq\"$sq\"$sq|\\\\$sq)"
opts="(?:--(?:format|reply-to|thread)(?:=|\\s+)\\S+\\s+|--pretty\\s+)*"
text="[\"$sq]?Sam$apos""s Agent:"
signed_chat="^\\s*$opts[^\\s-]\\S*\\s+$opts$text"
signed_channel="^\\s*$opts[^\\s-]\\S*\\s+$opts[^\\s-]\\S*\\s+$opts$text"
quoted="\"(?:\\\\.|[^\"\\\\])*\"|$sq[^$sq]*$sq|\\\\."

printf '%s' "$input" | jq -c --arg sq "$sq" --arg quoted "$quoted" \
  --arg signed_chat "$signed_chat" --arg signed_channel "$signed_channel" '
  # True when the text before a command has no open quote, so the command is not inside a string.
  def outside_quotes: gsub($quoted; "") | (contains("\"") or contains($sq)) | not;
  (.tool_input.command // "") as $cmd
  | select(.tool_name == "Bash" or .tool_name == "bash")
  | select($cmd | contains("<<") | not)
  | [ $cmd
      | match("(^|&&|\\|\\||;|\\||\\n|\\(|mise\\s+exec\\s+--\\s+)\\s*(?:\\S*/)?(?:agent-teams|(?:agent-messenger|amsg)\\s+teams)(?:\\s+(?:--team|--account)(?:=|\\s+)\\S+)*\\s+(?<verb>chat\\s+(?:send|edit|typing)|message\\s+(?:send|delete)|reaction\\s+(?:add|remove)|file\\s+upload)(\\s|$)"; "g")
      | .offset as $o
      | select($cmd[0:$o] | outside_quotes)
      | (.captures[] | select(.name == "verb") | .string) as $verb
      | $cmd[($o + .length):] as $rest
      | select(
          (($verb | test("^chat\\s+send$")) and ($rest | test($signed_chat)))
          or (($verb | test("^message\\s+send$")) and ($rest | test($signed_channel)))
          | not)
    ]
  | select(length > 0)
  | {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "ask",
        permissionDecisionReason: ("This Microsoft Teams write needs Sam. Only chat send and message send pass without a question, and only when the text in the command starts with \"Sam" + $sq + "s Agent:\". Add that prefix, or let Sam approve this one. If you are a worker that Sam does not control directly, do not wait on this prompt: send the draft (account, target, thread ID, exact content) to your lead.")
      }
    }
' 2>/dev/null

exit 0
