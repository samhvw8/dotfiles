#!/usr/bin/env bash
# Thin agy Stop adapter delegating to hub verify-stop.sh (single source of truth).
set -euo pipefail

HOOK_SCRIPT="$HOME/.dotfiles/home/.ccp/hub/hooks/verify-stop/scripts/verify-stop.sh"
[ -x "$HOOK_SCRIPT" ] || { echo '{}'; exit 0; }

input=$(cat)
[ -n "$input" ] || { echo '{}'; exit 0; }

# Only check on normal completion when not already in a Stop continuation.
term_reason=$(printf '%s' "$input" | jq -r '.terminationReason // ""' 2>/dev/null || echo "")
cont_active=$(printf '%s' "$input" | jq -r '.continuationActive // false' 2>/dev/null || echo "false")
if [ "$cont_active" = "true" ] || { [ -n "$term_reason" ] && [ "$term_reason" != "NO_TOOL_CALL" ]; }; then
  echo '{}'
  exit 0
fi

session_id=$(printf '%s' "$input" | jq -r '.conversationId // "agy"' 2>/dev/null || echo "agy")
cwd=$(printf '%s' "$input" | jq -r '.cwd // (.workspacePaths[0] // "")' 2>/dev/null || echo "")
transcript=$(printf '%s' "$input" | jq -r '.transcriptPath // ""' 2>/dev/null || echo "")

last_msg=""
if [ -n "$transcript" ] && [ -f "$transcript" ]; then
  last_msg=$(python3 - "$transcript" <<'PY' 2>/dev/null || true
import json, sys
p = sys.argv[1]
last = ""
with open(p, "r", errors="replace") as f:
    for line in f:
        try:
            d = json.loads(line)
        except Exception:
            continue
        if d.get("type") == "PLANNER_RESPONSE":
            txt = d.get("response") or d.get("content") or ""
            if isinstance(txt, str) and txt.strip():
                last = txt
print(last[-2000:])
PY
)
fi

claude_payload=$(jq -n \
  --arg sid "$session_id" \
  --arg cwd "$cwd" \
  --arg tp "$transcript" \
  --arg msg "$last_msg" \
  '{session_id: $sid, cwd: $cwd, transcript_path: $tp, last_assistant_message: $msg}')

out=$(printf '%s' "$claude_payload" | bash "$HOOK_SCRIPT" 2>/dev/null || true)
if [ -z "$out" ]; then
  echo '{}'
  exit 0
fi

decision=$(printf '%s' "$out" | jq -r '.decision // ""' 2>/dev/null || echo "")
reason=$(printf '%s' "$out" | jq -r '.reason // ""' 2>/dev/null || echo "")
if [ "$decision" = "block" ] && [ -n "$reason" ]; then
  jq -n --arg r "$reason" '{decision: "continue", reason: $r}'
else
  echo '{}'
fi
