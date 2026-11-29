#!/usr/bin/env bash
# Thin agy PreToolUse (run_command) adapter delegating to hub codegraph-remind.sh.
set -euo pipefail

HOOK_SCRIPT="$HOME/.dotfiles/home/.ccp/hub/hooks/codegraph-remind/scripts/codegraph-remind.sh"
[ -x "$HOOK_SCRIPT" ] || { echo '{"decision":"allow"}'; exit 0; }

input=$(cat)
[ -n "$input" ] || { echo '{"decision":"allow"}'; exit 0; }

cmd=$(printf '%s' "$input" | jq -r '.toolCall.args.CommandLine // ""' 2>/dev/null || echo "")
cwd=$(printf '%s' "$input" | jq -r '.cwd // (.workspacePaths[0] // "")' 2>/dev/null || echo "")
[ -n "$cmd" ] || { echo '{"decision":"allow"}'; exit 0; }

claude_payload=$(jq -n --arg cmd "$cmd" --arg cwd "$cwd" \
  '{tool_name: "Bash", cwd: $cwd, tool_input: {command: $cmd}}')

out=$(printf '%s' "$claude_payload" | bash "$HOOK_SCRIPT" 2>/dev/null || true)
ctx=$(printf '%s' "$out" | jq -r '.hookSpecificOutput.additionalContext // ""' 2>/dev/null || echo "")
if [ -n "$ctx" ]; then
  jq -n --arg r "$ctx" '{decision: "allow", reason: $r}'
else
  echo '{"decision":"allow"}'
fi
